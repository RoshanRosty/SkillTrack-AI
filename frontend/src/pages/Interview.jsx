import React, { useState, useEffect } from 'react';
import '../Interview.css';

function Interview() {
  const [role, setRole] = useState('Python Developer');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [interviewId, setInterviewId] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState('Not Started');

  const token = localStorage.getItem('token');

  const startInterview = async () => {
    setLoading(true);
    setError('');
    setFeedback('');
    setAnswer('');

    try {
      const response = await fetch(
        'http://localhost:5000/api/interviews/start',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ role, difficulty })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setInterviewId(data.interview._id);
      setQuestion(data.question);
      setHistory(data.interview.questions);
      setStatus('In Progress');

      speakQuestion(data.question);
    } catch (err) {
      setError(err.message || 'Unable to start interview.');
    } finally {
      setLoading(false);
    }
  };

  const speakQuestion = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = 'en-IN';
      speech.rate = 0.9;

      window.speechSynthesis.speak(speech);
    }
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('Speech recognition is not supported. Please use Google Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
      setError('');
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAnswer((previous) =>
        previous ? previous + ' ' + transcript : transcript
      );
    };

    recognition.onerror = (event) => {
      setError(`Microphone error: ${event.error}`);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  const submitAnswer = async () => {
    if (!answer.trim()) {
      setError('Please speak or type your answer first.');
      return;
    }

    setLoading(true);
    setError('');
    setFeedback('');

    try {
      const response = await fetch(
        `http://localhost:5000/api/interviews/${interviewId}/answer`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ answer })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setFeedback(data.feedback);
      setHistory(data.interview.questions);
    } catch (err) {
      setError(err.message || 'Unable to evaluate answer.');
    } finally {
      setLoading(false);
    }
  };

  const nextQuestion = async () => {
    setLoading(true);
    setError('');
    setAnswer('');
    setFeedback('');

    try {
      const response = await fetch(
        `http://localhost:5000/api/interviews/${interviewId}/next`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setQuestion(data.question);
      setHistory(data.interview.questions);

      speakQuestion(data.question);
    } catch (err) {
      setError(err.message || 'Unable to generate the next question.');
    } finally {
      setLoading(false);
    }
  };

  // End interview and save completed status
  const endInterview = async () => {
    if (!window.confirm('Are you sure you want to end this interview?')) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `http://localhost:5000/api/interviews/${interviewId}/complete`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setStatus('Completed');
      setFeedback('Interview completed successfully! Your session has been saved.');

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (err) {
      setError(err.message || 'Unable to complete interview.');
    } finally {
      setLoading(false);
    }
  };

  // Reset for a new interview
  const resetInterview = () => {
    setInterviewId(null);
    setQuestion('');
    setAnswer('');
    setFeedback('');
    setHistory([]);
    setStatus('Not Started');
    setError('');
  };

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="interview-page">

      <aside className="interview-sidebar">
        <h2>SkillTrack <span>AI</span></h2>
        <p>MENU</p>
        <a href="/dashboard">⌂ Dashboard</a>
        <a href="/career">✦ Career Assistant</a>
        <a href="/resume">▣ Resume Analyzer</a>
        <a href="/interview" className="active">◉ Mock Interview</a>
        <a href="/interview-history">▤ Interview History</a>
        <a href="/jobs">▤ Job Tracker</a>
        <a href="/roadmap">⌘ Learning Roadmap</a>
        <a href="/skills">⚡ Skill Tracker</a>
      </aside>

      <main className="interview-main">

        <header className="interview-header">
          <div>
            <h1>AI Mock Interview</h1>
            <p>Practice speaking confidently with your AI interviewer.</p>
          </div>
          <span>✦ Powered by AI</span>
        </header>

        <section className="interview-welcome">
          <h2>Prepare. Practice. Perform.</h2>
          <p>
            Experience a realistic interview with AI-generated questions
            and personalized feedback.
          </p>
        </section>

        {!interviewId && (
          <section className="interview-setup">
            <h2>Start Your Interview</h2>

            <label>Job Role</label>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Example: Python Developer"
            />

            <label>Difficulty Level</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>

            <button
              className="start-interview-button"
              onClick={startInterview}
              disabled={loading || !role.trim()}
            >
              {loading ? 'Starting...' : 'Start AI Interview →'}
            </button>
          </section>
        )}

        {interviewId && (
          <section className="interview-room">

            <div className="interviewer-avatar">🤖</div>

            <h2>AI Interviewer</h2>
            <p className="interview-status">{status}</p>

            <div className="question-box">
              <h3>Interview Question</h3>
              <p>{question}</p>

              <button
                onClick={() => speakQuestion(question)}
                className="speak-button"
                disabled={status === 'Completed'}
              >
                🔊 Read Question Again
              </button>
            </div>

            {status === 'In Progress' && (
              <div className="answer-box">
                <h3>Your Answer</h3>

                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Click the microphone and speak your answer, or type here..."
                  rows="5"
                  disabled={loading || !!feedback}
                />

                <button
                  onClick={startListening}
                  disabled={loading || listening || !!feedback}
                  className="microphone-button"
                >
                  {listening ? '🎙️ Listening...' : '🎤 Speak Your Answer'}
                </button>

                <button
                  onClick={submitAnswer}
                  disabled={loading || !answer.trim() || !!feedback}
                  className="submit-answer-button"
                >
                  {loading ? 'Evaluating...' : 'Submit Answer'}
                </button>
              </div>
            )}

            {feedback && (
              <div className="feedback-box">
                <h2>✦ AI Feedback</h2>
                <p>{feedback}</p>

                {status === 'In Progress' && (
                  <button
                    onClick={nextQuestion}
                    disabled={loading}
                    className="next-question-button"
                  >
                    {loading ? 'Generating...' : 'Next Question →'}
                  </button>
                )}
              </div>
            )}

            {status === 'In Progress' && (
              <button
                onClick={endInterview}
                disabled={loading || listening}
                className="end-interview-button"
              >
                {loading ? 'Please wait...' : 'End Interview'}
              </button>
            )}

            {status === 'Completed' && (
              <button
                onClick={resetInterview}
                className="start-interview-button"
              >
                Start New Interview →
              </button>
            )}

            {history.length > 0 && (
              <p className="question-count">
                Questions attempted: {history.filter(item => item.answer).length}
              </p>
            )}

          </section>
        )}

        {error && (
          <p className="interview-error">{error}</p>
        )}

      </main>
    </div>
  );
}

export default Interview;