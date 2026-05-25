import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, Loader2, X, ShieldCheck, Clock, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadAndAnalyzeResume } from '../services/api';
import { useResume } from '../context/ResumeContext';

const UploadPage = () => {
  const navigate = useNavigate();
  const { setResumeData, isLoading, setIsLoading, setRawResumeText, addToHistory } = useResume();
  const [file, setFile] = useState(null);

  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles.length > 0) setFile(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject, isDragAccept } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
  });

  const handleAnalyze = async () => {
    if (!file) { toast.error('Please upload a resume file first'); return; }
    setIsLoading(true);
    const toastId = toast.loading('Analyzing your resume with AI...');
    try {
      const result = await uploadAndAnalyzeResume(file);
      setResumeData(result.data);
      if (result.data.fullText) setRawResumeText(result.data.fullText);
      addToHistory(result.data, file.name);
      toast.success('Analysis complete!', { id: toastId });
      navigate('/analysis');
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Failed to analyze resume. Make sure backend is running.', { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const getBorderColor = () => {
    if (isDragAccept) return 'var(--emerald)';
    if (isDragReject) return 'var(--danger)';
    if (isDragActive) return 'var(--indigo)';
    return 'var(--border)';
  };

  const getDropBg = () => {
    if (isDragAccept) return 'var(--emerald-soft)';
    if (isDragReject) return 'var(--rose-soft)';
    if (isDragActive) return 'var(--indigo-soft)';
    return 'var(--bg-secondary)';
  };

  const trust = [
    { icon: <ShieldCheck size={16} />, text: 'Your data is never stored' },
    { icon: <Clock size={16} />, text: 'Analysis in under 10 seconds' },
    { icon: <Star size={16} />, text: 'Trusted by 10,000+ professionals' },
  ];

  return (
    <div style={styles.page}>
      <div className="container" style={{ maxWidth: 760, paddingTop: '48px', paddingBottom: '80px' }}>

        {/* Header */}
        <div style={styles.header}>
          <p className="section-label" style={{ marginBottom: 12 }}>Step 1 of 1</p>
          <h1 style={styles.title}>Upload Your Resume</h1>
          <p style={styles.subtitle}>
            Drag &amp; drop your resume or click to browse. We'll analyze it with AI instantly.
          </p>
        </div>

        {/* Upload Card */}
        <div className="card" style={{ padding: '32px', marginBottom: '24px' }}>

          {/* Dropzone */}
          <div
            {...getRootProps()}
            style={{
              ...styles.dropzone,
              borderColor: getBorderColor(),
              background: getDropBg(),
              boxShadow: isDragActive ? `0 0 0 4px rgba(79,70,229,0.12)` : 'none',
            }}
          >
            <input {...getInputProps()} />

            {file ? (
              <div style={styles.fileDisplay}>
                <div style={styles.fileIconWrap}>
                  <FileText size={32} color="var(--indigo)" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {file.name}
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {(file.size / 1024 / 1024).toFixed(2)} MB · {file.name.split('.').pop().toUpperCase()}
                  </p>
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--text-muted)', flexShrink: 0 }}
                  onClick={e => { e.stopPropagation(); setFile(null); }}
                  title="Remove file"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <div style={styles.dropContent}>
                <div style={styles.uploadIconRing}>
                  <UploadCloud
                    size={36}
                    color={isDragActive ? 'var(--indigo)' : 'var(--text-muted)'}
                    className="animate-float"
                  />
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '8px', color: isDragActive ? 'var(--indigo)' : 'var(--text-primary)' }}>
                  {isDragActive ? 'Release to upload your resume' : 'Drop your resume here'}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                  or <span style={{ color: 'var(--indigo)', fontWeight: 600, cursor: 'pointer' }}>click to browse</span>
                </p>
                <span className="badge badge-indigo" style={{ fontSize: '0.78rem' }}>
                  PDF · DOCX · DOC &nbsp;·&nbsp; Max 5 MB
                </span>
              </div>
            )}
          </div>

          {/* Analyze Button */}
          <div style={{ marginTop: '24px' }}>
            <button
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center', fontWeight: 700 }}
              onClick={handleAnalyze}
              disabled={!file || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Running NLP Analysis...
                </>
              ) : (
                <>
                  <UploadCloud size={20} />
                  Start AI Analysis
                </>
              )}
            </button>
          </div>
        </div>

        {/* Trust signals */}
        <div style={styles.trustRow}>
          {trust.map((t, i) => (
            <div key={i} style={styles.trustItem}>
              <span style={{ color: 'var(--emerald)' }}>{t.icon}</span>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{t.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { background: 'var(--bg-secondary)', minHeight: '100vh' },
  header: { textAlign: 'center', marginBottom: '36px' },
  title: { fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '12px' },
  subtitle: { color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: 480, margin: '0 auto', lineHeight: 1.7 },
  dropzone: {
    border: '2px dashed',
    borderRadius: 'var(--radius-xl)',
    transition: 'all 0.25s ease',
    cursor: 'pointer',
    overflow: 'hidden',
  },
  dropContent: {
    padding: '60px 32px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  uploadIconRing: {
    width: 80, height: 80, borderRadius: '50%',
    background: 'var(--bg-card)',
    border: '2px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: '20px',
    boxShadow: 'var(--shadow-md)',
  },
  fileDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px 24px',
  },
  fileIconWrap: {
    width: 56, height: 56,
    borderRadius: 14,
    background: 'var(--indigo-soft)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  trustRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px 24px',
    justifyContent: 'center',
  },
  trustItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
};

export default UploadPage;
