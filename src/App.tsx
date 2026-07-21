import React, { useState, useEffect } from 'react';
import AIAgentView from './views/AIAgentView';
import { Bot, Settings, Link2, X, Loader2, Database, Globe, Users, UserCheck, Clock, TrendingUp, ShieldAlert } from 'lucide-react';

export default function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [connectionType, setConnectionType] = useState<'mongodb' | 'api'>('mongodb');
  const [activeTab, setActiveTab] = useState<'data' | 'agent'>('data');
  
  // Agent Config State
  const [agentPersona, setAgentPersona] = useState('professional HR assistant');
  const [agentLanguage, setAgentLanguage] = useState('English');
  const [agentTone, setAgentTone] = useState('professional and helpful');
  const [agentSecurityPolicy, setAgentSecurityPolicy] = useState('read-write');
  
  // MongoDB State
  const [mongoUri, setMongoUri] = useState('');
  
  // API State
  const [apiUrl, setApiUrl] = useState('https://api.myhrm.com/v1');
  const [apiToken, setApiToken] = useState('');
  
  const [settingsError, setSettingsError] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [connectedType, setConnectedType] = useState<'mongodb' | 'api' | null>(null);

  useEffect(() => {
    // Check initial status
    fetch('/api/hrm/status')
      .then(res => res.json())
      .then(data => {
        setIsConnected(data.connected);
        if (data.connected) {
          setConnectedType(data.type);
        }
      })
      .catch(console.error);
      
    // Fetch agent config
    fetch('/api/agent/config')
      .then(res => res.json())
      .then(data => {
        if (data.persona) setAgentPersona(data.persona);
        if (data.language) setAgentLanguage(data.language);
        if (data.tone) setAgentTone(data.tone);
        if (data.securityPolicy) setAgentSecurityPolicy(data.securityPolicy);
      })
      .catch(console.error);
  }, []);

  const handleSaveSettings = async () => {
    setSettingsError('');
    setIsConnecting(true);

    try {
      if (activeTab === 'agent') {
        const response = await fetch('/api/agent/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            persona: agentPersona,
            language: agentLanguage,
            tone: agentTone,
            securityPolicy: agentSecurityPolicy
          })
        });
        
        if (!response.ok) throw new Error('Failed to save agent config');
        setShowSettings(false);
      } else {
        if (connectionType === 'mongodb') {
          if (!mongoUri.trim()) {
            throw new Error('MongoDB URI cannot be empty.');
          }
          if (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://')) {
            throw new Error('Please enter a valid MongoDB connection string.');
          }
        } else {
          if (!apiUrl.trim()) {
            throw new Error('API URL cannot be empty.');
          }
          try {
            new URL(apiUrl);
          } catch (_) {
            throw new Error('Please enter a valid API URL (e.g., https://api.myhrm.com/v1).');
          }
        }
        
        const response = await fetch('/api/hrm/connect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            type: connectionType,
            uri: connectionType === 'mongodb' ? mongoUri : undefined,
            url: connectionType === 'api' ? apiUrl : undefined,
            token: connectionType === 'api' ? apiToken : undefined
          })
        });
        
        const data = await response.json();
        
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to connect');
        }
        
        setIsConnected(true);
        setConnectedType(connectionType);
        setShowSettings(false);
        
        // clear sensitive data from UI
        if (connectionType === 'mongodb') setMongoUri('');
        if (connectionType === 'api') setApiToken('');
      }
    } catch (err: any) {
      setSettingsError(err.message || 'Operation failed. Please check your settings.');
      if (activeTab === 'data') {
        setIsConnected(false);
        setConnectedType(null);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Integration Bar */}
      <header className="h-16 bg-white border-b border-slate-200/60 flex items-center justify-between px-6 shrink-0 shadow-sm z-10 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-50/50 to-transparent pointer-events-none"></div>
        <div className="flex items-center relative z-10">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl flex items-center justify-center mr-3 shadow-md shadow-indigo-200/50">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold tracking-tight text-slate-900 leading-tight">HRM.ai Agent</h1>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mt-0.5">Standalone AI Module</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 text-sm relative z-10">
          <button 
            onClick={() => setShowSettings(true)}
            className={`flex items-center px-3 py-1.5 rounded-full font-medium border shadow-sm transition-all ${
              isConnected 
                ? 'text-emerald-700 bg-emerald-50/80 border-emerald-200/60 hover:bg-emerald-100' 
                : 'text-amber-700 bg-amber-50/80 border-amber-200/60 hover:bg-amber-100'
            }`}
          >
            {isConnected ? (
              <>
                <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse"></span>
                {connectedType === 'mongodb' ? <Database className="w-3.5 h-3.5 mr-1.5 opacity-70" /> : <Globe className="w-3.5 h-3.5 mr-1.5 opacity-70" />}
                Connected to {connectedType === 'mongodb' ? 'MongoDB' : 'API'}
              </>
            ) : (
              <>
                <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                <Link2 className="w-3.5 h-3.5 mr-1.5 opacity-70" />
                Connect Data Source
              </>
            )}
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1"></div>
          <button 
            onClick={() => setShowSettings(true)}
            className="text-slate-400 hover:text-indigo-600 transition-colors p-2 rounded-full hover:bg-indigo-50"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex flex-col md:flex-row relative bg-white">
        {/* Left Dashboard Panel (Employee Stats & Widgets) */}
        <div className="w-full md:w-[340px] lg:w-[400px] bg-slate-50/50 border-r border-slate-200/60 p-6 flex flex-col gap-6 overflow-y-auto shrink-0 hidden md:flex">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">System Overview</h2>
            <p className="text-xs text-slate-500">Live metrics from connected database</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col">
              <div className="flex items-center text-slate-500 mb-2">
                <Users className="w-4 h-4 mr-1.5" />
                <span className="text-[10px] font-semibold uppercase tracking-wider">Total Headcount</span>
              </div>
              <span className="text-2xl font-bold text-slate-900 mt-auto">2,492</span>
              <span className="text-[10px] text-emerald-600 font-medium mt-1 flex items-center">
                <TrendingUp className="w-3 h-3 mr-0.5" /> +12 this month
              </span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col">
              <div className="flex items-center text-slate-500 mb-2">
                <UserCheck className="w-4 h-4 mr-1.5" />
                <span className="text-[10px] font-semibold uppercase tracking-wider">Active Today</span>
              </div>
              <span className="text-2xl font-bold text-slate-900 mt-auto">2,105</span>
              <span className="text-[10px] text-slate-400 font-medium mt-1">84% present</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm flex-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4 flex items-center">
              <Clock className="w-4 h-4 mr-1.5" />
              Recent Activity
            </h3>
            <div className="space-y-4">
              {[
                { name: 'Alice Smith', action: 'Time Off Request', time: '2 hours ago' },
                { name: 'Bob Jones', action: 'Role Change', time: '5 hours ago' },
                { name: 'Tufael Ahmed', action: 'Expense Report', time: '1 day ago' },
                { name: 'Sarah Lee', action: 'Onboarding', time: '2 days ago' }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between group">
                  <div className="flex items-center">
                    <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600 mr-3 border border-slate-200/60">
                      {item.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.action}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium text-slate-400 opacity-80 group-hover:opacity-100 transition-opacity">{item.time}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-auto pt-2">
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 p-5 rounded-2xl border border-indigo-100 relative overflow-hidden group hover:shadow-sm transition-all">
              <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity group-hover:scale-110 duration-500">
                <Bot className="w-20 h-20 text-indigo-900" />
              </div>
              <h3 className="text-sm font-bold text-indigo-900 mb-1 relative z-10">Agent Profile</h3>
              <p className="text-xs font-medium text-indigo-700/80 mb-1 relative z-10 line-clamp-1 capitalize">Persona: {agentPersona}</p>
              <p className="text-[10px] font-semibold text-indigo-700/60 mb-3 relative z-10 uppercase tracking-wider flex items-center">
                <ShieldAlert className="w-3 h-3 mr-1" />
                {agentSecurityPolicy === 'read-write' ? 'Read-Write (Full Access)' : 'Read-Only Mode'}
              </p>
              <button 
                onClick={() => {
                  setActiveTab('agent');
                  setShowSettings(true);
                }}
                className="text-xs font-semibold bg-white text-indigo-600 px-3 py-1.5 rounded-lg border border-indigo-200/50 hover:bg-indigo-50 hover:border-indigo-300 transition-colors shadow-sm relative z-10 w-full"
              >
                Configure Settings
              </button>
            </div>
          </div>
        </div>

        {/* Right Chat Interface */}
        <div className="flex-1 overflow-hidden relative">
          <AIAgentView />
        </div>
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl shadow-indigo-900/10 w-full max-w-md overflow-hidden ring-1 ring-slate-200/50 flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
              <h2 className="text-lg font-display font-bold text-slate-900 flex items-center">
                <Settings className="w-5 h-5 mr-2 text-indigo-500" />
                Settings
              </h2>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors" disabled={isConnecting}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-4 bg-slate-50/50 border-b border-slate-200">
              <div className="flex space-x-4">
                <button 
                  onClick={() => setActiveTab('data')}
                  className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'data' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Data Source
                </button>
                <button 
                  onClick={() => setActiveTab('agent')}
                  className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'agent' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Agent Profile
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-5 bg-slate-50/50 overflow-y-auto">
              {activeTab === 'data' ? (
                <>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Connect this AI agent to your database or external API. The agent will process user requests and execute them securely.
                  </p>
                  
                  <div className="flex bg-slate-200/50 p-1 rounded-xl">
                    <button 
                      onClick={() => setConnectionType('mongodb')}
                      className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                        connectionType === 'mongodb' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      MongoDB
                    </button>
                    <button 
                      onClick={() => setConnectionType('api')}
                      className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                        connectionType === 'api' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      REST API
                    </button>
                  </div>

                  <div className="space-y-4">
                    {connectionType === 'mongodb' ? (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">MongoDB Connection URI</label>
                        <input 
                          type="password" 
                          value={mongoUri}
                          onChange={(e) => setMongoUri(e.target.value)}
                          disabled={isConnecting}
                          className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-sm shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none disabled:opacity-50" 
                          placeholder="mongodb+srv://user:pass@cluster.mongodb.net/dbname"
                        />
                        <p className="text-[10px] text-slate-400 mt-1.5">Your URI will not be stored in the browser after connection.</p>
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">API Base URL</label>
                          <input 
                            type="text" 
                            value={apiUrl}
                            onChange={(e) => setApiUrl(e.target.value)}
                            disabled={isConnecting}
                            className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-sm shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none disabled:opacity-50" 
                            placeholder="https://api.yourdomain.com/v1"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">Authentication Token (Optional)</label>
                          <input 
                            type="password" 
                            value={apiToken}
                            onChange={(e) => setApiToken(e.target.value)}
                            disabled={isConnecting}
                            className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-sm shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none disabled:opacity-50" 
                            placeholder="Bearer token or API key"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Configure how the AI agent responds to user queries. These settings will be injected into all LLM calls.
                  </p>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">Persona</label>
                      <input 
                        type="text" 
                        value={agentPersona}
                        onChange={(e) => setAgentPersona(e.target.value)}
                        disabled={isConnecting}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-sm shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none disabled:opacity-50" 
                        placeholder="e.g., professional HR assistant"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">Preferred Response Language</label>
                      <input 
                        type="text" 
                        value={agentLanguage}
                        onChange={(e) => setAgentLanguage(e.target.value)}
                        disabled={isConnecting}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-sm shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none disabled:opacity-50" 
                        placeholder="e.g., English, Spanish, French"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">Specialized Tone</label>
                      <input 
                        type="text" 
                        value={agentTone}
                        onChange={(e) => setAgentTone(e.target.value)}
                        disabled={isConnecting}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-sm shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none disabled:opacity-50" 
                        placeholder="e.g., professional, casual, enthusiastic"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">Security Policy</label>
                      <select 
                        value={agentSecurityPolicy}
                        onChange={(e) => setAgentSecurityPolicy(e.target.value)}
                        disabled={isConnecting}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-sm shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none disabled:opacity-50"
                      >
                        <option value="read-write">Read & Write (Full Access)</option>
                        <option value="read-only">Read-Only (No Modifications)</option>
                      </select>
                    </div>
                  </div>
                </>
              )}
              
              {settingsError && (
                <div className="text-sm font-medium text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-100 flex items-start">
                  <span className="mr-2 mt-0.5">⚠</span>
                  <span className="break-words break-all">{settingsError}</span>
                </div>
              )}
            </div>
            
            <div className="p-5 border-t border-slate-100 bg-white flex justify-end space-x-3 shrink-0">
              <button onClick={() => setShowSettings(false)} disabled={isConnecting} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50">
                Cancel
              </button>
              <button onClick={handleSaveSettings} disabled={isConnecting} className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-200 rounded-xl transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center min-w-[140px]">
                {isConnecting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  activeTab === 'data' ? 'Save & Connect' : 'Save Config'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

