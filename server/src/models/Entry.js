import mongoose from 'mongoose';

export const METRICS = ['water', 'weight', 'steps'];

const entrySchema = new mongoose.Schema(
  {
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    metric: { type: String, required: true, enum: METRICS },
    value: { type: Number, required: true, min: 0 },
    unit: { type: String, default: '' },
  },
  { timestamps: { createdAt: false, updatedAt: true } },
);

// One document per (date, metric): posting again updates it instead of duplicating.
entrySchema.index({ date: 1, metric: 1 }, { unique: true });

export const Entry = mongoose.models.Entry || mongoose.model('Entry', entrySchema);
