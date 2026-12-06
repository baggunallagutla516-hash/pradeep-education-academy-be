import mongoose from 'mongoose';

const contentSeenSchema = new mongoose.Schema(
  {
    audience: {
      type: String,
      enum: ['student', 'educator'],
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    contentType: {
      type: String,
      enum: ['worksheet', 'unitTest', 'cet', 'assessment', 'dpp', 'quiz', 'slipTest'],
      required: true,
    },
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    seenAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

contentSeenSchema.index(
  { audience: 1, userId: 1, contentType: 1, contentId: 1 },
  { unique: true }
);

export const ContentSeen = mongoose.model('ContentSeen', contentSeenSchema);
