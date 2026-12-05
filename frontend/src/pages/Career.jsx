import React, { useState, useEffect } from 'react';
import '../Career.css';

const API_URL = 'http://localhost:5000/api/chat';

function Career() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const welcomeMessage = {
    sender: 'ai',
    text: "Hello! I'm your SkillTrack AI Career Assistant. Ask me about career paths, skills, learning plans or interview preparation."
  };

  useEffect(() => {
    const loadChat = async () => {
      if (!token) {
        setError('Please login to use Career Assistant.');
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
          throw new Error(data.message || 'Failed to load chat');
        }

        const savedMessages = data.messages || [];

        setMessages(
          savedMessages.length
            ? savedMessages.map(item => ({
                sender: item.role === 'assistant' ? 'ai' : 'user',
                text: item.content
              }))
            : [welcomeMessage]
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadChat();
  }, [token]);

  // Send message and display AI response
  const sendMessage = async () => {
    const text = message.trim();

    if (!text || sending || !token) return;

    setSending(true);
    setError('');

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          content: text
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'AI response failed');
      }

      setMessages(previous => [
        ...previous,
        { sender: 'user', text },
        { sender: 'ai', text: data.reply }
      ]);

      setMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  // Clear conversation
  const clearChat = async () => {
    if (sending || !token) return;

    if (!window.confirm('Are you sure you want to clear your chat history?')) {
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to clear chat');
      }

      setMessages([welcomeMessage]);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="career-page">

      <aside className="career-sidebar">
        <h2>SkillTrack <span>AI</span></h2>
        <p className="career-menu-title">MENU</p>

        <a href="/dashboard">⌂ Dashboard</a>
        <a href="/career" className="active">✦ Career Assistant</a>
        <a href="/resume">▣ Resume Analyzer</a>
        <a href="/interview">◉ Mock Interview</a>
        <a href="/interview-history">▤ Interview History</a>
        <a href="/jobs">▤ Job Tracker</a>
        <a href="/roadmap">⌘ Learning Roadmap</a>
        <a href="/skills">✧ Skill Tracker</a>
      </aside>

      <main className="career-main">

        <header className="career-header">
          <div>
            <h1>AI Career Assistant</h1>
            <p>Your personal guide to career growth</p>
          </div>
          <span className="ai-status">● AI Assistant</span>
        </header>

        <section className="career-welcome">
          <div className="career-avatar">✦</div>
          <h2>Build a Career You're Proud Of</h2>
          <p>
            Get guidance, discover opportunities and develop
            the skills needed for your dream career.
          </p>
        </section>

        <section className="career-suggestions">
          <h3>What would you like help with?</h3>

          <div className="suggestion-grid">
            <button onClick={() => setMessage('How can I become a Data Analyst?')}>
              <span>📊</span>
              <strong>Career Guidance</strong>
              <small>Explore career opportunities</small>
            </button>

            <button onClick={() => setMessage('Create a learning plan for Python.')}>
              <span>📚</span>
              <strong>Learning Plan</strong>
              <small>Improve your technical skills</small>
            </button>

            <button onClick={() => setMessage('Help me prepare for a technical interview.')}>
              <span>🎯</span>
              <strong>Interview Preparation</strong>
              <small>Get ready for interviews</small>
            </button>

            <button onClick={() => setMessage('Which skills are required for software developer jobs?')}>
              <span>💻</span>
              <strong>Skill Recommendations</strong>
              <small>Find skills for your dream job</small>
            </button>
          </div>
        </section>

        <section className="career-chat">

          <div className="chat-heading">
            <h3>Chat with your AI Assistant</h3>
            <button onClick={clearChat} disabled={loading || sending}>
              Clear Chat
            </button>
          </div>

          <div className="chat-messages">
            {loading ? (
              <p>Loading your chat history...</p>
            ) : (
              messages.map((item, index) => (
                <div
                  key={index}
                  className={`chat-message ${item.sender}`}
                >
                  {item.text}
                </div>
              ))
            )}

            {sending && <p>SkillTrack AI is thinking...</p>}
          </div>

          {error && <p role="alert">{error}</p>}

          <div className="chat-input">
            <input
              type="text"
              placeholder="Ask anything about your career..."
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              disabled={loading || sending}
            />

            <button
              onClick={sendMessage}
              disabled={loading || sending || !message.trim()}
            >
              ➤
            </button>
          </div>

          <p className="chat-note">
            Powered by AI. Your conversations are saved in your account.
          </p>

        </section>

      </main>
    </div>
  );
}

export default Career;