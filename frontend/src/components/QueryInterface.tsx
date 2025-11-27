import React, { useState } from 'react';
import axios from 'axios';

interface QueryInterfaceProps {
  apiKey: string;
}

interface QueryResponse {
  answer: string;
  sources: string[];
  confidence: number;
  timestamp: string;
}

const QueryInterface: React.FC<QueryInterfaceProps> = ({ apiKey }) => {
  const [query, setQuery] = useState('');
  const [querying, setQuerying] = useState(false);
  const [response, setResponse] = useState<QueryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{query: string, response: QueryResponse}>>([]);

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  const handleQuery = async () => {
    if (!query.trim()) {
      setError('Please enter a query');
      return;
    }

    if (!apiKey) {
      setError('Please enter your API key');
      return;
    }

    if (query.length < 3 || query.length > 500) {
      setError('Query must be between 3 and 500 characters');
      return;
    }

    setQuerying(true);
    setError(null);

    try {
      const result = await axios.post<QueryResponse>(
        `${API_BASE_URL}/query`,
        { query },
        {
          headers: {
            'X-API-Key': apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      setResponse(result.data);
      setHistory([{ query, response: result.data }, ...history]);
      setQuery('');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Query failed');
    } finally {
      setQuerying(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery();
    }
  };

  return (
    <div className="query-interface">
      <h2>Ask Questions</h2>
      
      <div className="query-input-area">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Enter your question (3-500 characters)..."
          disabled={querying}
          rows={4}
          className="query-textarea"
        />
        <div className="char-count">{query.length}/500</div>
      </div>

      <button
        onClick={handleQuery}
        disabled={querying || !apiKey || !query.trim()}
        className="query-button"
      >
        {querying ? '⏳ Searching...' : '🔍 Ask'}
      </button>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {response && (
        <div className="response-card current">
          <h3>Latest Answer</h3>
          <div className="answer">
            <p>{response.answer}</p>
          </div>
          <div className="metadata">
            <div className="sources">
              <strong>Sources:</strong> {response.sources.join(', ') || 'None'}
            </div>
            <div className="confidence">
              <strong>Confidence:</strong> 
              <div className="confidence-bar">
                <div 
                  className="confidence-fill" 
                  style={{ width: `${response.confidence * 100}%` }}
                />
              </div>
              {(response.confidence * 100).toFixed(0)}%
            </div>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="history">
          <h3>Previous Queries</h3>
          {history.map((item, index) => (
            <div key={index} className="history-item">
              <div className="history-query">
                <strong>Q:</strong> {item.query}
              </div>
              <div className="history-answer">
                <strong>A:</strong> {item.response.answer.substring(0, 200)}
                {item.response.answer.length > 200 ? '...' : ''}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QueryInterface;