import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function TaskModal({ taskId, projectMembers, onClose, onUpdated, onDeleted }) {
  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  const load = () => {
    api.get(`/tasks/${taskId}`).then((res) => {
      setTask(res.data.task);
      setComments(res.data.comments);
    });
  };

  useEffect(load, [taskId]);

  const save = async (fields) => {
    const res = await api.put(`/tasks/${taskId}`, fields);
    setTask(res.data);
    onUpdated && onUpdated(res.data);
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const res = await api.post('/comments', { task: taskId, text: commentText });
    setComments([...comments, res.data]);
    setCommentText('');
  };

  const toggleAssignee = (userId) => {
    const current = task.assignees.map((a) => a._id);
    const next = current.includes(userId)
      ? current.filter((id) => id !== userId)
      : [...current, userId];
    save({ assignees: next }).then(load);
  };

  const remove = async () => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    onDeleted && onDeleted(taskId);
    onClose();
  };

  if (!task) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <input
            className="task-title-input"
            defaultValue={task.title}
            onBlur={(e) => save({ title: e.target.value })}
          />
          <button className="btn-icon" onClick={onClose}>
            ✕
          </button>
        </div>

        <textarea
          className="task-desc-input"
          placeholder="Add a description..."
          defaultValue={task.description}
          onBlur={(e) => save({ description: e.target.value })}
        />

        <div className="task-fields">
          <div className="field">
            <label>Status</label>
            <select value={task.status} onChange={(e) => save({ status: e.target.value })}>
              {['To Do', 'In Progress', 'In Review', 'Done'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Priority</label>
            <select value={task.priority} onChange={(e) => save({ priority: e.target.value })}>
              {['Low', 'Medium', 'High', 'Urgent'].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Due date</label>
            <input
              type="date"
              defaultValue={task.dueDate ? task.dueDate.substring(0, 10) : ''}
              onChange={(e) => save({ dueDate: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label>Assignees</label>
          <div className="assignee-list">
            {projectMembers.map((m) => (
              <button
                key={m._id}
                className={`chip ${task.assignees.some((a) => a._id === m._id) ? 'chip-active' : ''}`}
                onClick={() => toggleAssignee(m._id)}
                type="button"
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        <div className="comments-section">
          <h4>Comments ({comments.length})</h4>
          <div className="comment-list">
            {comments.map((c) => (
              <div className="comment" key={c._id}>
                <span
                  className="avatar avatar-sm"
                  style={{ background: c.author?.avatarColor }}
                >
                  {c.author?.name?.[0]?.toUpperCase()}
                </span>
                <div>
                  <div className="comment-meta">
                    <strong>{c.author?.name}</strong>
                    <span className="muted">
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div>{c.text}</div>
                </div>
              </div>
            ))}
            {comments.length === 0 && <p className="muted">No comments yet.</p>}
          </div>
          <form className="comment-form" onSubmit={addComment}>
            <input
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button className="btn-primary" type="submit">
              Send
            </button>
          </form>
        </div>

        <button className="btn-danger" onClick={remove}>
          Delete Task
        </button>
      </div>
    </div>
  );
}
