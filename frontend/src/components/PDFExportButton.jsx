import React, { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const PDFExportButton = ({ targetId = 'analysis-report', fileName = 'NexusMatch-Resume-Report' }) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    const toastId = toast.loading('Generating PDF...');
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const element = document.getElementById(targetId);
      if (!element) { toast.error('Report element not found', { id: toastId }); return; }

      const opt = {
        margin: [10, 10, 10, 10],
        filename: `${fileName}-${new Date().toLocaleDateString('en-US').replace(/\//g, '-')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          backgroundColor: '#ffffff',
          useCORS: true,
          logging: false,
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };

      await html2pdf().set(opt).from(element).save();
      toast.success('PDF downloaded successfully!', { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error('PDF export failed. Try again.', { id: toastId });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      className="btn btn-secondary btn-sm"
      onClick={handleExport}
      disabled={isExporting}
      id="pdf-export-btn"
      style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        color: 'var(--emerald)', borderColor: '#a7f3d0',
        background: 'var(--emerald-soft)'
      }}
    >
      {isExporting
        ? <><Loader2 size={15} className="animate-spin" /> Exporting...</>
        : <><Download size={15} /> Export PDF</>
      }
    </button>
  );
};

export default PDFExportButton;
