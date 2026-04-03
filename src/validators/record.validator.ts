import { z } from 'zod';
import { RecordType } from '../models/Record';

export const createRecordSchema = z.object({
  body: z.object({
    amount: z.number().positive('Amount must be positive'),
    type: z.nativeEnum(RecordType),
    category: z.string().min(1, 'Category is required'),
    date: z.string().datetime().optional().or(z.date().optional()),
    notes: z.string().optional(),
  }),
});

export const updateRecordSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid record ID'),
  }),
  body: z.object({
    amount: z.number().positive('Amount must be positive').optional(),
    type: z.nativeEnum(RecordType).optional(),
    category: z.string().min(1).optional(),
    date: z.string().datetime().optional().or(z.date().optional()),
    notes: z.string().optional(),
  }),
});

export const recordIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid record ID'),
  }),
});
