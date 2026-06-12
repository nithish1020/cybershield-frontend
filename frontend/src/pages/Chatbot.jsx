import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { Send, Terminal, ShieldAlert, Key, Wifi, AlertTriangle } from 'lucide-react';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'CyberGuard AI',
      message: `### Hello, I am CyberGuard AI! 🤖
      
I am your dedicated cybersecurity virtual assistant. My mission is to help you learn security concepts, analyze potential threats, and answer queries regarding online safety.

How can I assist you today? Select a topic below or type your question.`
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    // Scroll to bottom on new messages
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const messageText = textToSend || inputValue;
    if (!messageText.trim()) return;

    // Clear input if sent from text input
    if (!textToSend) setInputValue('');

    // Add user message to history
    setMessages(prev => [...prev, { sender: 'User', message: messageText }]);
    setLoading(true);

    try {
      const res = await api.post('/api/chat', { message: messageText });
      if (res.data.success) {
        setMessages(prev => [...prev, { sender: 'CyberGuard AI', message: res.data.message }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { 
        sender: 'CyberGuard AI', 
        message: '⚠️ *Connection error. Unable to verify threat query. Please verify that the backend service is running.*' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    { label: 'OTP Safety', query: 'I received an email asking for my OTP code, is it safe?', icon: ShieldAlert },
    { label: 'Strong Passwords', query: 'How do I generate a strong, hack-resistant password?', icon: Key },
    { label: 'Public Wi-Fi Risks', query: 'What are the dangers of public WiFi hotspots?', icon: Wifi },
    { label: 'Ransomware Attack', query: 'My computer has a virus warning asking for bitcoin, what should I do?', icon: AlertTriangle }
  ];

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col justify-between animate-fade-in space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">CyberGuard AI</h1>
        <p className="text-sm text-slate-400">Ask security questions or check suspicious messages.</p>
      </div>

      {/* Main Chat Panel */}
      <div className="flex-1 glass-card rounded-2xl border-cyber-blue/20 flex flex-col overflow-hidden relative">
        <div className="absolute top-0 right-0 h-24 w-24 bg-cyber-blue/5 blur-xl rounded-full pointer-events-none" />
        
        {/* Messages Log */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg, idx) => {
            const isAI = msg.sender === 'CyberGuard AI';
            return (
              <div
                key={idx}
                className={`flex w-full ${isAI ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed border ${
                    isAI
                      ? 'bg-cyber-navy/70 border-cyber-border text-slate-200'
                      : 'bg-cyber-blue/10 border-cyber-blue/25 text-white'
                  }`}
                >
                  {/* Sender label */}
                  <div className="flex items-center space-x-1.5 mb-2 border-b border-cyber-border/40 pb-1.5">
                    <Terminal className={`h-3.5 w-3.5 ${isAI ? 'text-cyber-blue' : 'text-slate-400'}`} />
                    <span className="font-mono font-bold tracking-wider uppercase text-[9px] text-slate-400">
                      {msg.sender}
                    </span>
                  </div>
                  
                  {/* Response Text (supports simple markdown sections) */}
                  <div className="space-y-2 prose prose-invert prose-xs">
                    {msg.message.split('\n').map((line, lIdx) => {
                      if (line.startsWith('###')) {
                        return <h4 key={lIdx} className="font-bold text-white text-xs pt-1.5">{line.replace('###', '')}</h4>;
                      }
                      if (line.startsWith('*') || line.startsWith('-')) {
                        return <li key={lIdx} className="ml-2 pl-1 list-disc">{line.replace(/^[\*\-\s]+/, '')}</li>;
                      }
                      if (line.match(/^\d+\./)) {
                        return <div key={lIdx} className="ml-2 pl-1 font-mono">{line}</div>;
                      }
                      return <p key={lIdx} className="whitespace-pre-line">{line}</p>;
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-cyber-navy/70 border border-cyber-border rounded-2xl p-4 flex items-center space-x-2 text-xs text-slate-400">
                <span className="flex h-2 w-2 rounded-full bg-cyber-blue animate-ping" />
                <span className="font-mono text-[9px] uppercase tracking-wider">CyberGuard AI is analyzing...</span>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Suggestion Chips */}
        {messages.length === 1 && !loading && (
          <div className="px-4 py-3 border-t border-cyber-border/30 bg-[#030712]/30 grid grid-cols-2 md:grid-cols-4 gap-2">
            {suggestions.map((sug, idx) => {
              const Icon = sug.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSend(sug.query)}
                  className="flex items-center space-x-2 text-left rounded-xl border border-cyber-border bg-[#030712]/50 p-2.5 hover:border-cyber-blue/40 hover:bg-[#0c182c] transition-all group"
                >
                  <div className="p-1 rounded bg-cyber-blue/5 border border-cyber-blue/10 text-slate-400 group-hover:text-cyber-blue">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-300 group-hover:text-white line-clamp-1">{sug.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Chat Input Panel */}
        <div className="p-4 border-t border-cyber-border/40 bg-[#030712]/60">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex space-x-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask CyberGuard AI a question or paste suspicious content..."
              className="flex-1 rounded-lg border border-cyber-border bg-[#030712]/50 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyber-blue focus:outline-none focus:ring-1 focus:ring-cyber-blue"
            />
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="rounded-lg bg-cyber-blue px-5 py-2.5 text-xs font-bold text-black shadow-neon-blue transition-all hover:scale-102 disabled:opacity-30 disabled:shadow-none flex items-center justify-center"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Chatbot;
