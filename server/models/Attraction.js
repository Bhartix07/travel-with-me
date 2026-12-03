import mongoose from 'mongoose';

const attractionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    citySlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    stateSlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    category: { type: String, default: 'heritage' },
    hindiNames: [{ type: String }],
    description: { type: String, required: true },
    entryFeeText: { type: String, default: 'Indicative: confirm at official counter' },
    openingHoursText: { type: String, default: 'Indicative: daytime hours' },
    bestTime: { type: String, default: 'Morning' },
    durationHours: { type: Number, default: 1.5 },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    wikiTitle: { type: String, default: '' },
    imageOverride: { type: String, default: '' },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('Attraction', attractionSchema);
