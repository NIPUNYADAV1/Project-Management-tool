import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import api from '../api/axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Analytics() {
  const { id } = useParams();
  const [stats, setStats] = useState(null);
  const [projectName, setProjectName] = useState('');

  useEffect(() => {
    api.get(`/analytics/project/${id}`).then((res) => setStats(res.data));
    api.get(`/projects/${id}`).then((res) => setProjectName(res.data.name));
  }, [id]);

  if (!stats) return <div className="center-msg">Loading analytics...</div>;

  const statusData = {
    labels: stats.byStatus.map((s) => s._id),
    datasets: [
      {
        label: 'Tasks',
        data: stats.byStatus.map((s) => s.count),
        backgroundColor: ['#6C5CE7', '#00B894', '#FDCB6E', '#0984E3']
      }
    ]
  };

  const priorityData = {
    labels: stats.byPriority.map((p) => p._id),
    datasets: [
      {
        data: stats.byPriority.map((p) => p.count),
        backgroundColor: ['#4CAF50', '#FF9800', '#F44336', '#9C27B0']
      }
    ]
  };

  const assigneeData = {
    labels: stats.byAssignee.map((a) => a.name),
    datasets: [
      {
        label: 'Tasks assigned',
        data: stats.byAssignee.map((a) => a.count),
        backgroundColor: '#6C5CE7'
      }
    ]
  };

  return (
    <div className="analytics-page">
      <div className="board-header">
        <div>
          <h1>Analytics — {projectName}</h1>
          <p className="muted">Project performance overview</p>
        </div>
        <Link className="btn-secondary" to={`/projects/${id}`}>
          ← Back to board
        </Link>
      </div>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.completionRate}%</div>
          <div className="stat-label">Completion Rate</div>
        </div>
        <div className="stat-card stat-danger">
          <div className="stat-value">{stats.overdue}</div>
          <div className="stat-label">Overdue</div>
        </div>
      </div>

      <div className="chart-grid">
        <div className="chart-card">
          <h4>Tasks by Status</h4>
          <Bar data={statusData} options={{ plugins: { legend: { display: false } } }} />
        </div>
        <div className="chart-card">
          <h4>Tasks by Priority</h4>
          <Doughnut data={priorityData} />
        </div>
        <div className="chart-card chart-wide">
          <h4>Workload by Team Member</h4>
          <Bar data={assigneeData} options={{ plugins: { legend: { display: false } } }} />
        </div>
      </div>
    </div>
  );
}
