import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import QueryInterface from './components/QueryInterface';
import AuditLog from './components/AuditLog';
import './App.css';

function App() {
  const [apiKey, setApiKey] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'upload' | 'query' | 'audit'>('upload');

  return (
    <div className="App">
      <header className="app-header">
        <h1>🔒 SecureChat RAG System</h1>
        <p className="subtitle">Secure Document Upload & Query Interface</p>
      </header>

      <div className="api-key-section">
        <label htmlFor="api-key">API Key:</label>
        <input
          id="api-key"
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Enter your API key"
          className="api-key-input"
        />
      </div>

      <div className="tabs">
        <button
          className={activeTab === 'upload' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('upload')}
        >
          📤 Upload
        </button>
        <button
          className={activeTab === 'query' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('query')}
        >
          💬 Query
        </button>
        <button
          className={activeTab === 'audit' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('audit')}
        >
          📋 Audit Log
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'upload' && <FileUpload apiKey={apiKey} />}
        {activeTab === 'query' && <QueryInterface apiKey={apiKey} />}
        {activeTab === 'audit' && <AuditLog apiKey={apiKey} />}
      </div>

      <footer className="app-footer">
        <p>SecureChat RAG v1.0.0 | Built with FastAPI & React</p>
      </footer>
    </div>
  );
}

export default App;