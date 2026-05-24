import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadAndAnalyzeResume } from '../services/api';
import { useResume } from '../context/ResumeContext';

const UploadPage = () => {
  const navigate = useNavigate();
  const { setResumeData, isLoading, setIsLoading, setRawResumeText, addToHistory } = useResume();
  const [file, setFile] = useState(null);

  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject, isDragAccept } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024 // 5MB
  });

  const handleAnalyze = async () => {
    if (!file) {
      toast.error('Please upload a file first');
      return;
    }

    setIsLoading(true);
    const toastId = toast.loading('Analyzing your resume with AI...');

    try {
      const result = await uploadAndAnalyzeResume(file);
      setResumeData(result.data);
      if (result.data.fullText) {
        setRawResumeText(result.data.fullText);
      }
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

  return (
    <div className="container" style={styles.container}>
      <div style={styles.header}>
        <h1 style={{ marginBottom: '16px' }}>Upload Your Resume</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          We support PDF and DOCX files up to 5MB. Your data is secure and never shared.
        </p>
      </div>

      <div className="glass-panel" style={styles.uploadCard}>
        <div 
          {...getRootProps()} 
          style={{
            ...styles.dropzone,
            borderColor: isDragAccept ? 'var(--success)' : isDragReject ? 'var(--danger)' : isDragActive ? 'var(--accent-purple)' : 'var(--glass-border)',
            background: isDragActive ? 'rgba(124, 58, 237, 0.05)' : 'transparent'
          }}
        >
          <input {...getInputProps()} />
          
          {file ? (
            <div style={styles.fileInfo}>
              <FileText size={48} color="var(--accent-cyan)" />
              <div style={{ marginTop: '16px' }}>
                <h3 style={{ marginBottom: '8px' }}>{file.name}</h3>
                <p style={{ color: 'var(--text-muted)' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <button 
                className="btn btn-outline" 
                style={{ marginTop: '24px', fontSize: '0.9rem', padding: '8px 16px' }}
                onClick={(e) => { e.stopPropagation(); setFile(null); }}
              >
                Remove File
              </button>
            </div>
          ) : (
            <div style={styles.uploadPrompt}>
              <UploadCloud size={64} color="var(--accent-purple)" style={{ animation: 'float 3s ease-in-out infinite' }} />
              <h3 style={{ marginTop: '24px', marginBottom: '8px' }}>
                {isDragActive ? 'Drop your resume here...' : 'Drag & drop your resume'}
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                or click to browse from your computer
              </p>
              <div style={styles.supportedFormats}>
                Supported: PDF, DOCX
              </div>
            </div>
          )}
        </div>

        <div style={styles.actionArea}>
          <button 
            className="btn btn-primary" 
            style={{ width: '100%', maxWidth: '400px', height: '56px' }}
            onClick={handleAnalyze}
            disabled={!file || isLoading}
          >
            {isLoading ? (
              <><Loader2 size={24} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} /> Processing NLP Analysis...</>
            ) : (
              'Start AI Analysis'
            )}
          </button>
        </div>
      </div>
      
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    paddingTop: '40px',
    paddingBottom: '80px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
  },
  uploadCard: {
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '40px',
  },
  dropzone: {
    border: '2px dashed var(--glass-border)',
    borderRadius: '16px',
    padding: '60px 20px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minHeight: '300px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadPrompt: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  fileInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  supportedFormats: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    padding: '4px 12px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '12px',
  },
  actionArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '24px',
  },
  warningBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 20px',
    background: 'rgba(245, 158, 11, 0.1)',
    border: '1px solid rgba(245, 158, 11, 0.2)',
    borderRadius: '8px',
    color: 'var(--warning)',
    fontSize: '0.9rem',
  }
};

export default UploadPage;
