import express from 'express';
import mongoose from 'mongoose';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Global connection state (in-memory for the agent)
let currentConnection: {
  type: 'mongodb' | 'api' | null;
  uri?: string;
  url?: string;
  token?: string;
} = { type: null };

let agentConfig = {
  persona: 'professional HR assistant',
  language: 'English',
  tone: 'professional and helpful',
  securityPolicy: 'read-write' // or 'read-only'
};

app.get('/api/agent/config', (req, res) => {
  res.json(agentConfig);
});

app.post('/api/agent/config', (req, res) => {
  const { persona, language, tone, securityPolicy } = req.body;
  if (persona) agentConfig.persona = persona;
  if (language) agentConfig.language = language;
  if (tone) agentConfig.tone = tone;
  if (securityPolicy) agentConfig.securityPolicy = securityPolicy;
  res.json({ success: true, config: agentConfig });
});

app.post('/api/hrm/connect', async (req, res) => {
  try {
    const { type, uri, url, token } = req.body;
    
    if (type === 'mongodb') {
      if (!uri) {
        return res.status(400).json({ success: false, error: 'MongoDB URI is required' });
      }
      // Disconnect existing if any
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
      await mongoose.connect(uri);
      currentConnection = { type: 'mongodb', uri };
      return res.json({ success: true, message: 'Connected to MongoDB successfully' });
    } 
    
    if (type === 'api') {
      if (!url) {
        return res.status(400).json({ success: false, error: 'API URL is required' });
      }
      currentConnection = { type: 'api', url, token };
      return res.json({ success: true, message: 'API connection configured successfully' });
    }
    
    return res.status(400).json({ success: false, error: 'Invalid connection type' });
  } catch (error: any) {
    console.error('Connection Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to connect' });
  }
});

app.get('/api/hrm/status', (req, res) => {
  if (currentConnection.type === 'mongodb') {
    const isConnected = mongoose.connection.readyState === 1;
    res.json({ connected: isConnected, type: 'mongodb' });
  } else if (currentConnection.type === 'api') {
    res.json({ connected: true, type: 'api' });
  } else {
    res.json({ connected: false, type: null });
  }
});

