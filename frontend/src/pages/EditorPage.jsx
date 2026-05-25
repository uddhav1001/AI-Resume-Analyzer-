import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import { Edit3, RotateCcw, Loader2, ArrowLeft, Bot, Save } from 'lucide-react';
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
    setContent(rawResumeText);
  }, [resumeData, rawResumeText, navigate]);

  const handleReanalyze = async () => {
    if (!content.trim()) { toast.error('Resume cannot be empty'); return; }
    
    setIsAnalyzing(true);
    const toastId = toast.loading('Re-analyzing updated resume...');
    
    try {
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
    <div style={{ background: 'var(--bg-secondary)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)', padding: '20px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button 
            onClick={() => navigate('/analysis')} 
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500, fontFamily: 'var(--font-body)' }}
          >
            <ArrowLeft size={16} /> Back to Analysis
          </button>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-secondary btn-sm" onClick={handleReset} disabled={content === rawResumeText}>
              <RotateCcw size={15} /> Revert
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleReanalyze} disabled={isAnalyzing || content === rawResumeText}>
              {isAnalyzing ? <><Loader2 size={15} className="animate-spin" /> Analyzing...</> : <><Bot size={15} /> Re-Analyze with AI</>}
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: '32px', paddingBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--sky-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Edit3 size={20} color="var(--sky)" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '2px' }}>Inline Resume Editor</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Edit the extracted text below and re-run the AI analysis.</p>
          </div>
        </div>

        <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '12px 20px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, fontFamily: 'var(--font-body)' }}>resume.txt</span>
            <span style={{ 
              fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em',
              color: content !== rawResumeText ? 'var(--warning)' : 'var(--emerald)' 
            }}>
              {content !== rawResumeText ? 'Unsaved changes' : 'Saved'}
            </span>
          </div>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            spellCheck="false"
            style={{
              flex: 1, width: '100%', background: 'var(--bg-primary)', border: 'none', color: 'var(--text-primary)',
              padding: '24px', fontSize: '0.95rem', fontFamily: 'monospace', lineHeight: 1.7, resize: 'none', outline: 'none'
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default EditorPage;
