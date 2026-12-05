import React, { useState, useEffect } from 'react';
import '../Interview.css';

function InterviewHistory() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        'http://localhost:5000/api/interviews',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load history.');
      }

      setInterviews(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="interview-page">

      <aside className="interview-sidebar">
        <h2>SkillTrack <span>AI</span></h2>

        <p>MENU</p>

        <a href="/dashboard">⌂ Dashboard</a>
        <a href="/career">✦ Career Assistant</a>
        <a href="/resume">▣ Resume Analyzer</a>
        <a href="/interview">◉ Mock Interview</a>
        <a href="/interview-history" className="active">
          ▤ Interview History
        </a>
        <a href="/jobs">▤ Job Tracker</a>
        <a href="/roadmap">⌘ Learning Roadmap</a>
        <a href="/skills">⚡ Skill Tracker</a>
      </aside>

      <main className="interview-main">

        <header className="interview-header">
          <div>
            <h1>Interview History</h1>
            <p>Track and review your previous AI interviews.</p>
          </div>

          <span>✦ Powered by AI</span>
        </header>

        <section className="interview-welcome">
          <h2>Your Interview Sessions</h2>
          <p>
            Review your interview questions, answers and AI feedback.
          </p>
        </section>

        {loading && (
          <p>Loading interview history...</p>
        )}

        {error && (
          <p className="interview-error">{error}</p>
        )}

        {!loading && !error && interviews.length === 0 && (
          <section className="question-box">
            <h2>No Interview History Found</h2>
            <p>
              Start an AI mock interview to save your first session.
            </p>

            <a href="/interview">
              Start Interview →
            </a>
          </section>
        )}

        {!loading && interviews.length > 0 && (
          <div className="history-list">

            {interviews.map((interview) => (
              <section
                className="question-box"
                key={interview._id}
              >
                <h2>{interview.role}</h2>

                <p>
                  Difficulty: {interview.difficulty}
                </p>

                <p>
                  Status: <strong>{interview.status}</strong>
                </p>

                <p>
                  Total Questions: {interview.questions.length}
                </p>

                <p>
                  Date: {new Date(interview.createdAt).toLocaleString()}
                </p>

                <div className="history-questions">

                  {interview.questions.map((item, index) => (
                    <div key={index}>

                      <h4>Question {index + 1}</h4>
                      <p>{item.question}</p>

                      <h4>Your Answer</h4>
                      <p>{item.answer || 'Not answered yet'}</p>

                      {item.feedback && (
                        <>
                          <h4>AI Feedback</h4>
                          <p>{item.feedback}</p>
                        </>
                      )}

                    </div>
                  ))}

                </div>

              </section>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default InterviewHistory;