import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IIncident extends Document {
  userId: Types.ObjectId;
  type: string;
  description: string;
  location: { lat: number; lng: number };
  status: 'open' | 'reviewed' | 'closed';
  createdAt: Date;
  updatedAt: Date;
}

const IncidentSchema = new Schema<IIncident>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, required: true },
    description: { type: String, required: true },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    status: {
      type: String,
      enum: ['open', 'reviewed', 'closed'],
      default: 'open',
    },
  },
  { timestamps: true }
);

const Incident: Model<IIncident> =
  mongoose.models.Incident ||
  mongoose.model<IIncident>('Incident', IncidentSchema);

export default Incident;


