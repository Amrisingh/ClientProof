import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed'],
    default: 'in-progress'
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  userId: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Create indexes for better performance
TaskSchema.index({ projectId: 1, status: 1 });
TaskSchema.index({ userId: 1 });

export default mongoose.models.Task || mongoose.model('Task', TaskSchema);