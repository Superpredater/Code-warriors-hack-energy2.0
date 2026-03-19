import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './History.css';

function History() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/results');
      setResults(response.data.results || []);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load history');
      setLoading(false);
    }
  };

  const handleDelete = async (resultId) => {
    if (!window.confirm('Are you sure you want to delete this result?')) {
      return;
    }

    try {
      await axios.delete(`/api/results/${resultId}`);
      setResults(results.filter(r => r.resultId !== resultId));
    } catch (err) {
      alert('Failed to delete result');
    }
  };

  const handleView = (resultId) => {
    navigate(`/results/${resultId}`);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="error">{error}</div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="card empty-state">
        <svg
          className="empty-icon"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <h3>No Results Yet</h3>
        <p>Upload an image to get started with segmentation</p>
        <button className="btn-primary" onClick={() => navigate('/')}>
          Upload Image
        </button>
      </div>
    );
  }

  return (
    <div className="history-container">
      <div className="history-header">
        <h2>Prediction History</h2>
        <p>{results.length} result{results.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="history-grid">
        {results.map((result) => (
          <div key={result.resultId} className="history-card">
            <div className="history-card-image">
              <img
                src={result.visualizationPath}
                alt="Result preview"
                onClick={() => handleView(result.resultId)}
              />
            </div>
            <div className="history-card-content">
              <div className="history-card-info">
                <p className="history-date">
                  {new Date(result.timestamp).toLocaleString()}
                </p>
                <p className="history-classes">
                  {result.prediction?.classes_found} classes detected
                </p>
              </div>
              <div className="history-card-actions">
                <button
                  className="btn-primary btn-sm"
                  onClick={() => handleView(result.resultId)}
                >
                  View
                </button>
                <button
                  className="btn-danger btn-sm"
                  onClick={() => handleDelete(result.resultId)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default History;
