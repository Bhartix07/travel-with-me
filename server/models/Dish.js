import mongoose from 'mongoose';

const dishSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    stateSlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    citySlug: { type: String, lowercase: true, trim: true, default: '' },
    hindiNames: [{ type: String }],
    diet: { type: String, default: 'Veg' },
    description: { type: String, required: true },
    whereToTry: { type: String, default: '' },
    wikiTitle: { type: String, default: '' },
    imageOverride: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Dish', dishSchema);
