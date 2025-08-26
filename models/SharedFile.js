import mongoose from 'mongoose';

const SharedFileSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  userId: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['file', 'link'],
    required: true
  },
  url: {
    type: String,
    required: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  originalName: {
    type: String,
    trim: true
  },
  fileType: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

SharedFileSchema.index({ projectId: 1, createdAt: -1 });

export default mongoose.models.SharedFile || mongoose.model('SharedFile', SharedFileSchema); 