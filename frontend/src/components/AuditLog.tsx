import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface AuditLogProps {
  apiKey: string;
}

interface AuditEntry {
  id: number;
  timestamp: string;
  action: string;
  details: string;
  user_ip: string;
  metadata: string;
}

const AuditLog: React.FC<AuditLogProps> = ({ apiKey }) => {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(50);

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  const fetchLogs = async () => {
    if (!apiKey) {
      setError('Please enter your API key');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await axios.get(
        `${API_BASE_URL}/audit?limit=${limit}`,
        {
          headers: {
            'X-API-Key': apiKey,
          },
        }
      );

      setLogs(result.data.logs);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (apiKey) {
      fetchLogs();
    }
  }, [apiKey, limit]);

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'UPLOAD':
        return '#4CAF50';
      case 'QUERY':
        return '#2196F3';
      default:
        return '#757575';
    }
  };

  return (
    <div className="audit-log">
      <div className="audit-header">
        <h2>Audit Log</h2>
        <div className="controls">
          <label>
            Limit:
            <select value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>
          <button onClick={fetchLogs} disabled={loading || !apiKey}>
            {loading ? '⏳ Loading...' : '🔄 Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {!apiKey && (
        <div className="info-message">
          ℹ️ Please enter your API key to view audit logs
        </div>
      )}

      {logs.length === 0 && !loading && !error && apiKey && (
        <div className="info-message">
          No audit logs found
        </div>
      )}

      {logs.length > 0 && (
        <div className="logs-container">
          <table className="logs-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Timestamp</th>
                <th>Action</th>
                <th>Details</th>
                <th>IP Address</th>
                <th>Metadata</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td>{formatTimestamp(log.timestamp)}</td>
                  <td>
                    <span 
                      className="action-badge"
                      style={{ backgroundColor: getActionColor(log.action) }}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="details-cell">{log.details}</td>
                  <td>{log.user_ip}</td>
                  <td className="metadata-cell">{log.metadata}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AuditLog;