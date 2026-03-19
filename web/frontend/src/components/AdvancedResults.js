import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  FiArrowLeft,
  FiDownload,
  FiShare2,
  FiMaximize2,
  FiGrid,
  FiBarChart2
} from 'react-icons/fi';
import {
  ReactCompareSlider,
  ReactCompareSliderImage
} from 'react-compare-slider';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import axios from 'axios';
import useStore from '../store/useStore';
import './AdvancedResults.css';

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

function AdvancedResults() {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid, compare, overlay
  const [chartType, setChartType] = useState('pie'); // pie, bar
  const setCurrentResult = useStore((state) => state.setCurrentResult);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/results/${resultId}`);
      setResult(response.data.result);
      setCurrentResult(response.data.result);
      setLoading(false);
    } catch (err) {
      toast.error('Failed to load results');
      setLoading(false);
    }
  };

  const handleDownload = (url, filename) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    toast.success(`Downloaded ${filename}`);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Segmentation Result',
        text: 'Check out my segmentation result!',
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="loading-spinner"
        />
        <p>Loading results...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="error-container">
        <p>Result not found</p>
        <button className="btn-primary" onClick={() => navigate('/')}>
          Back to Upload
        </button>
      </div>
    );
  }

  // Prepare chart data
  const chartData = Object.entries(result.class_distribution || {}).map(([name, data]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value: data.percentage,
    pixels: data.pixels,
    fill: COLORS[name]
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="advanced-results-container"
    >
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="results-header"
      >
        <div className="header-left">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-icon"
            onClick={() => navigate('/')}
          >
            <FiArrowLeft />
          </motion.button>
          <div>
            <h2>Segmentation Results</h2>
            <p className="result-id">ID: {resultId.slice(0, 8)}...</p>
          </div>
        </div>
        
        <div className="header-actions">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-secondary"
            onClick={handleShare}
          >
            <FiShare2 /> Share
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary"
            onClick={() => handleDownload(result.visualizationPath, 'visualization.png')}
          >
            <FiDownload /> Download
          </motion.button>
        </div>
      </motion.div>

      {/* View Mode Selector */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="view-mode-selector"
      >
        <button
          className={`mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
          onClick={() => setViewMode('grid')}
        >
          <FiGrid /> Grid View
        </button>
        <button
          className={`mode-btn ${viewMode === 'compare' ? 'active' : ''}`}
          onClick={() => setViewMode('compare')}
        >
          <FiMaximize2 /> Compare
        </button>
      </motion.div>

      {/* Visualization Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="visualization-section"
      >
        {viewMode === 'grid' && (
          <div className="grid-view">
            <div className="image-panel">
              <h3>Original Image</h3>
              <img src={result.visualizationPath} alt="Original" />
            </div>
            <div className="image-panel">
              <h3>Segmentation Mask</h3>
              <img src={result.maskPath} alt="Mask" />
            </div>
            <div className="image-panel full-width">
              <h3>Complete Visualization</h3>
              <img src={result.visualizationPath} alt="Visualization" />
            </div>
          </div>
        )}

        {viewMode === 'compare' && (
          <div className="compare-view">
            <h3>Drag to Compare</h3>
            <ReactCompareSlider
              itemOne={
                <ReactCompareSliderImage
                  src={result.visualizationPath}
                  alt="Original"
                />
              }
              itemTwo={
                <ReactCompareSliderImage
                  src={result.maskPath}
                  alt="Segmented"
                />
              }
              style={{
                borderRadius: '12px',
                overflow: 'hidden'
              }}
            />
          </div>
        )}
      </motion.div>

      {/* Statistics Grid */}
      <div className="stats-grid">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="stat-card"
        >
          <div className="stat-icon" style={{ background: '#667eea' }}>
            <FiGrid />
          </div>
          <div className="stat-content">
            <h4>Image Size</h4>
            <p className="stat-value">
              {result.image?.size?.[0]} × {result.image?.size?.[1]}
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="stat-card"
        >
          <div className="stat-icon" style={{ background: '#4ade80' }}>
            <FiBarChart2 />
          </div>
          <div className="stat-content">
            <h4>Classes Detected</h4>
            <p className="stat-value">{result.prediction?.classes_found}</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="stat-card"
        >
          <div className="stat-icon" style={{ background: '#f59e0b' }}>
            <FiMaximize2 />
          </div>
          <div className="stat-content">
            <h4>Total Pixels</h4>
            <p className="stat-value">
              {Object.values(result.class_distribution || {})
                .reduce((sum, cls) => sum + cls.pixels, 0)
                .toLocaleString()}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="chart-card"
        >
          <div className="chart-header">
            <h3>Class Distribution</h3>
            <div className="chart-type-selector">
              <button
                className={chartType === 'pie' ? 'active' : ''}
                onClick={() => setChartType('pie')}
              >
                Pie
              </button>
              <button
                className={chartType === 'bar' ? 'active' : ''}
                onClick={() => setChartType('bar')}
              >
                Bar
              </button>
            </div>
          </div>

          {chartType === 'pie' ? (
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
                  outerRadius={100}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value.toFixed(2)}%`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis label={{ value: 'Percentage (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip formatter={(value) => `${value.toFixed(2)}%`} />
                <Bar dataKey="value" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="chart-card"
        >
          <h3>Detailed Statistics</h3>
          <div className="stats-table">
            {chartData.map((item, index) => (
              <motion.div
                key={index}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.7 + index * 0.05 }}
                className="stats-row"
              >
                <div className="stats-row-left">
                  <span
                    className="color-indicator"
                    style={{ background: item.fill }}
                  />
                  <span className="class-name">{item.name}</span>
                </div>
                <div className="stats-row-right">
                  <span className="pixel-count">{item.pixels.toLocaleString()} px</span>
                  <span className="percentage">{item.value.toFixed(2)}%</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default AdvancedResults;
