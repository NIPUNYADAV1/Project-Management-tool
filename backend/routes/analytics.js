const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();

// Overview stats for a project: counts by status, priority, assignee, overdue
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const projectId = new mongoose.Types.ObjectId(req.params.projectId);

    const byStatus = await Task.aggregate([
      { $match: { project: projectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const byPriority = await Task.aggregate([
      { $match: { project: projectId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const byAssignee = await Task.aggregate([
      { $match: { project: projectId } },
      { $unwind: { path: '$assignees', preserveNullAndEmptyArrays: true } },
      { $group: { _id: '$assignees', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          count: 1,
          name: { $ifNull: ['$user.name', 'Unassigned'] }
        }
      }
    ]);

    const total = await Task.countDocuments({ project: projectId });
    const completed = await Task.countDocuments({ project: projectId, status: 'Done' });
    const overdue = await Task.countDocuments({
      project: projectId,
      status: { $ne: 'Done' },
      dueDate: { $lt: new Date() }
    });

    res.json({
      total,
      completed,
      overdue,
      completionRate: total ? Math.round((completed / total) * 100) : 0,
      byStatus,
      byPriority,
      byAssignee
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
