import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import { Edit3, Save, RotateCcw, Loader2, ArrowLeft, Bot } from 'lucide-react';
import { uploadAndAnalyzeResume } from '../services/api';
import toast from 'react-hot-toast';

const EditorPage = () => {
  const { resumeData, rawResumeText, setResumeData, setRawResumeText, addToHistory } = useResume();
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (!resumeData || !rawResumeText) {
      navigate('/upload');
      return;
    }
    // Initialize editor with the raw text
    setContent(rawResumeText);
  }, [resumeData, rawResumeText, navigate]);

  const handleReanalyze = async () => {
    if (!content.trim()) { toast.error('Resume cannot be empty'); return; }
    
    setIsAnalyzing(true);
    const toastId = toast.loading('Re-analyzing updated resume...');
    
    try {
      // Create a text file on the fly to send to the existing upload endpoint
      const blob = new Blob([content], { type: 'text/plain' });
      const file = new File([blob], "edited-resume.txt", { type: 'text/plain' });
      
      const result = await uploadAndAnalyzeResume(file);
      
      setResumeData(result.data);
      setRawResumeText(content);
      addToHistory(result.data, 'Edited Resume');
      
      toast.success('Analysis complete!', { id: toastId });
      navigate('/analysis');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Analysis failed', { id: toastId });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    if (window.confirm('Discard all changes and revert to original?')) {
      setContent(rawResumeText);
    }
  };

  if (!resumeData) return null;

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '80px', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <button onClick={() => navigate('/analysis')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '1rem' }}>
          <ArrowLeft size={18} /> Back
        </button>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-outline" onClick={handleReset} style={{ padding: '8px 16px' }}>
            <RotateCcw size={16} /> Revert
          </button>
          <button className="btn btn-primary" onClick={handleReanalyze} disabled={isAnalyzing || content === rawResumeText}>
            {isAnalyzing ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : <><Bot size={16} /> Re-Analyze with AI</>}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <div style={{ background: 'rgba(6,182,212,0.1)', padding: '12px', borderRadius: '12px' }}>
          <Edit3 size={24} color="var(--accent-cyan)" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '4px' }}>Inline Resume Editor</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Edit the extracted text below and re-run the AI analysis.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '1px' }}>
        <div style={{ padding: '12px 20px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>resume.txt</span>
          <span style={{ fontSize: '0.85rem', color: content !== rawResumeText ? 'var(--warning)' : 'var(--text-muted)' }}>
            {content !== rawResumeText ? 'Unsaved changes' : 'Saved'}
          </span>
        </div>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          spellCheck="false"
          style={{
            flex: 1, width: '100%', background: 'var(--bg-primary)', border: 'none', color: 'var(--text-primary)',
            padding: '24px', fontSize: '1rem', fontFamily: 'monospace', lineHeight: '1.6', resize: 'none', outline: 'none'
          }}
        />
      </div>
      <style>{`.animate-spin { animation: spin 1s linear infinite; }`}</style>
    </div>
  );
};

export default EditorPage;
