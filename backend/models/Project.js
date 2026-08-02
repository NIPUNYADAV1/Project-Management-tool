const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    columns: {
      type: [String],
      default: ['To Do', 'In Progress', 'In Review', 'Done']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', ProjectSchema);
