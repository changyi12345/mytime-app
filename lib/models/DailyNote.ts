import mongoose from 'mongoose';

const DailyNoteSchema = new mongoose.Schema({
  date: {
    type: String, // YYYY-MM-DD
    required: true,
    unique: true,
  },
  content: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

export default mongoose.models.DailyNote || mongoose.model('DailyNote', DailyNoteSchema);
