import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { Record } from '../models/Record';

// @desc    Get all records
// @route   GET /api/records
// @access  Private (Analyst, Admin)
export const getRecords = asyncHandler(async (req: Request, res: Response) => {
  const { startDate, endDate, type, category } = req.query;

  let query: any = {};

  if (type) query.type = type;
  if (category) query.category = category;
  
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate as string);
    if (endDate) query.date.$lte = new Date(endDate as string);
  }

  const records = await Record.find(query).sort({ date: -1 }).populate('createdBy', 'name email');

  res.json({ success: true, count: records.length, data: records });
});

// @desc    Get single record
// @route   GET /api/records/:id
// @access  Private (Analyst, Admin)
export const getRecordById = asyncHandler(async (req: Request, res: Response) => {
  const record = await Record.findById(req.params.id).populate('createdBy', 'name email');

  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }

  res.json({ success: true, data: record });
});

// @desc    Create a record
// @route   POST /api/records
// @access  Private (Admin)
export const createRecord = asyncHandler(async (req: Request, res: Response) => {
  req.body.createdBy = req.user?.id;
  const record = await Record.create(req.body);
  res.status(201).json({ success: true, data: record });
});

// @desc    Update a record
// @route   PUT /api/records/:id
// @access  Private (Admin)
export const updateRecord = asyncHandler(async (req: Request, res: Response) => {
  let record = await Record.findById(req.params.id);

  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }

  record = await Record.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
  });

  res.json({ success: true, data: record });
});

// @desc    Delete a record
// @route   DELETE /api/records/:id
// @access  Private (Admin)
export const deleteRecord = asyncHandler(async (req: Request, res: Response) => {
  const record = await Record.findById(req.params.id);

  if (!record) {
    res.status(404);
    throw new Error('Record not found');
  }

  await record.deleteOne();

  res.json({ success: true, data: {} });
});
