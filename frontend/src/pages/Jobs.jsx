import React, { useState, useEffect } from 'react';
import '../Jobs.css';

const API_URL = 'http://localhost:5000/api/jobs';

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [status, setStatus] = useState('Applied');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');

  // Load jobs from MongoDB
  const fetchJobs = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load applications');
      }

      setJobs(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchJobs();
    } else {
      setLoading(false);
    }
  }, []);

  // Add new application
  const addJob = async (e) => {
    e.preventDefault();

    if (!company.trim() || !position.trim()) {
      setMessage('Please enter company and job role.');
      return;
    }

    try {
      setMessage('');

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          company: company.trim(),
          position: position.trim(),
          status
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add application');
      }

      setJobs(current => [...current, data.job]);
      setCompany('');
      setPosition('');
      setStatus('Applied');
      setMessage('Job application added successfully!');
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Update application status
  const updateStatus = async (id, newStatus) => {
    const previousJobs = [...jobs];

    setJobs(current =>
      current.map(job =>
        job._id === id ? { ...job, status: newStatus } : job
      )
    );

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status');
      }

      setJobs(current =>
        current.map(job => job._id === id ? data.job : job)
      );
    } catch (error) {
      setJobs(previousJobs);
      setMessage(error.message);
    }
  };

  // Delete application
  const deleteJob = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete application');
      }

      setJobs(current => current.filter(job => job._id !== id));
      setMessage('Job application deleted successfully!');
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (!token) {
    return <div className="jobs-page">Please login to view your applications.</div>;
  }

  return (
    <div className="jobs-page">

      <aside className="jobs-sidebar">
        <h2>SkillTrack <span>AI</span></h2>
        <p>MENU</p>
        <a href="/dashboard">⌂ Dashboard</a>
        <a href="/career">✦ Career Assistant</a>
        <a href="/resume">▣ Resume Analyzer</a>
        <a href="/interview">◉ Mock Interview</a>
        <a href="/interview-history">▤ Interview History</a>
        <a href="/jobs" className="active">▤ Job Tracker</a>
        <a href="/roadmap">⌘ Learning Roadmap</a>
      </aside>

      <main className="jobs-main">

        <header className="jobs-header">
          <div>
            <h1>Job Application Tracker</h1>
            <p>Organize your job search and track your progress.</p>
          </div>
          <span>✦ Career Growth</span>
        </header>

        <section className="jobs-stats">
          <div>
            <h3>{jobs.length}</h3>
            <p>Total Applications</p>
          </div>
          <div>
            <h3>{jobs.filter(j => j.status === 'Applied').length}</h3>
            <p>Applied</p>
          </div>
          <div>
            <h3>{jobs.filter(j => j.status === 'Interview').length}</h3>
            <p>Interviews</p>
          </div>
          <div>
            <h3>{jobs.filter(j => j.status === 'Selected').length}</h3>
            <p>Selected</p>
          </div>
        </section>

        <section className="add-job-section">
          <h2>Add New Application</h2>

          <form onSubmit={addJob}>
            <label>Company Name</label>
            <input
              value={company}
              onChange={e => setCompany(e.target.value)}
              placeholder="e.g. Infosys"
              required
            />

            <label>Job Role</label>
            <input
              value={position}
              onChange={e => setPosition(e.target.value)}
              placeholder="e.g. Software Developer"
              required
            />

            <label>Application Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option>Applied</option>
              <option>Interview</option>
              <option>Selected</option>
              <option>Rejected</option>
            </select>

            <button type="submit">+ Add Application</button>
          </form>
        </section>

        {message && <p role="status">{message}</p>}

        <section className="job-list-section">
          <h2>Your Applications</h2>

          {loading ? (
            <p>Loading applications...</p>
          ) : jobs.length === 0 ? (
            <div className="empty-jobs">
              <span>📂</span>
              <h3>No applications yet</h3>
              <p>Add your first job application above.</p>
            </div>
          ) : (
            <div className="job-list">
              {jobs.map(job => (
                <div className="job-card" key={job._id}>
                  <div>
                    <h3>{job.position}</h3>
                    <p>{job.company}</p>

                    <select
                      className={`job-status ${job.status.toLowerCase()}`}
                      value={job.status}
                      onChange={e => updateStatus(job._id, e.target.value)}
                    >
                      <option>Applied</option>
                      <option>Interview</option>
                      <option>Selected</option>
                      <option>Rejected</option>
                    </select>
                  </div>

                  <button onClick={() => deleteJob(job._id)}>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default Jobs;