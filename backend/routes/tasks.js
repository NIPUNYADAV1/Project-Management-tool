const express = require('express');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

const router = express.Router();

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, project, status, priority, assignees, dueDate, labels } =
      req.body;
    const count = await Task.countDocuments({ project, status: status || 'To Do' });
    const task = await Task.create({
      title,
      description,
      project,
      status: status || 'To Do',
      priority,
      assignees,
      dueDate,
      labels,
      createdBy: req.user._id,
      order: count
    });
    const populated = await task.populate('assignees', 'name email avatarColor');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get tasks for a project
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignees', 'name email avatarColor')
      .populate('createdBy', 'name email')
      .sort({ order: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single task (with comments)
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignees', 'name email avatarColor')
      .populate('createdBy', 'name email');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const comments = await Comment.find({ task: task._id })
      .populate('author', 'name email avatarColor')
      .sort({ createdAt: 1 });
    res.json({ task, comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update task (edit fields, move between columns, reorder)
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    }).populate('assignees', 'name email avatarColor');
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bulk reorder (used by kanban drag-and-drop)
router.put('/reorder/bulk', auth, async (req, res) => {
  try {
    const { updates } = req.body; // [{ id, status, order }]
    await Promise.all(
      updates.map((u) =>
        Task.findByIdAndUpdate(u.id, { status: u.status, order: u.order })
      )
    );
    res.json({ message: 'Reordered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    await Comment.deleteMany({ task: req.params.id });
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
