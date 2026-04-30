import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title for this task.'],
  },
  description: {
    type: String,
  },
  category: {
    type: String,
    required: [true, 'Please specify a category.'],
  },
  priority: {
    type: String,
    required: [true, 'Please specify a priority.'],
  },
  color: {
    type: String,
  },
  startTime: {
    type: String,
    required: [true, 'Please specify a start time.'],
  },
  endTime: {
    type: String,
    required: [true, 'Please specify an end time.'],
  },
  date: {
    type: String,
    required: [true, 'Please specify a date.'],
  },
  completed: {
    type: Boolean,
    default: false,
  },
  completedDates: {
    type: [String],
    default: [],
  },
  recurring: {
    enabled: {
      type: Boolean,
      default: false,
    },
    days: {
      type: [Number],
      default: [],
    },
  },
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
    }
  },
  toObject: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
    }
  }
});

export default mongoose.models.Task || mongoose.model('Task', TaskSchema);
