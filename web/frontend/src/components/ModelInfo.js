import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './ModelInfo.css';

function ModelInfo() {
  const [modelInfo, setModelInfo] = useState(null);
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchModelInfo();
    fetchTrainingHistory();
  }, []);

  const fetchModelInfo = async () => {
    try {
      const response = await axios.get('/api/model/info');
      setModelInfo(response.data.model);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load model info');
    }
  };

  const fetchTrainingHistory = async () => {
    try {
      const response = await axios.get('/api/model/history');
      setHistory(response.data.history);
      setLoading(false);
    } catch (err) {
      // History might not exist, that's okay
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading model information...</p>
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

  // Prepare chart data
  const chartData = history?.epochs?.map((epoch, index) => ({
    epoch,
    trainLoss: history.train_loss[index],
    valLoss: history.val_loss[index],
    trainIoU: history.train_iou[index],
    valIoU: history.val_iou[index]
  })) || [];

  return (
    <div className="model-info-container">
      <h2>Model Information</h2>

      <div className="grid grid-2">
        <div className="card">
          <h3>Model Details</h3>
          {modelInfo ? (
            <div className="info-list">
              <div className="info-row">
                <span className="info-label">Status:</span>
                <span className="info-value status-active">Active</span>
              </div>
              <div className="info-row">
                <span className="info-label">Architecture:</span>
                <span className="info-value">U-Net</span>
              </div>
              <div className="info-row">
                <span className="info-label">Model Size:</span>
                <span className="info-value">
                  {(modelInfo.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Last Modified:</span>
                <span className="info-value">
                  {new Date(modelInfo.modified).toLocaleString()}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Number of Classes:</span>
                <span className="info-value">{modelInfo.classes.length}</span>
              </div>
            </div>
          ) : (
            <p>Model information not available</p>
          )}
        </div>

        <div className="card">
          <h3>Semantic Classes</h3>
          {modelInfo && (
            <div className="classes-list">
              {modelInfo.classes.map((cls) => (
                <div key={cls.id} className="class-row">
                  <span
                    className="class-color-box"
                    style={{ background: cls.color }}
                  ></span>
                  <span className="class-name">{cls.name}</span>
                  <span className="class-id">ID: {cls.id}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {history && (
        <>
          <div className="card">
            <h3>Training Loss</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="epoch" label={{ value: 'Epoch', position: 'insideBottom', offset: -5 }} />
                <YAxis label={{ value: 'Loss', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="trainLoss" stroke="#667eea" name="Train Loss" />
                <Line type="monotone" dataKey="valLoss" stroke="#f093fb" name="Val Loss" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3>IoU Score</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="epoch" label={{ value: 'Epoch', position: 'insideBottom', offset: -5 }} />
                <YAxis label={{ value: 'IoU', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="trainIoU" stroke="#4ade80" name="Train IoU" />
                <Line type="monotone" dataKey="valIoU" stroke="#fb923c" name="Val IoU" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3>Training Summary</h3>
            <div className="summary-grid">
              <div className="summary-item">
                <span className="summary-label">Total Epochs:</span>
                <span className="summary-value">{history.epochs?.length || 0}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Final Train Loss:</span>
                <span className="summary-value">
                  {history.train_loss?.[history.train_loss.length - 1]?.toFixed(4) || 'N/A'}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Final Val Loss:</span>
                <span className="summary-value">
                  {history.val_loss?.[history.val_loss.length - 1]?.toFixed(4) || 'N/A'}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Best Val IoU:</span>
                <span className="summary-value">
                  {Math.max(...(history.val_iou || [0])).toFixed(4)}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {!history && (
        <div className="card">
          <p className="no-history">Training history not available. Train the model first.</p>
        </div>
      )}
    </div>
  );
}

export default ModelInfo;
