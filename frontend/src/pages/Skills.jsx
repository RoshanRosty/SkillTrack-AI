import React, { useState, useEffect } from 'react';
import '../Skills.css';

const API_URL = 'http://localhost:5000/api/skills';

function Skills() {
  const [skills, setSkills] = useState([]);
  const [skillName, setSkillName] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');

  // Load skills from MongoDB
  const fetchSkills = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load skills');
      }

      setSkills(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  // Add a new skill
  const addSkill = async () => {
    if (!skillName.trim()) {
      setMessage('Please enter a skill name');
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
          name: skillName.trim(),
          level,
          progress: 0
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add skill');
      }

      setSkills([...skills, data.skill]);
      setSkillName('');
      setLevel('Beginner');
      setMessage('Skill added successfully!');
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Update skill progress or level
  const updateSkill = async (id, updates) => {
    const previousSkills = [...skills];

    setSkills(current =>
      current.map(skill =>
        skill._id === id
          ? { ...skill, ...updates }
          : skill
      )
    );

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update skill');
      }

      setSkills(current =>
        current.map(skill =>
          skill._id === id ? data.skill : skill
        )
      );
    } catch (error) {
      setSkills(previousSkills);
      setMessage(error.message);
    }
  };

  // Delete a skill
  const deleteSkill = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete skill');
      }

      setSkills(current =>
        current.filter(skill => skill._id !== id)
      );

      setMessage('Skill deleted successfully!');
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (!token) {
    return <div className="skills-page">Please login to view your skills.</div>;
  }

  return (
    <div className="skills-page">
      <header className="skills-header">
        <h1>Skill Development Tracker</h1>
        <p>Build your skills and track your learning journey.</p>
      </header>

      <div className="skills-form">
        <h2>Add a New Skill</h2>

        <input
          type="text"
          placeholder="Enter skill name"
          value={skillName}
          onChange={(e) => setSkillName(e.target.value)}
        />

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
        >
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>

        <button onClick={addSkill}>Add Skill</button>
      </div>

      {message && <p role="status">{message}</p>}

      <div className="skills-list">
        <h2>My Skills ({skills.length})</h2>

        {loading ? (
          <p>Loading your skills...</p>
        ) : skills.length === 0 ? (
          <p>No skills added yet. Start by adding your first skill!</p>
        ) : (
          skills.map(skill => (
            <div className="skill-card" key={skill._id}>
              <div className="skill-info">
                <div>
                  <h3>{skill.name}</h3>

                  <select
                    value={skill.level}
                    onChange={(e) =>
                      updateSkill(skill._id, {
                        level: e.target.value
                      })
                    }
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>

                <button onClick={() => deleteSkill(skill._id)}>
                  Delete
                </button>
              </div>

              <div className="progress-details">
                <span>Learning Progress</span>
                <strong>{skill.progress}%</strong>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                value={skill.progress}
                onChange={(e) =>
                  updateSkill(skill._id, {
                    progress: Number(e.target.value)
                  })
                }
              />

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${skill.progress}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Skills;