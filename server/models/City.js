import mongoose from 'mongoose';

const citySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    stateSlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    hindiNames: [{ type: String }],
    tagline: { type: String, default: '' },
    description: { type: String, required: true },
    bestTimeToVisit: { type: String, default: '' },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    wikiTitle: { type: String, default: '' },
    imageOverride: { type: String, default: '' },
    highlights: [{ type: String }],
    safetyTips: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('City', citySchema);
