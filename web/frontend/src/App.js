import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiUpload, FiClock, FiInfo, FiMenu, FiX } from 'react-icons/fi';
import './App.css';
import AdvancedUpload from './components/AdvancedUpload';
import AdvancedResults from './components/AdvancedResults';
import History from './components/History';
import ModelInfo from './components/ModelInfo';
import useStore from './store/useStore';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const theme = useStore((state) => state.theme);

  return (
    <Router>
      <div className={`App theme-${theme}`}>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#4ade80',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />

        <motion.header
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', stiffness: 100 }}
          className="App-header"
        >
          <div className="container header-content">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="logo-section"
            >
              <div className="logo-icon">🏜️</div>
              <div>
                <h1>Desert Segmentation</h1>
                <p>AI-Powered Semantic Analysis</p>
              </div>
            </motion.div>

            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </motion.header>

        <nav className={`App-nav ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="container">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="nav-links"
            >
              <Link 
                to="/" 
                className={`nav-link ${activeTab === 'upload' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('upload');
                  setMobileMenuOpen(false);
                }}
              >
                <FiUpload />
                <span>Upload</span>
              </Link>
              <Link 
                to="/history" 
                className={`nav-link ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('history');
                  setMobileMenuOpen(false);
                }}
              >
                <FiClock />
                <span>History</span>
              </Link>
              <Link 
                to="/model" 
                className={`nav-link ${activeTab === 'model' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('model');
                  setMobileMenuOpen(false);
                }}
              >
                <FiInfo />
                <span>Model Info</span>
              </Link>
            </motion.div>
          </div>
        </nav>

        <main className="App-main">
          <Routes>
            <Route path="/" element={<AdvancedUpload />} />
            <Route path="/results/:resultId" element={<AdvancedResults />} />
            <Route path="/history" element={<History />} />
            <Route path="/model" element={<ModelInfo />} />
          </Routes>
        </main>

        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="App-footer"
        >
          <div className="container">
            <p>Powered by U-Net Deep Learning | Duality AI Hackathon Challenge</p>
            <p className="footer-links">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
              <span>•</span>
              <a href="https://falcon.duality.ai" target="_blank" rel="noopener noreferrer">Duality AI</a>
            </p>
          </div>
        </motion.footer>
      </div>
    </Router>
  );
}

export default App;
