import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = () => {
    api.get('/projects').then((res) => setProjects(res.data));
  };

  useEffect(load, []);

  const createProject = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.post('/projects', { name, description });
    setName('');
    setDescription('');
    setShowForm(false);
    load();
  };

  const deleteProject = async (id) => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    await api.delete(`/projects/${id}`);
    load();
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Your Projects</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          + New Project
        </button>
      </div>

      {showForm && (
        <form className="inline-form" onSubmit={createProject}>
          <input
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button className="btn-primary" type="submit">
            Create
          </button>
        </form>
      )}

      <div className="project-grid">
        {projects.map((p) => (
          <div className="project-card" key={p._id}>
            <div className="project-card-header">
              <h3>{p.name}</h3>
              <button className="btn-icon" onClick={() => deleteProject(p._id)}>
                🗑
              </button>
            </div>
            <p className="muted">{p.description || 'No description'}</p>
            <div className="project-card-footer">
              <span className="pill">{p.members?.length || 1} member(s)</span>
              <div className="link-group">
                <Link to={`/projects/${p._id}`}>Open Board →</Link>
                <Link to={`/projects/${p._id}/analytics`}>Analytics →</Link>
              </div>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="muted">No projects yet. Create your first project above.</p>
        )}
      </div>
    </div>
  );
}
