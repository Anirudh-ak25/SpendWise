const mongoose = require('mongoose');

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_ONLY_REGEX = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

const parseValidDate = (value) => {
  if (typeof value !== 'string' || !value.trim()) {
    return null;
  }

  const trimmed = value.trim();
  const dateOnlyMatch = trimmed.match(DATE_ONLY_REGEX);

  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      return null;
    }

    return parsed;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const validateObjectId = (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid transaction ID format',
    });
  }
  return next();
};

const validateTransaction = (req, res, next) => {
  const { title, amount, type, category, date } = req.body || {};
  const errors = [];

  if (typeof title !== 'string' || !title.trim()) {
    errors.push('Title is required');
  } else if (title.trim().length > 100) {
    errors.push('Title cannot exceed 100 characters');
  }

  const numericAmount = Number(amount);
  if (
    amount === undefined ||
    amount === null ||
    amount === '' ||
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0
  ) {
    errors.push('Amount must be a valid number greater than 0');
  }

  if (type !== 'income' && type !== 'expense') {
    errors.push('Type must be either income or expense');
  }

  if (typeof category !== 'string' || !category.trim()) {
    errors.push('Category is required');
  } else if (category.trim().length > 50) {
    errors.push('Category cannot exceed 50 characters');
  }

  const parsedDate = parseValidDate(date);
  if (!parsedDate) {
    errors.push('A valid date is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  req.validatedTransaction = {
    title: title.trim(),
    amount: Math.round(numericAmount * 100) / 100,
    type,
    category: category.trim(),
    date: parsedDate,
  };

  return next();
};

const validateMonthParam = (req, res, next) => {
  const { month } = req.params;
  if (!MONTH_REGEX.test(month)) {
    return res.status(400).json({
      success: false,
      message: 'Month must be in YYYY-MM format (e.g. 2026-12)',
    });
  }
  return next();
};

const validateBudget = (req, res, next) => {
  const { amount } = req.body || {};
  const numericAmount = Number(amount);

  if (
    amount === undefined ||
    amount === null ||
    amount === '' ||
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'Budget amount must be a valid number greater than 0',
    });
  }

  req.validatedBudgetAmount = Math.round(numericAmount * 100) / 100;
  return next();
};

module.exports = {
  MONTH_REGEX,
  DATE_ONLY_REGEX,
  parseValidDate,
  validateObjectId,
  validateTransaction,
  validateMonthParam,
  validateBudget,
};
