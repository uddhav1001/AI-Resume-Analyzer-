const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');

/**
 * Parse a resume file (PDF or DOCX) and return plain text
 */
const parseResume = async (filePath, mimetype) => {
  try {
    let text = '';

    if (mimetype === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const parser = new PDFParse({ data: dataBuffer });
      try {
        const result = await parser.getText();
        text = result.text;
      } finally {
        await parser.destroy();
      }
    } else if (mimetype === 'text/plain') {
      // Plain text files from the inline editor
      text = fs.readFileSync(filePath, 'utf8');
    } else {
      // Word documents (.doc, .docx)
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value;
    }

    // Clean up the text
    text = text
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (!text || text.length < 50) {
      throw new Error('Could not extract readable text from the document. Please ensure your resume contains text (not just images).');
    }

    return text;
  } catch (error) {
    throw new Error(`Failed to parse resume: ${error.message}`);
  } finally {
    // Clean up uploaded file after parsing
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (e) {
      console.warn('Could not delete temp file:', e.message);
    }
  }
};

module.exports = { parseResume };
