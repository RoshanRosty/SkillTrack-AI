import React, { useState } from 'react';
import '../Resume.css';

function Resume() {
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = (event) => {
    const selectedFile = event.target.files[0];

    setAnalysis('');
    setError('');

    if (selectedFile && selectedFile.type !== 'application/pdf') {
      alert('Please upload a PDF file.');
      event.target.value = '';
      return;
    }

    if (selectedFile && selectedFile.size > 5 * 1024 * 1024) {
      alert('PDF must be smaller than 5 MB.');
      event.target.value = '';
      return;
    }

    setFile(selectedFile || null);
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setLoading(true);
    setError('');
    setAnalysis('');

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('Please login again.');
      }

      const formData = new FormData();
      formData.append('resume', file);

      const response = await fetch(
        'http://localhost:5000/api/resume/analyze',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Resume analysis failed.');
      }

      setAnalysis(data.analysis);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resume-page">
      <aside className="resume-sidebar">
        <h2>SkillTrack <span>AI</span></h2>
        <p>MENU</p>
        <a href="/dashboard">⌂ Dashboard</a>
        <a href="/career">✦ Career Assistant</a>
        <a href="/resume" className="active">▣ Resume Analyzer</a>
        <a href="/interview">◉ Mock Interview</a>
        <a href="/interview-history">▤ Interview History</a>
        <a href="/jobs">▤ Job Tracker</a>
        <a href="/roadmap">⌘ Learning Roadmap</a>
      </aside>

      <main className="resume-main">
        <header className="resume-header">
          <div>
            <h1>AI Resume Analyzer</h1>
            <p>Make your resume ready for your dream job.</p>
          </div>
          <span>✦ Powered by AI</span>
        </header>

        <section className="resume-welcome">
          <h2>Get Your Resume Professionally Reviewed</h2>
          <p>
            Upload your resume and discover how to improve your skills,
            experience and job opportunities.
          </p>
        </section>

        <section className="resume-upload">
          <div className="upload-icon">📄</div>
          <h2>Upload Your Resume</h2>
          <p>Choose your resume in PDF format</p>

          <label className="upload-button">
            Choose PDF File
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFile}
              hidden
            />
          </label>

          {file && (
            <div className="selected-file">
              <span>📎 {file.name}</span>
              <button onClick={() => setFile(null)}>Remove</button>
            </div>
          )}

          <small>Supported format: PDF only (maximum 5 MB)</small>
        </section>

        <section className="resume-analysis">
          <h2>What Will We Analyze?</h2>

          <div className="analysis-grid">
            <div className="analysis-card">
              <span>🎯</span>
              <h3>Resume Score</h3>
              <p>Get an overall resume score.</p>
            </div>

            <div className="analysis-card">
              <span>💻</span>
              <h3>Skills Analysis</h3>
              <p>Identify your technical skills.</p>
            </div>

            <div className="analysis-card">
              <span>📊</span>
              <h3>Experience Review</h3>
              <p>Review your education and experience.</p>
            </div>

            <div className="analysis-card">
              <span>💡</span>
              <h3>Improvement Tips</h3>
              <p>Discover ways to improve your resume.</p>
            </div>
          </div>
        </section>

        <button
          className="analyze-button"
          disabled={!file || loading}
          onClick={handleAnalyze}
        >
          {loading ? 'Analyzing Resume...' : 'Analyze My Resume →'}
        </button>

        {error && (
          <p className="resume-note" style={{ color: '#ff6b6b' }}>
            {error}
          </p>
        )}

        {analysis && (
          <section className="resume-analysis-result">
            <h2>✦ Your AI Resume Analysis</h2>
            <div className="analysis-result-content">
              {analysis}
            </div>
          </section>
        )}

        <p className="resume-note">
          Your resume text is sent to the configured AI provider for analysis.
        </p>
      </main>
    </div>
  );
}

export default Resume;