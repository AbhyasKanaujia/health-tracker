import { Entry } from '../models/Entry.js';

export function createEntryRepository() {
  return {
    async upsert({ date, metric, value, unit }) {
      return Entry.findOneAndUpdate(
        { date, metric },
        { $set: { value, unit: unit ?? '' } },
        { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
      ).lean();
    },
    async list() {
      return Entry.find({}).sort({ date: -1, metric: 1 }).lean();
    },
  };
}
