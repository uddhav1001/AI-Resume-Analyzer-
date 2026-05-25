import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader2, User, Bot } from 'lucide-react';
import { useResume } from '../context/ResumeContext';
import { chatWithResume } from '../services/api';
import toast from 'react-hot-toast';

const ChatAssistant = () => {
  const { rawResumeText, chatMessages, addChatMessage } = useResume();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  if (!rawResumeText) return null;

  const handleSend = async () => {
    if (!input.trim() || !rawResumeText) return;
    const userMsg = input.trim();
    setInput('');
    addChatMessage('user', userMsg);
    setIsLoading(true);
    try {
      const res = await chatWithResume(rawResumeText, userMsg, chatMessages);
      addChatMessage('assistant', res.data.reply);
    } catch {
      toast.error('Chat failed. Try again.');
      addChatMessage('assistant', 'Sorry, I encountered an error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const quickPrompts = [
    'How can I improve my summary?',
    'What skills am I missing?',
    'Tips to boost my ATS score?',
  ];

  return (
    <div style={styles.panel}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={styles.botIcon}>
            <Bot size={17} color="white" />
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', margin: 0 }}>Resume AI</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={styles.onlineDot} />
              <span style={{ fontSize: '0.72rem', color: 'var(--emerald)', fontWeight: 600 }}>Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={styles.messages}>
        {chatMessages.length === 0 && (
          <div style={{ textAlign: 'center', paddingTop: '16px' }}>
            <div style={styles.emptyIcon}>
              <Bot size={24} color="var(--indigo)" />
            </div>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px', fontSize: '0.9rem' }}>
              Ask me about your resume
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setInput(p)}
                  style={styles.quickPrompt}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatMessages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex',
            flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
            gap: '8px',
            alignItems: 'flex-end',
          }}>
            <div style={{
              width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
              background: msg.role === 'user' ? 'var(--indigo-soft)' : 'var(--violet-soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {msg.role === 'user'
                ? <User size={12} color="var(--indigo)" />
                : <Bot size={12} color="var(--violet)" />}
            </div>
            <div style={{
              maxWidth: '85%',
              padding: '8px 12px',
              borderRadius: 12,
              fontSize: '0.82rem',
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap',
              background: msg.role === 'user' ? 'var(--indigo)' : 'var(--bg-secondary)',
              color: msg.role === 'user' ? 'white' : 'var(--text-secondary)',
              border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
              borderBottomRightRadius: msg.role === 'user' ? 4 : 12,
              borderBottomLeftRadius: msg.role === 'assistant' ? 4 : 12,
            }}>
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--violet-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={12} color="var(--violet)" />
            </div>
            <div style={{ padding: '10px 14px', background: 'var(--bg-secondary)', borderRadius: 12, borderBottomLeftRadius: 4, border: '1px solid var(--border)', display: 'flex', gap: '4px', alignItems: 'center' }}>
              {[0, 1, 2].map(i => (
                <span key={i} style={{
                  width: 5, height: 5, borderRadius: '50%',
                  background: 'var(--indigo)',
                  display: 'inline-block',
                  animation: `chatDot 1.2s ease-in-out ${i * 0.2}s infinite`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={styles.inputArea}>
        <div style={styles.inputRow}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your resume..."
            disabled={isLoading}
            style={styles.input}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            style={{
              ...styles.sendBtn,
              background: input.trim() && !isLoading ? 'var(--indigo)' : 'var(--bg-tertiary)',
              cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
            }}
          >
            <Send size={14} color={input.trim() && !isLoading ? 'white' : 'var(--text-muted)'} style={{ marginLeft: 2 }} />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes chatDot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

const styles = {
  panel: {
    display: 'flex', flexDirection: 'column',
    height: '100%', width: '100%',
    fontFamily: 'var(--font-body)',
    background: 'var(--bg-primary)',
  },
  header: {
    padding: '12px 16px',
    background: 'var(--bg-primary)',
    borderBottom: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    flexShrink: 0,
  },
  botIcon: {
    width: 30, height: 30, borderRadius: 8,
    background: 'linear-gradient(135deg, var(--indigo), var(--violet))',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  onlineDot: {
    width: 6, height: 6, borderRadius: '50%', background: 'var(--emerald)', display: 'inline-block',
  },
  messages: {
    flex: 1, overflowY: 'auto', padding: '16px',
    display: 'flex', flexDirection: 'column', gap: '14px',
    background: 'var(--bg-primary)',
  },
  emptyIcon: {
    width: 48, height: 48, borderRadius: 12,
    background: 'var(--indigo-soft)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 12px auto',
  },
  quickPrompt: {
    width: '100%', padding: '8px 12px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-secondary)',
    fontSize: '0.8rem',
    fontWeight: 500,
    cursor: 'pointer',
    textAlign: 'left',
    fontFamily: 'var(--font-body)',
    transition: 'all 0.15s',
  },
  inputArea: {
    padding: '12px',
    borderTop: '1px solid var(--border)',
    background: 'var(--bg-primary)',
    flexShrink: 0,
  },
  inputRow: {
    display: 'flex', gap: '8px',
    background: 'var(--bg-secondary)',
    borderRadius: 100,
    padding: '4px 4px 4px 12px',
    border: '1.5px solid var(--border)',
  },
  input: {
    flex: 1, background: 'transparent', border: 'none',
    color: 'var(--text-primary)', fontSize: '0.85rem',
    outline: 'none', fontFamily: 'var(--font-body)',
    width: '100%',
  },
  sendBtn: {
    width: 30, height: 30, borderRadius: '50%', border: 'none',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.2s', flexShrink: 0,
  },
};

export default ChatAssistant;
