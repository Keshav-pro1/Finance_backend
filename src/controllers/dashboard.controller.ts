import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { Record, RecordType } from '../models/Record';

// @desc    Get dashboard summary
// @route   GET /api/dashboard/summary
// @access  Private (Viewer, Analyst, Admin)
export const getDashboardSummary = asyncHandler(async (req: Request, res: Response) => {
  // Aggregate Income and Expense
  const totals = await Record.aggregate([
    {
      $group: {
        _id: '$type',
        totalAmount: { $sum: '$amount' },
      },
    },
  ]);

  let totalIncome = 0;
  let totalExpenses = 0;

  totals.forEach((t) => {
    if (t._id === RecordType.INCOME) totalIncome = t.totalAmount;
    if (t._id === RecordType.EXPENSE) totalExpenses = t.totalAmount;
  });

  const netBalance = totalIncome - totalExpenses;

  // Aggregate by Category
  const categoryTotals = await Record.aggregate([
    {
      $group: {
        _id: '$category',
        totalAmount: { $sum: '$amount' },
        type: { $first: '$type' },
      },
    },
    { $sort: { totalAmount: -1 } },
  ]);

  // Recent Activity
  const recentActivity = await Record.find()
    .sort({ date: -1 })
    .limit(5)
    .populate('createdBy', 'name');

  // Monthly trends (Group by Year-Month and Type)
  const monthlyTrends = await Record.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        totalAmount: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.json({
    success: true,
    data: {
      totalIncome,
      totalExpenses,
      netBalance,
      categoryTotals,
      recentActivity,
      monthlyTrends,
    },
  });
});
