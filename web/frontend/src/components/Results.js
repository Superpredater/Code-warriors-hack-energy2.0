import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import './Results.css';

const COLORS = {
  'trees': '#008000',
  'bushes': '#00FF00',
  'grass': '#7CFC00',
  'rocks': '#808080',
  'sky': '#87CEEB',
  'sand': '#F4A460',
  'dirt': '#8B4513',
  'gravel': '#A9A9A9',
  'road': '#404040',
  'background': '#000000'
};

function Results() {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/results/${resultId}`);
      setResult(response.data.result);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load results');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading results...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="error">{error}</div>
        <button className="btn-primary" onClick={() => navigate('/')}>
          Back to Upload
        </button>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  // Prepare chart data
  const chartData = Object.entries(result.class_distribution || {}).map(([name, data]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value: data.percentage,
    pixels: data.pixels
  }));

  return (
    <div className="results-container">
      <div className="results-header">
        <h2>Segmentation Results</h2>
        <button className="btn-secondary" onClick={() => navigate('/')}>
          New Prediction
        </button>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3>Visualization</h3>
          <img
            src={result.visualizationPath}
            alt="Segmentation visualization"
            className="result-image"
          />
          <div className="image-legend">
            <p><strong>Left:</strong> Original Image</p>
            <p><strong>Middle:</strong> Segmentation Mask</p>
            <p><strong>Right:</strong> Overlay</p>
          </div>
        </div>

        <div className="card">
          <h3>Class Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name.toLowerCase()]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value.toFixed(2)}%`} />
            </PieChart>
          </ResponsiveContainer>

          <div className="distribution-table">
            <table>
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Pixels</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(result.class_distribution || {}).map(([name, data]) => (
                  <tr key={name}>
                    <td>
                      <span
                        className="class-indicator"
                        style={{ background: COLORS[name] }}
                      ></span>
                      {name.charAt(0).toUpperCase() + name.slice(1)}
                    </td>
                    <td>{data.pixels.toLocaleString()}</td>
                    <td>{data.percentage.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Image Information</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Image Size:</span>
            <span className="info-value">
              {result.image?.size?.[0]} × {result.image?.size?.[1]} pixels
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Classes Found:</span>
            <span className="info-value">{result.prediction?.classes_found}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Result ID:</span>
            <span className="info-value">{resultId}</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Download Results</h3>
        <div className="download-buttons">
          <a
            href={result.visualizationPath}
            download
            className="btn-primary"
            style={{ textDecoration: 'none', display: 'inline-block' }}
          >
            Download Visualization
          </a>
          <a
            href={result.maskPath}
            download
            className="btn-secondary"
            style={{ textDecoration: 'none', display: 'inline-block' }}
          >
            Download Mask
          </a>
        </div>
      </div>
    </div>
  );
}

export default Results;
