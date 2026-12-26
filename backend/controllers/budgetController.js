const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const { getMonthRange } = require('./transactionController');

const roundCurrency = (value) => Math.round((Number(value) || 0) * 100) / 100;

const calculateMonthlyExpenses = async (month) => {
  const { start, end } = getMonthRange(month);
  const result = await Transaction.aggregate([
    {
      $match: {
        type: 'expense',
        date: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' },
      },
    },
  ]);

  return result.length > 0 ? roundCurrency(result[0].total) : 0;
};

const formatBudgetResponse = (month, budgetDoc, totalSpent) => {
  const hasBudget = Boolean(budgetDoc);
  const budgetAmount = hasBudget ? roundCurrency(budgetDoc.amount) : 0;
  const remaining = hasBudget ? roundCurrency(budgetAmount - totalSpent) : 0;
  const percentageUsed =
    hasBudget && budgetAmount > 0
      ? roundCurrency((totalSpent / budgetAmount) * 100)
      : 0;
  const isExceeded = hasBudget && totalSpent > budgetAmount;

  return {
    month,
    hasBudget,
    budgetAmount,
    totalSpent,
    remaining,
    percentageUsed,
    isExceeded,
  };
};

const getBudgetByMonth = async (req, res, next) => {
  try {
    const { month } = req.params;
    const [budgetDoc, totalSpent] = await Promise.all([
      Budget.findOne({ month }),
      calculateMonthlyExpenses(month),
    ]);

    return res.status(200).json({
      success: true,
      data: formatBudgetResponse(month, budgetDoc, totalSpent),
    });
  } catch (err) {
    return next(err);
  }
};

const upsertBudget = async (req, res, next) => {
  try {
    const { month } = req.params;
    const amount = req.validatedBudgetAmount;

    const [budgetDoc, totalSpent] = await Promise.all([
      Budget.findOneAndUpdate(
        { month },
        { month, amount },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
      ),
      calculateMonthlyExpenses(month),
    ]);

    return res.status(200).json({
      success: true,
      data: formatBudgetResponse(month, budgetDoc, totalSpent),
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getBudgetByMonth,
  upsertBudget,
};
