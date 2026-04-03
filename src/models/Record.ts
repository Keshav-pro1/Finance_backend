import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User';

export enum RecordType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface IRecord extends Document {
  amount: number;
  type: RecordType;
  category: string;
  date: Date;
  notes?: string;
  createdBy: mongoose.Types.ObjectId | IUser;
}

const recordSchema = new Schema<IRecord>(
  {
    amount: { type: Number, required: true },
    type: {
      type: String,
      enum: Object.values(RecordType),
      required: true,
    },
    category: { type: String, required: true },
    date: { type: Date, required: true, default: Date.now },
    notes: { type: String },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

export const Record = mongoose.model<IRecord>('Record', recordSchema);
