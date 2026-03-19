import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { FiUpload, FiImage, FiX, FiZap, FiCheck } from 'react-icons/fi';
import axios from 'axios';
import useStore from '../store/useStore';
import './AdvancedUpload.css';

function AdvancedUpload() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();
  const addResult = useStore((state) => state.addResult);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      toast.success('Image loaded successfully!');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    multiple: false,
    maxSize: 10485760
  });

  const handleUploadAndPredict = async () => {
    if (!selectedFile) {
      toast.error('Please select an image first');
      return;
    }

    const loadingToast = toast.loading('Processing your image...');

    try {
      setUploading(true);
      setProgress(20);

      // Upload image
      const formData = new FormData();
      formData.append('image', selectedFile);

      const uploadResponse = await axios.post('/api/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 40) / progressEvent.total);
          setProgress(20 + percentCompleted);
        }
      });

      const { filename } = uploadResponse.data.file;
      setProgress(60);

      // Predict
      setUploading(false);
      setPredicting(true);

      const predictResponse = await axios.post('/api/model/predict', {
        filename: filename
      });

      setProgress(100);

      const result = {
        resultId: predictResponse.data.resultId,
        timestamp: new Date().toISOString(),
        ...predictResponse.data.prediction
      };

      addResult(result);
      toast.success('Segmentation complete!', { id: loadingToast });

      // Navigate to results
      setTimeout(() => {
        navigate(`/results/${predictResponse.data.resultId}`);
      }, 500);

    } catch (err) {
      toast.error(err.response?.data?.error || 'An error occurred', { id: loadingToast });
      setUploading(false);
      setPredicting(false);
      setProgress(0);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreview(null);
    setProgress(0);
    toast('Image cleared', { icon: '🗑️' });
  };

  const isProcessing = uploading || predicting;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="advanced-upload-container"
    >
      <div className="upload-card">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="upload-header"
        >
          <h2>
            <FiImage className="header-icon" />
            Upload Desert Image
          </h2>
          <p>Get instant pixel-wise segmentation using our U-Net model</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!preview ? (
            <motion.div
              key="dropzone"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <div
                {...getRootProps()}
                className={`advanced-dropzone ${isDragActive ? 'active' : ''}`}
              >
                <input {...getInputProps()} />
                
                <motion.div
                  animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
                  className="dropzone-content"
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <FiUpload className="upload-icon" />
                  </motion.div>
                  
                  <h3>
                    {isDragActive
                      ? 'Drop your image here'
                      : 'Drag & drop or click to upload'}
                  </h3>
                  <p className="dropzone-hint">
                    Supports PNG, JPG, JPEG • Max 10MB
                  </p>
                  
                  <div className="format-badges">
                    <span className="badge">PNG</span>
                    <span className="badge">JPG</span>
                    <span className="badge">JPEG</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="preview-section"
            >
              <div className="preview-container">
                <img src={preview} alt="Preview" className="preview-image" />
                
                {!isProcessing && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="clear-button"
                    onClick={handleClear}
                  >
                    <FiX />
                  </motion.button>
                )}
                
                {isProcessing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="processing-overlay"
                  >
                    <div className="processing-content">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        className="spinner-icon"
                      >
                        <FiZap />
                      </motion.div>
                      <p>{uploading ? 'Uploading...' : 'Analyzing...'}</p>
                      <div className="progress-bar">
                        <motion.div
                          className="progress-fill"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <span className="progress-text">{progress}%</span>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="file-details">
                <div className="detail-item">
                  <span className="detail-label">Filename:</span>
                  <span className="detail-value">{selectedFile.name}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Size:</span>
                  <span className="detail-value">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Type:</span>
                  <span className="detail-value">{selectedFile.type}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="action-buttons"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary btn-large"
            onClick={handleUploadAndPredict}
            disabled={!selectedFile || isProcessing}
          >
            {isProcessing ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                >
                  <FiZap />
                </motion.div>
                Processing...
              </>
            ) : (
              <>
                <FiCheck />
                Analyze Image
              </>
            )}
          </motion.button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="info-cards-grid"
      >
        <InfoCard
          icon={<FiImage />}
          title="10 Classes"
          description="Trees, Bushes, Grass, Rocks, Sky, Sand, Dirt, Gravel, Road, Background"
          delay={0.7}
        />
        <InfoCard
          icon={<FiZap />}
          title="Fast Processing"
          description="Get results in 2-5 seconds with our optimized U-Net model"
          delay={0.8}
        />
        <InfoCard
          icon={<FiCheck />}
          title="High Accuracy"
          description="Trained on synthetic desert data for precise segmentation"
          delay={0.9}
        />
      </motion.div>
    </motion.div>
  );
}

function InfoCard({ icon, title, description, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -5 }}
      className="info-card"
    >
      <div className="info-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </motion.div>
  );
}

export default AdvancedUpload;
