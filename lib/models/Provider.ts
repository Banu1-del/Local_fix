import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProviderDocument extends Document {
  userId: mongoose.Types.ObjectId;
  businessName: string;
  bio?: string;
  categoriesServed: string[];
  serviceAreas: string[];
  verified: boolean;
  rating: number;
  reviewCount: number;
  responseTime?: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProviderSchema = new Schema<IProviderDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    businessName: { type: String, required: true, trim: true },
    bio: { type: String, trim: true },
    categoriesServed: { type: [String], default: [] },
    serviceAreas: { type: [String], default: ['Austin'] },
    verified: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    responseTime: { type: String, default: '~30 mins' },
    avatarUrl: { type: String },
  },
  {
    timestamps: true,
  }
);

const Provider: Model<IProviderDocument> =
  mongoose.models.Provider || mongoose.model<IProviderDocument>('Provider', ProviderSchema);

export default Provider;
