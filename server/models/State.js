import mongoose from 'mongoose';

const stateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    hindiNames: [{ type: String }],
    tagline: { type: String, default: '' },
    region: { type: String, default: '' },
    capital: { type: String, default: '' },
    bestTimeToVisit: { type: String, default: '' },
    languages: [{ type: String }],
    description: { type: String, required: true },
    highlights: [{ type: String }],
    wikiTitle: { type: String, default: '' },
    imageOverride: { type: String, default: '' },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    budgetBandsPerPersonPerDayINR: {
      budget: { type: Number, default: 1800 },
      mid: { type: Number, default: 4200 },
      luxury: { type: Number, default: 9500 },
    },
    budgetShareSplit: {
      stay: { type: Number, default: 0.45 },
      food: { type: Number, default: 0.25 },
      transport: { type: Number, default: 0.2 },
      activities: { type: Number, default: 0.1 },
    },
    budgetNote: {
      type: String,
      default: 'Indicative per-person/day estimate only; confirm locally.',
    },
  },
  { timestamps: true }
);

export default mongoose.model('State', stateSchema);
