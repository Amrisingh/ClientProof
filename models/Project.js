import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  clientName: {
    type: String,
    required: true,
    trim: true
  },
  projectName: {
    type: String,
    required: true,
    trim: true
  },
  clientEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  status: {
    type: String,
    enum: ['active', 'completed'],
    default: 'active'
  },
  clientLink: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: String,
    required: true
  }
}, {
  timestamps: true // This automatically adds createdAt and updatedAt
});

// Create index for faster queries
ProjectSchema.index({ userId: 1, status: 1 });
ProjectSchema.index({ clientLink: 1 });

export default mongoose.models.Project || mongoose.model('Project', ProjectSchema);