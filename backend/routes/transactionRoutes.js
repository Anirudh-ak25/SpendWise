const express = require('express');
const {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
} = require('../controllers/transactionController');
const { validateObjectId, validateTransaction } = require('../middleware/validate');

const router = express.Router();

// Must come before /:id so Express does not treat "summary" as an ID
router.get('/summary', getSummary);

router.route('/').get(getTransactions).post(validateTransaction, createTransaction);

router
  .route('/:id')
  .get(validateObjectId, getTransactionById)
  .put(validateObjectId, validateTransaction, updateTransaction)
  .delete(validateObjectId, deleteTransaction);

module.exports = router;
