import React, { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const PDFExportButton = ({ targetId = 'analysis-report', fileName = 'NexusMatch-Resume-Report' }) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    const toastId = toast.loading('Generating PDF...');
    try {
      // Dynamically import html2pdf to avoid SSR issues
      const html2pdf = (await import('html2pdf.js')).default;
      const element = document.getElementById(targetId);
      if (!element) { toast.error('Report element not found', { id: toastId }); return; }

      const opt = {
        margin: [10, 10, 10, 10],
        filename: `${fileName}-${new Date().toLocaleDateString('en-US').replace(/\//g, '-')}.pdf`,
        image: { type: 'jpeg', quality: 0.95 },
        html2canvas: {
          scale: 2,
          backgroundColor: '#0a0a1a',
          useCORS: true,
          logging: false,
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };

      await html2pdf().set(opt).from(element).save();
      toast.success('PDF downloaded!', { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error('PDF export failed. Try again.', { id: toastId });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      className="btn btn-outline"
      onClick={handleExport}
      disabled={isExporting}
      id="pdf-export-btn"
      style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '10px 20px', fontSize: '0.9rem',
        borderColor: 'var(--success)', color: 'var(--success)',
      }}
    >
      {isExporting
        ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Exporting...</>
        : <><Download size={16} /> Export PDF</>
      }
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </button>
  );
};

export default PDFExportButton;
