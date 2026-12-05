import React, { useEffect, useState } from 'react';
import '../Roadmap.css';

const API_URL = 'http://localhost:5000/api/roadmap';

function Roadmap() {
  const [career, setCareer] = useState('Python Developer');
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');

  // Load roadmap from MongoDB
  useEffect(() => {
    const fetchRoadmap = async () => {
      if (!token) {
        setMessage('Please login to view your roadmap.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load roadmap');
        }

        setCareer(data.career);
        setTopics(data.topics);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRoadmap();
  }, [token]);

  // Update career goal
  const handleCareerChange = async (newCareer) => {
    try {
      const response = await fetch(`${API_URL}/career`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ career: newCareer })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update career');
      }

      setCareer(data.roadmap.career);
      setTopics(data.roadmap.topics);
      setMessage('Career goal saved successfully!');
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Update topic completion
  const toggleTopic = async (topic) => {
    try {
      const response = await fetch(
        `${API_URL}/topic/${topic._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ done: !topic.done })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update progress');
      }

      setTopics(data.roadmap.topics);
      setMessage('Learning progress saved!');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const completed = topics.filter(topic => topic.done).length;
  const progress = topics.length
    ? Math.round((completed / topics.length) * 100)
    : 0;

  if (loading) {
    return <div className="roadmap-page">Loading your learning roadmap...</div>;
  }

  return (
    <div className="roadmap-page">
      <aside className="roadmap-sidebar">
        <h2>SkillTrack <span>AI</span></h2>
        <p>MENU</p>
        <a href="/dashboard">⌂ Dashboard</a>
        <a href="/career">✦ Career Assistant</a>
        <a href="/resume">▣ Resume Analyzer</a>
        <a href="/interview">◉ Mock Interview</a>
        <a href="/interview-history">▤ Interview History</a>
        <a href="/jobs">▤ Job Tracker</a>
        <a href="/roadmap" className="active">⌘ Learning Roadmap</a>
        <a href="/skills">✧ Skill Tracker</a>
      </aside>

      <main className="roadmap-main">
        <header className="roadmap-header">
          <div>
            <h1>My Learning Roadmap</h1>
            <p>Build skills step by step and achieve your career goals.</p>
          </div>
          <span>✦ AI Learning</span>
        </header>

        <section className="roadmap-welcome">
          <h2>Your Journey Starts Here!</h2>
          <p>Follow your learning milestones and track your progress.</p>
        </section>

        <section className="roadmap-career">
          <label>Choose Your Career Goal</label>
          <select
            value={career}
            onChange={(e) => handleCareerChange(e.target.value)}
          >
            <option>Python Developer</option>
            <option>Data Analyst</option>
            <option>Data Scientist</option>
            <option>Full Stack Developer</option>
            <option>Frontend Developer</option>
            <option>Backend Developer</option>
          </select>
        </section>

        {message && (
          <p role="status">{message}</p>
        )}

        <section className="roadmap-progress">
          <div className="progress-heading">
            <div>
              <h2>Learning Progress</h2>
              <p>{completed} of {topics.length} milestones completed</p>
            </div>
            <strong>{progress}%</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </section>

        <section className="roadmap-topics">
          <h2>{career} Learning Path</h2>

          {topics.map((topic, index) => (
            <div className="roadmap-topic" key={topic._id}>
              <div className="topic-number">
                {topic.done ? '✓' : index + 1}
              </div>

              <div className="topic-content">
                <h3>{topic.title}</h3>
                <p>{topic.description}</p>
              </div>

              <button
                className={topic.done ? 'completed-btn' : 'complete-btn'}
                onClick={() => toggleTopic(topic)}
              >
                {topic.done ? 'Completed ✓' : 'Mark Complete'}
              </button>
            </div>
          ))}
        </section>

        {progress === 100 && topics.length > 0 && (
          <div className="roadmap-success">
            🎉 Congratulations! You completed this learning roadmap!
          </div>
        )}
      </main>
    </div>
  );
}

export default Roadmap;