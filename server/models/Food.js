const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    avgCalories: { type: Number, required: true, min: 0 },
    avgPrice: { type: Number, required: true, min: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

foodSchema.index({ name: 1 }, { unique: true });

module.exports = mongoose.model('Food', foodSchema);

