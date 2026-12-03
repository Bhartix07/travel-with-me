import mongoose from 'mongoose';

const itinerarySchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    stateSlug: { type: String, required: true },
    citySlug: { type: String, required: true },
    cityName: { type: String, required: true },
    days: { type: Number, required: true, min: 1, max: 14 },
    travelers: { type: Number, default: 2, min: 1, max: 20 },
    tier: { type: String, enum: ['budget', 'mid', 'luxury'], default: 'mid' },
    budgetSummary: { type: mongoose.Schema.Types.Mixed, default: {} },
    dayPlan: { type: Array, default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Itinerary', itinerarySchema);
