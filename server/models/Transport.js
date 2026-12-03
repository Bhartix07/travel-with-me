import mongoose from 'mongoose';

const localModeSchema = new mongoose.Schema(
  {
    mode: { type: String, required: true },
    notes: { type: String, default: '' },
    fareMin: { type: Number, default: null },
    fareMax: { type: Number, default: null },
    fareVerified: { type: Boolean, default: false },
  },
  { _id: false }
);

const intercityRouteSchema = new mongoose.Schema(
  {
    toCity: { type: String, required: true },
    approxDistanceKm: { type: Number, default: null },
    approxDurationText: { type: String, default: '' },
    modes: [{ type: String }],
    fareEstimate: { type: Number, default: null },
    fareVerified: { type: Boolean, default: false },
  },
  { _id: false }
);

const transportSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    citySlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    stateSlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    cityName: { type: String, required: true },
    overview: { type: String, default: '' },
    nearestAirport: { type: String, default: '' },
    nearestRailway: { type: String, default: '' },
    localModes: [localModeSchema],
    intercityRoutes: [intercityRouteSchema],
    lastVerified: { type: Date, default: null },
    sourceLinks: [{ type: String }],
    disclaimer: {
      type: String,
      default: 'Indicative estimate – confirm locally before travelling.',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Transport', transportSchema);
