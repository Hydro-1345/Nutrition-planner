const mongoose = require('mongoose');

const logSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    foodName: { type: String, required: true, trim: true },
    portion: { type: mongoose.Schema.Types.Mixed, default: null },
    calories: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

logSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Log', logSchema);

