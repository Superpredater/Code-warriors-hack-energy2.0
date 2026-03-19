import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import './Upload.css';

function Upload() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    multiple: false
  });

  const handleUploadAndPredict = async () => {
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }

    try {
      setUploading(true);
      setError(null);

      // Upload image
      const formData = new FormData();
      formData.append('image', selectedFile);

      const uploadResponse = await axios.post('/api/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const { filename } = uploadResponse.data.file;

      // Predict
      setUploading(false);
      setPredicting(true);

      const predictResponse = await axios.post('/api/model/predict', {
        filename: filename
      });

      const { resultId } = predictResponse.data;

      // Navigate to results
      navigate(`/results/${resultId}`);

    } catch (err) {
      setError(err.response?.data?.error || err.message || 'An error occurred');
      setUploading(false);
      setPredicting(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreview(null);
    setError(null);
  };

  return (
    <div className="upload-container">
      <div className="card">
        <h2>Upload Image for Segmentation</h2>
        
        {error && (
          <div className="error">
            {error}
          </div>
        )}

        <div
          {...getRootProps()}
          className={`dropzone ${isDragActive ? 'active' : ''} ${preview ? 'has-preview' : ''}`}
        >
          <input {...getInputProps()} />
          
          {preview ? (
            <div className="preview-container">
              <img src={preview} alt="Preview" className="preview-image" />
              <div className="preview-overlay">
                <p>Click or drag to change image</p>
              </div>
            </div>
          ) : (
            <div className="dropzone-content">
              <svg
                className="upload-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <p className="dropzone-text">
                {isDragActive
                  ? 'Drop the image here'
                  : 'Drag & drop an image here, or click to select'}
              </p>
              <p className="dropzone-hint">Supports: PNG, JPG, JPEG (Max 10MB)</p>
            </div>
          )}
        </div>

        {selectedFile && (
          <div className="file-info">
            <p><strong>Selected:</strong> {selectedFile.name}</p>
            <p><strong>Size:</strong> {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        )}

        <div className="button-group">
          <button
            className="btn-primary"
            onClick={handleUploadAndPredict}
            disabled={!selectedFile || uploading || predicting}
          >
            {uploading && 'Uploading...'}
            {predicting && 'Predicting...'}
            {!uploading && !predicting && 'Upload & Predict'}
          </button>
          
          {selectedFile && !uploading && !predicting && (
            <button className="btn-secondary" onClick={handleClear}>
              Clear
            </button>
          )}
        </div>

        {(uploading || predicting) && (
          <div className="loading">
            <div className="spinner"></div>
            <p>{uploading ? 'Uploading image...' : 'Running segmentation...'}</p>
          </div>
        )}
      </div>

      <div className="card info-card">
        <h3>About Semantic Segmentation</h3>
        <p>
          This system uses a U-Net deep learning model to classify each pixel in your
          desert environment image into one of 10 semantic classes:
        </p>
        <div className="class-grid">
          <div className="class-item">
            <span className="class-color" style={{background: '#008000'}}></span>
            <span>Trees</span>
          </div>
          <div className="class-item">
            <span className="class-color" style={{background: '#00FF00'}}></span>
            <span>Bushes</span>
          </div>
          <div className="class-item">
            <span className="class-color" style={{background: '#7CFC00'}}></span>
            <span>Grass</span>
          </div>
          <div className="class-item">
            <span className="class-color" style={{background: '#808080'}}></span>
            <span>Rocks</span>
          </div>
          <div className="class-item">
            <span className="class-color" style={{background: '#87CEEB'}}></span>
            <span>Sky</span>
          </div>
          <div className="class-item">
            <span className="class-color" style={{background: '#F4A460'}}></span>
            <span>Sand</span>
          </div>
          <div className="class-item">
            <span className="class-color" style={{background: '#8B4513'}}></span>
            <span>Dirt</span>
          </div>
          <div className="class-item">
            <span className="class-color" style={{background: '#A9A9A9'}}></span>
            <span>Gravel</span>
          </div>
          <div className="class-item">
            <span className="class-color" style={{background: '#404040'}}></span>
            <span>Road</span>
          </div>
          <div className="class-item">
            <span className="class-color" style={{background: '#000000'}}></span>
            <span>Background</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Upload;