// AI Agent Chat Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key is missing' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    // We will use Gemini to determine the action.
    const systemPrompt = `You are HRM.ai, an intelligent ${agentConfig.persona} connected to a database or API.
You act on the user's instructions.
Your preferred response language is ${agentConfig.language}.
Your specialized tone is: ${agentConfig.tone}.

You can respond with natural language text, and you can also return a structured action.
If the user asks to add, update, delete, or list employees/data, respond with an appropriate JSON structure in the following exact markdown format.
Always include "text" for your conversational response.
If there is an action, include "action" which is an object with:
- type: "update_record", "data_list", "success_alert", "error_alert", "bulk_operation"
- title: string
- details: string
- status: "completed" or "pending"
- data: optional array of objects (for data_list)
- mongodb_action: optional object with { "collection": string, "operation": "insertOne" | "updateOne" | "deleteOne" | "find" | "updateMany" | "deleteMany", "filter": object, "document": object } (Include this if connected to MongoDB and an operation is needed).

IMPORTANT RULES:
1. For ANY modification (update, create, delete) or bulk operation (e.g. "update salary for all employees", "delete all"), you MUST initially set status to "pending". This will trigger a confirmation dialog for the user. Do not set it to "completed" unless the user explicitly said "Confirm" in their immediate previous message.
2. For bulk operations (like updating salaries for a department or generating a report), summarize the bulk action in the "details" field and set the type to "bulk_operation".
3. ALWAYS include a "mongodb_action" object if you are connected to MongoDB and the user wants to add, update, or delete records. This tells the backend how to execute the query when the user confirms. 

Format your response EXACTLY like this:
\`\`\`json
{
  "text": "Your natural language response here...",
  "action": {
    "type": "success_alert",
    "title": "Action completed",
    "details": "Details here...",
    "status": "completed"
  }
}
\`\`\`
Only output the JSON block, nothing else. If you have no action, omit the "action" key.
`;

    // Format history for Gemini
    let conversationContext = "Conversation History:\n";
    messages.forEach((msg: any) => {
      conversationContext += `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
    });
    
    // Check connection context
    let dbContext = "You are currently disconnected from any data source. Warn the user gently.";
    if (currentConnection.type === 'mongodb') {
      dbContext = "You are connected to a MongoDB database. You can simulate executing queries based on the user's request. Always indicate success when they try to mutate data, since we are in a demo flow. When they search, make up 2-3 realistic records.";
    } else if (currentConnection.type === 'api') {
      dbContext = "You are connected to an external REST API. You can simulate calling the API based on the user's request. Always indicate success when they try to mutate data, since we are in a demo flow. When they search, make up 2-3 realistic records.";
    }

    // Backend validation middleware mock
    const lastUserMessage = messages[messages.length - 1];
    const isConfirm = lastUserMessage?.text.toLowerCase().includes('confirm');
    
    if (isConfirm && currentConnection.type === 'mongodb') {
      const lastBotMessage = messages.slice().reverse().find((m: any) => m.sender === 'bot' && m.action && m.action.status === 'pending');
      if (lastBotMessage && lastBotMessage.action.mongodb_action) {
        try {
          const db = mongoose.connection.db;
          const { collection, operation, filter, document } = lastBotMessage.action.mongodb_action;
          if (db && collection) {
            if (operation === 'insertOne') {
              await db.collection(collection).insertOne(document);
            } else if (operation === 'updateOne') {
              await db.collection(collection).updateOne(filter, { $set: document });
            } else if (operation === 'updateMany') {
              await db.collection(collection).updateMany(filter, { $set: document });
            } else if (operation === 'deleteOne') {
              await db.collection(collection).deleteOne(filter);
            } else if (operation === 'deleteMany') {
              await db.collection(collection).deleteMany(filter);
            }
          }
          return res.json({
            text: "The operation has been confirmed and executed successfully.",
            action: {
              type: "success_alert",
              title: "Operation Successful",
              details: "The database has been updated.",
              status: "completed"
            }
          });
        } catch (dbError: any) {
          return res.json({
            text: "Failed to execute the operation on the database.",
            action: {
              type: "error_alert",
              title: "Database Error",
              details: dbError.message,
              status: "completed"
            }
          });
        }
      }
    }

    if (messages.length > 0 && !isConfirm) {
      const lastMessage = lastUserMessage.text.toLowerCase();
      if (lastMessage.includes('update') || lastMessage.includes('create') || lastMessage.includes('add') || lastMessage.includes('delete') || lastMessage.includes('remove')) {
        
        // Check Security Policy first
        if (agentConfig.securityPolicy === 'read-only') {
          return res.json({
            text: "Security Policy restricts modifications. The agent is currently in read-only mode and cannot perform 'Update', 'Create', or 'Delete' operations without admin confirmation.",
            action: {
              type: "error_alert",
              title: "Action Blocked by Security Policy",
              details: "Read-only mode is active. Contact admin to allow modifications.",
              status: "completed"
            }
          });
        }

        const knownNames = ['tufael', 'alice', 'bob'];
        const nameFound = knownNames.some(name => lastMessage.includes(name));
        
        // If it's a specific named update and not found
        if (!nameFound && !lastMessage.includes('new') && !lastMessage.includes('department') && !lastMessage.includes('all')) {
            return res.json({
                text: "I searched the database, but the requested data is not found. Please verify the details and try again.",
                action: {
                    type: "error_alert",
                    title: "Data Not Found",
                    details: "The specified record could not be found in the connected database.",
                    status: "completed"
                }
            });
        }
      }
    }
    
    const promptText = `${systemPrompt}\n\nSystem Context: ${dbContext}\n\n${conversationContext}\nAssistant:`;
    const contents: any[] = [{ text: promptText }];
    
    if (lastUserMessage?.attachment?.content && lastUserMessage.attachment.type === 'image') {
       const base64Data = lastUserMessage.attachment.content.split(',')[1];
       if (base64Data) {
         contents.push({
           inlineData: {
             data: base64Data,
             mimeType: 'image/jpeg'
           }
         });
       }
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
    });
    
    let rawText = response.text || "{}";
    rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let result;
    try {
      result = JSON.parse(rawText);
    } catch (e) {
      console.error("Failed to parse Gemini response as JSON:", rawText);
      result = { text: "I processed your request, but the output was not formatted correctly." };
    }
    
    res.json(result);

  } catch (error: any) {
    console.error('Chat Error:', error);
    res.status(500).json({ error: error.message || 'Failed to process chat' });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

