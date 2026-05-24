import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Loader2, User, Bot, Minimize2, Maximize2 } from 'lucide-react';
import { useResume } from '../context/ResumeContext';
import { chatWithResume } from '../services/api';
import toast from 'react-hot-toast';

const ChatAssistant = () => {
  const { rawResumeText, chatMessages, addChatMessage } = useResume();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isOpen, isMinimized]);

  if (!rawResumeText) return null; // Don't show chat if no resume is loaded

  const handleSend = async () => {
    if (!input.trim() || !rawResumeText) return;

    const userMsg = input.trim();
    setInput('');
    addChatMessage('user', userMsg);
    setIsLoading(true);

    try {
      const res = await chatWithResume(rawResumeText, userMsg, chatMessages);
      addChatMessage('assistant', res.data.reply);
    } catch (e) {
      toast.error('Chat failed. Try again.');
      addChatMessage('assistant', 'Sorry, I encountered an error processing your request.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => { setIsOpen(true); setIsMinimized(false); }}
        style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000,
          background: 'linear-gradient(135deg, var(--accent-purple), #5b21b6)',
          color: 'white', border: 'none', borderRadius: '50%', width: '60px', height: '60px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(124, 58, 237, 0.4)', cursor: 'pointer',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease'
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        <MessageSquare size={28} />
      </button>
    );
  }

  return (
    <div style={{
      position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000,
      width: '380px', height: isMinimized ? '60px' : '500px',
      background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)',
      borderRadius: '16px', display: 'flex', flexDirection: 'column',
      boxShadow: '0 12px 40px rgba(0,0,0,0.5)', overflow: 'hidden',
      transition: 'height 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      fontFamily: 'var(--font-body)'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--glass-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer'
      }} onClick={() => setIsMinimized(!isMinimized)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: 'var(--accent-purple)', padding: '6px', borderRadius: '8px' }}>
            <Bot size={18} color="white" />
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Resume AI</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)' }} /> Online
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} style={btnStyle}>
            {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} style={btnStyle}>
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Chat Area */}
      {!isMinimized && (
        <>
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {chatMessages.length === 0 && (
              <div style={{ textAlign: 'center', marginTop: '20px', color: 'var(--text-muted)' }}>
                <Bot size={40} style={{ opacity: 0.5, marginBottom: '12px' }} />
                <p style={{ fontSize: '0.9rem' }}>Ask me anything about your resume!<br/>e.g., "How can I improve my skills section?"</p>
              </div>
            )}
            
            {chatMessages.map((msg, i) => (
              <div key={i} style={{
                display: 'flex', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                gap: '10px', alignItems: 'flex-end'
              }}>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  background: msg.role === 'user' ? 'rgba(6,182,212,0.2)' : 'rgba(124,58,237,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  {msg.role === 'user' ? <User size={14} color="var(--accent-cyan)" /> : <Bot size={14} color="var(--accent-purple-light)" />}
                </div>
                <div style={{
                  maxWidth: '75%', padding: '10px 14px', borderRadius: '14px', fontSize: '0.9rem', lineHeight: '1.5',
                  background: msg.role === 'user' ? 'var(--accent-purple)' : 'rgba(255,255,255,0.05)',
                  color: msg.role === 'user' ? 'white' : 'var(--text-secondary)',
                  borderBottomRightRadius: msg.role === 'user' ? '4px' : '14px',
                  borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : '14px',
                  whiteSpace: 'pre-wrap'
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   <Bot size={14} color="var(--accent-purple-light)" />
                </div>
                <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '14px', borderBottomLeftRadius: '4px' }}>
                  <Loader2 size={16} className="animate-spin" color="var(--accent-purple-light)" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '16px', borderTop: '1px solid var(--glass-border)', background: 'var(--bg-tertiary)' }}>
            <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '24px', padding: '6px 6px 6px 16px', border: '1px solid var(--glass-border)' }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                disabled={isLoading}
                style={{
                  flex: 1, background: 'transparent', border: 'none', color: 'var(--text-primary)',
                  fontSize: '0.9rem', outline: 'none'
                }}
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                style={{
                  background: input.trim() && !isLoading ? 'var(--accent-purple)' : 'rgba(255,255,255,0.1)',
                  color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
                  transition: 'background 0.2s'
                }}
              >
                <Send size={14} style={{ marginLeft: '2px' }} />
              </button>
            </div>
          </div>
        </>
      )}
      <style>{`.animate-spin { animation: spin 1s linear infinite; }`}</style>
    </div>
  );
};

const btnStyle = {
  background: 'transparent', border: 'none', color: 'var(--text-muted)',
  cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center',
  borderRadius: '4px'
};

export default ChatAssistant;
