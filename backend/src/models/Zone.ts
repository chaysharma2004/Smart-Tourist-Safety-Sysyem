import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IZone extends Document {
  name: string;
  type: 'safe' | 'unsafe';
  // GeoJSON Polygon coordinates: [ [ [lng, lat], ... ] ]
  polygon: number[][][];
  createdAt: Date;
  updatedAt: Date;
}

const ZoneSchema = new Schema<IZone>(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['safe', 'unsafe'], required: true },
    polygon: { type: [[[Number]]], required: true },
  },
  { timestamps: true }
);

const Zone: Model<IZone> =
  mongoose.models.Zone || mongoose.model<IZone>('Zone', ZoneSchema);

export default Zone;


