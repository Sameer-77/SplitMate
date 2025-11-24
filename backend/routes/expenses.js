import express from 'express';
import Expense from '../models/Expense.js';
import Group from '../models/Group.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Create expense
router.post('/groups/:groupId/expenses', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { title, amount, payerId, participants, splitType, items, category, date, receiptUrl, notes } = req.body;

    if (!title || !amount || !payerId || !participants || participants.length === 0) {
      return res.status(400).json({ message: 'Required fields are missing' });
    }

    // Verify group exists and user is a member
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.members.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Verify payer and participants are group members
    if (!group.members.some((m) => m.toString() === payerId)) {
      return res.status(400).json({ message: 'Payer must be a group member' });
    }

    const expense = new Expense({
      groupId,
      title,
      amount: parseFloat(amount),
      payerId,
      participants,
      splitType: splitType || 'equal',
      items: items || [],
      category: category || 'Other',
      date: date ? new Date(date) : new Date(),
      receiptUrl: receiptUrl || '',
      notes: notes || '',
      createdBy: req.user._id,
    });

    await expense.save();
    await expense.populate('payerId', 'name email');
    await expense.populate('participants', 'name email');
    await expense.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Expense created successfully',
      expense,
    });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all expenses for a group
router.get('/groups/:groupId/expenses', async (req, res) => {
  try {
    const { groupId } = req.params;

    // Verify group exists and user is a member
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.members.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const expenses = await Expense.find({ groupId })
      .populate('payerId', 'name email avatarUrl')
      .populate('participants', 'name email avatarUrl')
      .populate('createdBy', 'name email')
      .sort({ date: -1 });

    res.json({ expenses });
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update expense
router.put('/:id', async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check if user is the creator or a group member
    const group = await Group.findById(expense.groupId);
    if (!group.members.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { title, amount, payerId, participants, splitType, items, category, date, receiptUrl, notes } = req.body;

    if (title) expense.title = title;
    if (amount !== undefined) expense.amount = parseFloat(amount);
    if (payerId) expense.payerId = payerId;
    if (participants) expense.participants = participants;
    if (splitType) expense.splitType = splitType;
    if (items) expense.items = items;
    if (category) expense.category = category;
    if (date) expense.date = new Date(date);
    if (receiptUrl !== undefined) expense.receiptUrl = receiptUrl;
    if (notes !== undefined) expense.notes = notes;

    await expense.save();
    await expense.populate('payerId', 'name email avatarUrl');
    await expense.populate('participants', 'name email avatarUrl');
    await expense.populate('createdBy', 'name email');

    res.json({
      message: 'Expense updated successfully',
      expense,
    });
  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete expense
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check if user is the creator
    if (expense.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the creator can delete this expense' });
    }

    await Expense.findByIdAndDelete(req.params.id);

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

