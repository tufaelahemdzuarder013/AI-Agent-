import React, { useState, useRef, useEffect } from 'react';
import { Mic, Send, Bot, FileText, UserPlus, ShieldAlert, Sparkles, LineChart, Database, MessageSquare, Clock, Loader2, Play, Download, Volume2, WifiOff, Command, UserCircle, Paperclip, File, Image as ImageIcon, X } from 'lucide-react';

type MessageAction = {
  type: string;
  title: string;
  details: string;
  status: 'pending' | 'completed';
  data?: Record<string, string>[];
  mongodb_action?: any;
};

type MessageAttachment = {
  name: string;
  url: string;
  type: 'image' | 'pdf' | 'other';
  content?: string;
};

type Message = {
  id: number;
  sender: 'user' | 'bot';
  text: string;
  action?: MessageAction;
  attachment?: MessageAttachment;
};

type AttachmentState = {
  file: globalThis.File;
  url: string;
  type: 'image' | 'pdf' | 'other';
  content?: string;
};

export default function AIAgentView() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Welcome to HRM.ai. I am your intelligent assistant, securely connected to your core database. How can I help you streamline your HR workflows today?'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [attachment, setAttachment] = useState<AttachmentState | null>(null);
  const [status, setStatus] = useState<'idle' | 'listening' | 'processing'>('idle');
  const [isListening, setIsListening] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [pendingActionDialog, setPendingActionDialog] = useState<{messageId: number, action: MessageAction} | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const type = file.type.startsWith('image/') ? 'image' : (file.type === 'application/pdf' ? 'pdf' : 'other');
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setAttachment({ file, url, type, content });
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setInputValue(prev => prev + (prev ? ' ' : '') + finalTranscript);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        setStatus('idle');
      };
      
      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
        setStatus('idle');
      };
    }
  }, []);


  const historySessions = [
    { id: 1, title: 'Payroll query for Q3', time: '2 hours ago' },
    { id: 2, title: 'Leave management update', time: 'Yesterday' },
    { id: 3, title: 'Onboarding John Doe', time: 'Oct 15' },
    { id: 4, title: 'Analytics on turnover', time: 'Oct 12' },
  ];

  const commandShortcuts = [
    "Fetch Employee List",
    "Create New Leave",
    "Generate Performance Report",
    "Update salary for engineering",
    "Show turnover analytics"
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  const allCommands = [
    { cmd: '/leave', desc: 'Manage leave requests' },
    { cmd: '/onboard', desc: 'Start onboarding workflow' },
    { cmd: '/payroll', desc: 'Run payroll calculation' },
    { cmd: '/analytics', desc: 'Show HR analytics' },
    { cmd: '/report', desc: 'Generate custom report' },
    { cmd: '/search', desc: 'Find an employee' }
  ];

  const filteredCommands = inputValue.startsWith('/') 
    ? allCommands.filter(c => c.cmd.includes(inputValue.toLowerCase()))
    : [];

  const handleSend = async (text?: string) => {
    const textToSend = text || inputValue;
    if (!textToSend.trim() && !attachment) return;
    
    const userMessage: Message = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      attachment: attachment ? { name: attachment.file.name, url: attachment.url, type: attachment.type, content: attachment.content } : undefined
    };

    // Add user message
    const newMessages = [
      ...messages,
      userMessage
    ];
    setMessages(newMessages);
    setInputValue('');
    setAttachment(null);
    setStatus('processing');
    setIsListening(false);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: newMessages })
      });
      
      const data = await response.json();
      
      const newBotMessageId = Date.now() + 1;
      setMessages(prev => {
        return [
          ...prev,
          {
            id: newBotMessageId,
            sender: 'bot',
            text: data.text || "I processed your request.",
            action: data.action
          }
        ];
      });
      
      if (data.action && data.action.status === 'pending') {
        setPendingActionDialog({ messageId: newBotMessageId, action: data.action });
      }
      
      setStatus('idle');
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: "I encountered a network error while trying to reach the server.",
          action: {
            type: 'error_alert',
            title: 'Connection Error',
            details: 'Could not connect to the backend agent.',
            status: 'completed'
          }
        }
      ]);
      setStatus('idle');
    }
  };

  const toggleMic = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      } else {
        setIsListening(false);
        setStatus('idle');
      }
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
          setStatus('listening');
        } catch (e) {
          console.error("Speech recognition start error", e);
        }
      } else {
        alert("Your browser does not support Speech Recognition. Try using Google Chrome.");
      }
    }
  };

  const handleReadAloud = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Text-to-speech is not supported in your browser.');
    }
  };

  const handleNewConversation = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'bot',
        text: 'Welcome to HRM.ai. I am your intelligent assistant, securely connected to your core database. How can I help you streamline your HR workflows today?'
      }
    ]);
    setInputValue('');
  };

  const handleLoadHistory = (session: typeof historySessions[0]) => {
    setMessages([
      {
        id: Date.now(),
        sender: 'user',
        text: session.title
      },
      {
        id: Date.now() + 1,
        sender: 'bot',
        text: `Loaded historical session data for: "${session.title}". You can continue the conversation here.`
      }
    ]);
  };

  const handleTaskClick = (taskName: string) => {
    alert(`Showing details for background task: ${taskName}. In a real app, this would open a modal with task progress and logs.`);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 max-w-[1400px] mx-auto">
      
      {/* Left Sidebar: Chat History */}
      <div className="hidden xl:flex w-72 bg-white rounded-2xl shadow-sm ring-1 ring-slate-200/60 flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-white flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 flex items-center text-sm uppercase tracking-wide">
            <Clock className="w-4 h-4 mr-2 text-indigo-500" />
            Chat History
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1 bg-slate-50/30">
          {historySessions.map(session => (
            <button 
              key={session.id} 
              onClick={() => handleLoadHistory(session)}
              className="w-full text-left p-3 rounded-xl hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200/60 transition-all group"
            >
              <div className="flex items-start">
                <MessageSquare className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 mt-0.5 mr-2.5 shrink-0 transition-colors" />
                <div>
                  <p className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors truncate">{session.title}</p>
                  <p className="text-[11px] font-medium text-slate-400 mt-1 uppercase tracking-wider">{session.time}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
        <div className="p-4 border-t border-slate-100 bg-white">
          <button 
            onClick={handleNewConversation}
            className="w-full py-2.5 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-100 hover:text-slate-900 transition-colors flex items-center justify-center"
          >
            <Sparkles className="w-4 h-4 mr-2 text-slate-400" />
            New Conversation
          </button>
        </div>
      </div>

      {/* Center: Chat Interface */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm ring-1 ring-slate-200/60 flex flex-col overflow-hidden relative">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        <div className="p-5 border-b border-slate-100 bg-white flex items-center justify-between mt-1">
          <div className="flex items-center">
            <div className="p-2.5 bg-gradient-to-br from-indigo-50 to-indigo-100/50 text-indigo-600 rounded-xl mr-3 ring-1 ring-indigo-200/50">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-3">
                <h2 className="text-lg font-display font-bold text-slate-900">HRM Intelligence</h2>
                {/* Agent Status Indicators */}
                {status === 'idle' && (
                  <span className="flex items-center text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200/60 uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5 shadow-[0_0_6px_rgba(16,185,129,0.4)]"></span>
                    Online
                  </span>
                )}
                {status === 'listening' && (
                  <span className="flex items-center text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-1 rounded-md border border-rose-200/60 uppercase tracking-wider animate-pulse">
                    <Mic className="w-3 h-3 mr-1" />
                    Listening
                  </span>
                )}
                {status === 'processing' && (
                  <span className="flex items-center text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-200/60 uppercase tracking-wider">
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    Processing
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-slate-500 mt-0.5">Voice or text commands (e.g., "Schedule an interview")</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center text-[11px] font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/60 uppercase tracking-wider">
              <Database className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
              Syncing
            </div>
            <button 
              className="hidden sm:flex items-center text-[11px] font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors shadow-sm active:scale-95 uppercase tracking-wider"
              onClick={() => alert('Exporting Chat Logs...')}
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Export
            </button>
          </div>
        </div>
        
        <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-50/50 flex flex-col">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} group w-full`}>
              {msg.sender === 'bot' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-50 to-indigo-100 flex items-center justify-center border border-indigo-200 shrink-0 mr-3 mt-1 shadow-sm">
                  <Bot className="w-4 h-4 text-indigo-600" />
                </div>
              )}
              <div className="flex flex-col relative max-w-[85%] sm:max-w-[75%] lg:max-w-[65%]">
                {msg.sender === 'user' && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 ml-auto mr-1">You</span>
                )}
                {msg.sender === 'bot' && (
                  <div className="flex items-center justify-between mb-1 ml-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">Agent Response</span>
                    <button 
                      onClick={() => handleReadAloud(msg.text)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-indigo-600"
                      title="Read aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <div className={`
                  p-4 rounded-2xl shadow-sm text-sm whitespace-pre-line leading-relaxed flex flex-col relative
                  ${msg.sender === 'user' 
                    ? 'bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-tr-sm border border-slate-700' 
                    : 'bg-white border border-slate-200/60 text-slate-800 rounded-tl-sm'}
                `}>
                  {msg.attachment && (
                    <div className={`mb-3 flex flex-col ${msg.text ? 'pb-3 border-b border-white/20' : ''}`}>
                      {msg.attachment.type === 'image' ? (
                        <img src={msg.attachment.url} alt="Attached" className="max-w-full h-auto max-h-48 rounded-lg shadow-sm object-cover" />
                      ) : (
                        <div className="flex items-center space-x-2 bg-white/20 p-2.5 rounded-lg backdrop-blur-sm">
                          <File className="w-5 h-5 shrink-0" />
                          <span className="text-sm font-medium truncate">{msg.attachment.name}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {msg.text && <span className={msg.sender === 'user' ? 'text-slate-100 font-medium' : 'text-slate-700'}>{msg.text}</span>}
                  {msg.action && (
                    <div className={`mt-4 p-3 rounded-xl border shadow-sm ${
                      msg.action.type === 'data_list' ? 'bg-slate-50 border-slate-200 text-slate-900' :
                      msg.action.status === 'completed' 
                        ? (msg.action.type === 'error_alert' ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900') 
                        : 'bg-indigo-50 border-indigo-200 text-indigo-950'
                    }`}>
                      <div className="flex items-center mb-2">
                        {msg.action.type === 'update_record' && <Database className="w-4 h-4 mr-2 text-indigo-500" />}
                        {msg.action.type === 'bulk_operation' && <Database className="w-4 h-4 mr-2 text-indigo-500" />}
                        {msg.action.type === 'data_list' && <Database className="w-4 h-4 mr-2 text-slate-500" />}
                        {msg.action.type === 'success_alert' && <Sparkles className="w-4 h-4 mr-2 text-emerald-500" />}
                        {msg.action.type === 'error_alert' && <ShieldAlert className="w-4 h-4 mr-2 text-rose-500" />}
                        <span className="font-semibold text-sm tracking-tight">{msg.action.title}</span>
                      </div>
                    <div className={`text-xs p-2 rounded-lg font-mono ${
                      msg.action.type === 'data_list' ? 'bg-white' :
                      msg.action.status === 'completed' 
                        ? (msg.action.type === 'error_alert' ? 'bg-rose-100/50' : 'bg-emerald-100/50') 
                        : 'bg-white/60'
                    }`}>
                      {msg.action.details}
                    </div>
                    {msg.action.data && (
                      <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200/60 bg-white shadow-sm">
                        <table className="w-full text-left text-xs whitespace-nowrap">
                          <thead className="bg-slate-50/50 border-b border-slate-200/60 text-slate-500">
                            <tr>
                              {Object.keys(msg.action.data[0]).map(key => (
                                <th key={key} className="px-3 py-2 font-semibold tracking-wide uppercase text-[10px]">{key}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {msg.action.data.map((row, i) => (
                              <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                {Object.values(row).map((val: any, j) => (
                                  <td key={j} className="px-3 py-2 text-slate-700 font-medium">{val}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
                </div>
              </div>
            </div>
          ))}
          {status === 'processing' && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200/60 p-4 rounded-2xl rounded-bl-sm shadow-sm flex flex-col space-y-2 max-w-xs">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Agent is analyzing...</span>
                <div className="flex items-center space-x-1.5 h-4">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="relative">
            {showShortcuts && (
              <div className="absolute bottom-[calc(100%+12px)] left-0 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-30">
                <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Command Shortcuts</span>
                  <button onClick={() => setShowShortcuts(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-2 space-y-1 max-h-60 overflow-y-auto">
                  {commandShortcuts.map((shortcut, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setShowShortcuts(false);
                        handleSend(shortcut);
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-xl transition-colors flex items-center"
                    >
                      <Sparkles className="w-3 h-3 mr-2 text-indigo-400 shrink-0" />
                      <span className="truncate">{shortcut}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {attachment && (
              <div className="absolute bottom-[calc(100%+12px)] left-0 bg-white border border-slate-200 p-2 rounded-2xl shadow-lg flex items-center space-x-3 max-w-sm ring-1 ring-slate-900/5 z-20">
                {attachment.type === 'image' ? (
                  <img src={attachment.url} alt="attachment preview" className="w-12 h-12 object-cover rounded-xl" />
                ) : (
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-500 shrink-0">
                    <File className="w-6 h-6" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{attachment.file.name}</p>
                  <p className="text-xs text-slate-400 uppercase tracking-wider">{attachment.type}</p>
                </div>
                <button onClick={() => setAttachment(null)} className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            
            {filteredCommands.length > 0 && (
              <div className="absolute bottom-[calc(100%+12px)] left-0 w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-10 ring-1 ring-slate-900/5">
                <div className="p-3 bg-slate-50/50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Available Commands
                </div>
                <ul className="max-h-48 overflow-y-auto p-1.5">
                  {filteredCommands.map((c, i) => (
                    <li key={i}>
                      <button 
                        onClick={() => {
                          setInputValue(c.cmd + ' ');
                          inputRef.current?.focus();
                        }}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-indigo-50/50 rounded-xl flex items-center group transition-colors"
                      >
                        <div className="w-6 h-6 rounded-md bg-white border border-slate-200 flex items-center justify-center mr-3 group-hover:border-indigo-200 group-hover:text-indigo-600 shadow-sm shrink-0">
                          <Command className="w-3 h-3 text-slate-400 group-hover:text-indigo-600" />
                        </div>
                        <span className="font-semibold text-slate-700 mr-2">{c.cmd}</span>
                        <span className="text-slate-500 text-xs truncate">{c.desc}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className={`flex items-center p-1.5 rounded-[2rem] border transition-all ${
              isListening ? 'bg-rose-50 border-rose-200 shadow-inner' : 'bg-white border-slate-200 shadow-sm focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10'
            }`}>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className={`ml-1 p-2.5 rounded-full transition-colors shrink-0 ${
                  isListening ? 'text-rose-400 hover:text-rose-600 hover:bg-rose-100' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                }`}
                title="Attach File"
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setShowShortcuts(!showShortcuts)}
                className={`ml-1 p-2.5 rounded-full transition-colors shrink-0 ${
                  showShortcuts ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                }`}
                title="Command Shortcuts"
              >
                <Sparkles className="w-5 h-5" />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*,application/pdf,.doc,.docx,.txt" 
                onChange={handleFileChange} 
              />
              
              <button 
                onClick={toggleMic}
                className={`ml-1 mr-2 w-11 h-11 flex items-center justify-center rounded-full transition-all relative shrink-0 ${
                  isListening ? 'text-rose-600' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                }`}
              >
                {isListening && (
                  <>
                    <div className="absolute inset-0 rounded-full border border-rose-300"></div>
                    <div className="absolute inset-[-6px] rounded-full border border-rose-200/60"></div>
                  </>
                )}
                <Mic className="w-5 h-5 relative z-10" />
              </button>

              <input 
                ref={inputRef}
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={isListening ? "Listening... Speak now..." : "Voice or text commands... (Type '/' for commands)"} 
                className={`flex-1 bg-transparent border-none focus:outline-none focus:ring-0 py-2 min-w-0 ${
                  isListening ? 'placeholder-rose-400 text-rose-900' : 'placeholder-slate-400 text-slate-900'
                }`}
              />

              <button 
                onClick={() => handleSend()}
                disabled={!inputValue.trim() && !isListening && !attachment}
                className="ml-2 w-11 h-11 flex items-center justify-center bg-indigo-600 text-white rounded-full transition-all disabled:opacity-0 disabled:scale-90 hover:bg-indigo-700 hover:shadow-md hover:shadow-indigo-200 active:scale-95 shrink-0"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar: AI Capabilities */}
      <div className="hidden lg:block w-80 space-y-4">
        <h3 className="font-semibold text-slate-900 flex items-center text-sm uppercase tracking-wide">
          <Play className="w-4 h-4 mr-2 text-indigo-500" />
          Background Tasks
        </h3>
        
        <button onClick={() => handleTaskClick('AI CV Screening')} className="w-full text-left bg-white p-4 rounded-2xl ring-1 ring-slate-200/60 shadow-sm flex items-start space-x-3 group hover:ring-indigo-200 hover:shadow-md transition-all">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0 group-hover:scale-110 transition-transform">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">AI CV Screening</p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Automatically parsing 12 new resumes for the Frontend Developer role.</p>
          </div>
        </button>

        <button onClick={() => handleTaskClick('Onboarding Automation')} className="w-full text-left bg-white p-4 rounded-2xl ring-1 ring-slate-200/60 shadow-sm flex items-start space-x-3 group hover:ring-indigo-200 hover:shadow-md transition-all">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0 group-hover:scale-110 transition-transform">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Onboarding Automation</p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">3 employees currently in automated orientation workflows.</p>
          </div>
        </button>

        <button onClick={() => handleTaskClick('Predictive Analytics')} className="w-full text-left bg-white p-4 rounded-2xl ring-1 ring-slate-200/60 shadow-sm flex items-start space-x-3 group hover:ring-indigo-200 hover:shadow-md transition-all">
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg shrink-0 group-hover:scale-110 transition-transform">
            <LineChart className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Predictive Analytics</p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Analyzing company sentiment and predicting potential turnover risks.</p>
          </div>
        </button>

        <button onClick={() => handleTaskClick('Fraud Detection')} className="w-full text-left bg-white p-4 rounded-2xl ring-1 ring-slate-200/60 shadow-sm flex items-start space-x-3 group hover:ring-indigo-200 hover:shadow-md transition-all">
          <div className="p-2 bg-rose-50 text-rose-600 rounded-lg shrink-0 group-hover:scale-110 transition-transform">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Fraud Detection</p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Monitoring proxy attendance and policy violations actively.</p>
          </div>
        </button>
      </div>

      {pendingActionDialog && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden ring-1 ring-slate-200/50">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <ShieldAlert className="w-5 h-5 mr-2 text-indigo-500" />
                Confirm Action
              </h2>
              <button onClick={() => setPendingActionDialog(null)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm font-medium text-slate-600 mb-4">
                The agent is about to execute the following modification to the connected database. Please review the changes:
              </p>
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 mb-6">
                <h3 className="font-semibold text-indigo-900 mb-2 text-sm">{pendingActionDialog.action.title}</h3>
                <p className="text-sm text-indigo-800/80 whitespace-pre-wrap font-mono text-xs">{pendingActionDialog.action.details}</p>
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={() => {
                    handleSend('Cancel');
                    setPendingActionDialog(null);
                  }}
                  className="flex-1 px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold text-sm rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
                >
                  Cancel Action
                </button>
                <button 
                  onClick={() => {
                    handleSend('Confirm');
                    setPendingActionDialog(null);
                  }}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-xl hover:bg-indigo-700 transition-colors shadow-sm hover:shadow-md"
                >
                  Confirm & Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

