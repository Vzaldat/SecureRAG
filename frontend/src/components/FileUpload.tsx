import React, { useState } from 'react';
import axios from 'axios';

interface FileUploadProps {
  apiKey: string;
}

interface UploadResponse {
  message: string;
  filename: string;
  chunks_created: number;
  timestamp: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ apiKey }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [response, setResponse] = useState<UploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        setError('Only PDF files are allowed');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError(null);
      setResponse(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    if (!apiKey) {
      setError('Please enter your API key');
      return;
    }

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const result = await axios.post<UploadResponse>(
        `${API_BASE_URL}/upload`,
        formData,
        {
          headers: {
            'X-API-Key': apiKey,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setResponse(result.data);
      setFile(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="file-upload">
      <h2>Upload PDF Document</h2>
      
      <div className="upload-area">
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          disabled={uploading}
          id="file-input"
        />
        <label htmlFor="file-input" className="file-label">
          {file ? `Selected: ${file.name}` : 'Choose PDF file'}
        </label>
      </div>

      <button
        onClick={handleUpload}
        disabled={!file || uploading || !apiKey}
        className="upload-button"
      >
        {uploading ? '⏳ Uploading...' : '📤 Upload'}
      </button>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {response && (
        <div className="success-message">
          <h3>✅ Upload Successful!</h3>
          <p><strong>Filename:</strong> {response.filename}</p>
          <p><strong>Chunks Created:</strong> {response.chunks_created}</p>
          <p><strong>Message:</strong> {response.message}</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;