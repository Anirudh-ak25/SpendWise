const Transaction = require('../models/Transaction');
const { MONTH_REGEX, DATE_ONLY_REGEX, parseValidDate } = require('../middleware/validate');

const roundCurrency = (value) => Math.round((Number(value) || 0) * 100) / 100;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getMonthRange = (month) => {
  const [year, monthNumber] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year, monthNumber - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, monthNumber, 1, 0, 0, 0, 0));
  return { start, end };
};

const getDayEnd = (dateValue, rawInput) => {
  if (typeof rawInput === 'string' && DATE_ONLY_REGEX.test(rawInput.trim())) {
    return new Date(
      Date.UTC(
        dateValue.getUTCFullYear(),
        dateValue.getUTCMonth(),
        dateValue.getUTCDate(),
        23,
        59,
        59,
        999
      )
    );
  }
  return dateValue;
};

const getTransactions = async (req, res, next) => {
  try {
    const { type, category, date, startDate, endDate, month } = req.query;
    const filter = {};

    if (type) {
      if (type !== 'income' && type !== 'expense') {
        return res.status(400).json({
          success: false,
          message: 'Type filter must be either income or expense',
        });
      }
      filter.type = type;
    }

    if (category && typeof category === 'string' && category.trim()) {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    }

    if (date) {
      const parsedDay = parseValidDate(date);
      if (!parsedDay) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date filter format',
        });
      }
      const start = new Date(
        Date.UTC(
          parsedDay.getUTCFullYear(),
          parsedDay.getUTCMonth(),
          parsedDay.getUTCDate(),
          0,
          0,
          0,
          0
        )
      );
      filter.date = { $gte: start, $lte: getDayEnd(start, date) };
    } else if (month) {
      if (!MONTH_REGEX.test(month)) {
        return res.status(400).json({
          success: false,
          message: 'Month filter must be in YYYY-MM format',
        });
      }
      const { start, end } = getMonthRange(month);
      filter.date = { $gte: start, $lt: end };
    } else if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        const parsedStart = parseValidDate(startDate);
        if (!parsedStart) {
          return res.status(400).json({
            success: false,
            message: 'Invalid startDate filter format',
          });
        }
        filter.date.$gte = parsedStart;
      }
      if (endDate) {
        const parsedEnd = parseValidDate(endDate);
        if (!parsedEnd) {
          return res.status(400).json({
            success: false,
            message: 'Invalid endDate filter format',
          });
        }
        filter.date.$lte = getDayEnd(parsedEnd, endDate);
      }
      if (
        filter.date.$gte &&
        filter.date.$lte &&
        filter.date.$gte > filter.date.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: 'startDate cannot be after endDate',
        });
      }
    }

    const transactions = await Transaction.find(filter).sort({
      date: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (err) {
    return next(err);
  }
};

const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (err) {
    return next(err);
  }
};

const createTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.create(req.validatedTransaction);

    return res.status(201).json({
      success: true,
      data: transaction,
    });
  } catch (err) {
    return next(err);
  }
};

const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.validatedTransaction,
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (err) {
    return next(err);
  }
};

const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
      data: transaction,
    });
  } catch (err) {
    return next(err);
  }
};

const getSummary = async (req, res, next) => {
  try {
    const { month } = req.query;
    const matchStage = {};

    if (month) {
      if (!MONTH_REGEX.test(month)) {
        return res.status(400).json({
          success: false,
          message: 'Month parameter must be in YYYY-MM format',
        });
      }
      const { start, end } = getMonthRange(month);
      matchStage.date = { $gte: start, $lt: end };
    }

    const [totalsResult, categoryResult, recentTransactions] = await Promise.all([
      Transaction.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
          },
        },
      ]),
      Transaction.aggregate([
        { $match: { ...matchStage, type: 'expense' } },
        {
          $group: {
            _id: '$category',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
      Transaction.find(matchStage).sort({ date: -1, createdAt: -1 }).limit(5),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;

    for (const row of totalsResult) {
      if (row._id === 'income') totalIncome = roundCurrency(row.total);
      if (row._id === 'expense') totalExpenses = roundCurrency(row.total);
    }

    const balance = roundCurrency(totalIncome - totalExpenses);

    const categoryBreakdown = categoryResult.map((item) => {
      const total = roundCurrency(item.total);
      const percentage =
        totalExpenses > 0 ? roundCurrency((total / totalExpenses) * 100) : 0;

      return {
        category: item._id,
        total,
        count: item.count,
        percentage,
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        month: month || 'all',
        totalIncome,
        totalExpenses,
        balance,
        categoryBreakdown,
        recentTransactions,
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getMonthRange,
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
};
