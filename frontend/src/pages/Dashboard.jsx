import { Link, useNavigate } from 'react-router-dom'
import '../Dashboard.css'

const modules = [
  {
    icon: '📄',
    title: 'AI Resume Analyzer',
    description: 'Analyze your resume and discover areas for improvement.',
    path: '/resume'
  },
  {
    icon: '🎤',
    title: 'AI Mock Interview',
    description: 'Practice real interviews with an AI voice interviewer.',
    path: '/interview'
  },
  {
    icon: '🤖',
    title: 'AI Career Assistant',
    description: 'Get personalized career advice and guidance.',
    path: '/career'
  },
  {
    icon: '💼',
    title: 'Job Tracker',
    description: 'Organize and track your job applications.',
    path: '/jobs'
  },
  {
    icon: '🎯',
    title: 'Skill Development',
    description: 'Identify skill gaps and improve your technical skills.',
    path: '/skills'
  },
  {
    icon: '🗺️',
    title: 'Learning Roadmap',
    description: 'Follow a personalized learning journey.',
    path: '/roadmap'
  }
]

function Dashboard() {
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const userName = user?.name || 'Student'
  const firstLetter = userName.charAt(0).toUpperCase()

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>SkillTrack <span>AI</span></h2>

        <p className="side-label">MAIN MENU</p>

        <Link to="/dashboard" className="side-link active">🏠 Dashboard</Link>
        <Link to="/resume" className="side-link">📄 Resume Analyzer</Link>
        <Link to="/interview" className="side-link">🎤 Mock Interview</Link>
        <Link to="/interview-hisrory" className="side-link">🎤 Interview-History</Link>
        <Link to="/career" className="side-link">🤖 Career Assistant</Link>
        <Link to="/jobs" className="side-link">💼 Job Tracker</Link>
        <Link to="/skills" className="side-link">🎯 My Skills</Link>
        <Link to="/roadmap" className="side-link">🗺️ Learning Roadmap</Link>

        <div className="sidebar-bottom">
          <Link to="/" className="side-link">← Back to Home</Link>
          <button className="side-link" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="welcome-label">STUDENT WORKSPACE</p>
            <h1>Welcome, {userName}! 👋</h1>
            <p>Let's build your career, one step at a time.</p>
          </div>

          <div className="profile-avatar">{firstLetter}</div>
        </header>

        <section className="dashboard-banner">
          <div>
            <span>YOUR CAREER JOURNEY STARTS HERE</span>
            <h2>Unlock Your Potential with AI</h2>
            <p>Prepare smarter. Learn faster. Get career-ready.</p>
          </div>
          <div className="banner-symbol">✦</div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span>📄</span>
            <h3>0</h3>
            <p>Resumes Analyzed</p>
          </div>

          <div className="stat-card">
            <span>🎤</span>
            <h3>0</h3>
            <p>Mock Interviews</p>
          </div>

          <div className="stat-card">
            <span>🎯</span>
            <h3>0%</h3>
            <p>Skill Progress</p>
          </div>

          <div className="stat-card">
            <span>💼</span>
            <h3>0</h3>
            <p>Jobs Tracked</p>
          </div>
        </section>

        <section className="modules-section">
          <div className="section-heading">
            <div>
              <h2>Explore Your Career Tools</h2>
              <p>Everything you need in one place.</p>
            </div>
          </div>

          <div className="modules-grid">
            {modules.map((module) => (
              <Link
                to={module.path}
                className="module-card"
                key={module.title}
              >
                <div className="module-icon">{module.icon}</div>
                <h3>{module.title}</h3>
                <p>{module.description}</p>
                <span className="module-arrow">Explore →</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default Dashboard