import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IServiceDocument extends Document {
  providerId: mongoose.Types.ObjectId;
  category: string;
  title: string;
  description: string;
  price: number;
  priceUnit?: string;
  duration?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IServiceDocument>(
  {
    providerId: { type: Schema.Types.ObjectId, ref: 'Provider', required: true, index: true },
    category: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    priceUnit: { type: String, default: 'flat rate' },
    duration: { type: String, default: '1-2 hours' },
    active: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

const Service: Model<IServiceDocument> =
  mongoose.models.Service || mongoose.model<IServiceDocument>('Service', ServiceSchema);

export default Service;
