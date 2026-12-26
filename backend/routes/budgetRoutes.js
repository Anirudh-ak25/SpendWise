const express = require('express');
const { getBudgetByMonth, upsertBudget } = require('../controllers/budgetController');
const { validateMonthParam, validateBudget } = require('../middleware/validate');

const router = express.Router();

router
  .route('/:month')
  .get(validateMonthParam, getBudgetByMonth)
  .put(validateMonthParam, validateBudget, upsertBudget);

module.exports = router;
