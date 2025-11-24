import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { authenticate } from '../middleware/auth.js';
import Group from '../models/Group.js';
import Expense from '../models/Expense.js';
import { parseReceipt, generateGroupSummary, explainSettlement, resolveDispute, processChatCommand } from '../services/aiService.js';
import { calculateSettlements } from '../utils/settlement.js';

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

// All routes require authentication
router.use(authenticate);

// Parse receipt
router.post('/parse-receipt', upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: 'image', folder: 'splitmate-receipts' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(req.file.buffer);
    });

    const receiptUrl = result.secure_url;

    // Parse receipt using AI
    const parsedData = await parseReceipt(receiptUrl);

    res.json({
      message: 'Receipt parsed successfully',
      receiptUrl,
      parsedData,
    });
  } catch (error) {
    console.error('Receipt parsing error:', error);
    res.status(500).json({ message: 'Failed to parse receipt' });
  }
});

// Generate group summary
router.post('/summary', async (req, res) => {
  try {
    const { groupId } = req.body;

    if (!groupId) {
      return res.status(400).json({ message: 'Group ID is required' });
    }

    // Verify group exists and user is a member
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.members.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get all expenses
    const expenses = await Expense.find({ groupId })
      .populate('payerId', 'name')
      .populate('participants', 'name');

    const expensesData = expenses.map((exp) => ({
      title: exp.title,
      amount: exp.amount,
      payer: exp.payerId?.name || 'Unknown',
      category: exp.category,
      date: exp.date,
    }));

    // Calculate totals
    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const categoryTotals = {};
    expenses.forEach((exp) => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    const summaryData = {
      totalAmount,
      categoryTotals,
      expenses: expensesData,
      currency: group.currency,
    };

    const summary = await generateGroupSummary(summaryData);

    res.json({
      message: 'Summary generated successfully',
      summary,
    });
  } catch (error) {
    console.error('Summary generation error:', error);
    const errorMessage = error.message || 'Failed to generate summary';
    res.status(500).json({ 
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Suggest settlement explanation
router.post('/suggest-settlement', async (req, res) => {
  try {
    const { groupId } = req.body;

    if (!groupId) {
      return res.status(400).json({ message: 'Group ID is required' });
    }

    // Verify group exists and user is a member
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.members.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get all expenses
    const expenses = await Expense.find({ groupId })
      .populate('payerId', 'name')
      .populate('participants', 'name');

    if (expenses.length === 0) {
      return res.status(400).json({ message: 'No expenses found in this group' });
    }

    // Calculate balances
    const balances = {};
    group.members.forEach((memberId) => {
      balances[memberId.toString()] = 0;
    });

    expenses.forEach((expense) => {
      const payerId = expense.payerId.toString();
      const totalAmount = expense.amount;

      if (expense.splitType === 'equal') {
        const share = totalAmount / expense.participants.length;
        expense.participants.forEach((participantId) => {
          const pid = participantId.toString();
          if (pid === payerId) {
            balances[pid] += totalAmount - share;
          } else {
            balances[pid] -= share;
          }
        });
      } else {
        expense.items.forEach((item) => {
          const pid = item.userId.toString();
          if (pid === payerId) {
            balances[pid] += totalAmount - item.amount;
          } else {
            balances[pid] -= item.amount;
          }
        });
      }
    });

    // Calculate settlements
    const settlements = calculateSettlements(balances);

    // Populate members to get user info
    await group.populate('members', 'name email');

    // Get user names for settlements
    const settlementsWithNames = settlements.map((settlement) => {
      const fromUser = group.members.find((m) => m._id.toString() === settlement.from);
      const toUser = group.members.find((m) => m._id.toString() === settlement.to);
      return {
        from: fromUser?.name || 'Unknown',
        to: toUser?.name || 'Unknown',
        amount: settlement.amount,
      };
    });

    // Generate explanation
    const explanation = await explainSettlement(settlementsWithNames);

    res.json({
      message: 'Settlement explanation generated',
      settlements: settlementsWithNames,
      explanation,
    });
  } catch (error) {
    console.error('Settlement explanation error:', error);
    const errorMessage = error.message || 'Failed to generate settlement explanation';
    res.status(500).json({ 
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Resolve dispute
router.post('/resolve-dispute', async (req, res) => {
  try {
    const { expenseId, disputeText } = req.body;

    if (!expenseId || !disputeText) {
      return res.status(400).json({ message: 'Expense ID and dispute text are required' });
    }

    const expense = await Expense.findById(expenseId)
      .populate('payerId', 'name')
      .populate('participants', 'name');

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Verify user is a group member
    const group = await Group.findById(expense.groupId);
    if (!group.members.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const expenseData = {
      title: expense.title,
      amount: expense.amount,
      payer: expense.payerId.name,
      participants: expense.participants.map((p) => p.name),
      splitType: expense.splitType,
      items: expense.items,
    };

    const resolution = await resolveDispute(disputeText, expenseData);

    res.json({
      message: 'Dispute resolved',
      resolution,
    });
  } catch (error) {
    console.error('Dispute resolution error:', error);
    res.status(500).json({ message: 'Failed to resolve dispute' });
  }
});

// AI Chat Assistant
router.post('/chat', async (req, res) => {
  try {
    const { message, groupId } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Get context if groupId is provided
    let context = {};
    if (groupId) {
      const group = await Group.findById(groupId).populate('members', 'name');
      const expenses = await Expense.find({ groupId }).populate('payerId', 'name').populate('participants', 'name');

      context = {
        groupName: group?.name,
        members: group?.members.map((m) => m.name),
        expenses: expenses.map((e) => ({
          title: e.title,
          amount: e.amount,
          payer: e.payerId.name,
        })),
      };
    }

    const command = await processChatCommand(message, context);

    res.json({
      message: 'Command processed',
      command,
    });
  } catch (error) {
    console.error('Chat processing error:', error);
    res.status(500).json({ message: 'Failed to process chat command' });
  }
});

export default router;

