import express from 'express';
import Group from '../models/Group.js';
import Expense from '../models/Expense.js';
import { authenticate } from '../middleware/auth.js';
import { generateGroupCode } from '../utils/groupCode.js';
import { calculateSettlements } from '../utils/settlement.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Create group
router.post('/', async (req, res) => {
  try {
    const { name, currency } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Group name is required' });
    }

    // Generate unique group code
    let groupCode;
    let isUnique = false;
    while (!isUnique) {
      groupCode = generateGroupCode();
      const existing = await Group.findOne({ groupCode });
      if (!existing) {
        isUnique = true;
      }
    }

    const group = new Group({
      name,
      currency: currency || 'INR',
      ownerId: req.user._id,
      groupCode,
    });

    await group.save();
    await group.populate('ownerId', 'name email');
    await group.populate('members', 'name email avatarUrl');

    res.status(201).json({
      message: 'Group created successfully',
      group,
    });
  } catch (error) {
    console.error('Group creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Join group using code
router.post('/join', async (req, res) => {
  try {
    const { groupCode } = req.body;

    if (!groupCode) {
      return res.status(400).json({ message: 'Group code is required' });
    }

    const group = await Group.findOne({ groupCode });

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if user is already a member
    if (group.members.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are already a member' });
    }

    group.members.push(req.user._id);
    await group.save();
    await group.populate('ownerId', 'name email');
    await group.populate('members', 'name email avatarUrl');

    res.json({
      message: 'Joined group successfully',
      group,
    });
  } catch (error) {
    console.error('Join group error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get group details
router.get('/:id', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('ownerId', 'name email avatarUrl')
      .populate('members', 'name email avatarUrl');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if user is a member
    if (!group.members.some((m) => m._id.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ group });
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's groups
router.get('/', async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate('ownerId', 'name email avatarUrl')
      .populate('members', 'name email avatarUrl')
      .sort({ createdAt: -1 });

    res.json({ groups });
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get group balances
router.get('/:id/balances', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Check if user is a member
    if (!group.members.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get all expenses for this group
    const expenses = await Expense.find({ groupId: group._id });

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
        // Custom split
        let customTotal = 0;
        expense.items.forEach((item) => {
          customTotal += item.amount;
        });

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

    // Populate members to get user info (do this before calculating settlements)
    await group.populate('members', 'name email avatarUrl');

    // Calculate settlements
    const settlements = calculateSettlements(balances);

    // Format settlements with user names
    const formattedSettlements = settlements.map((settlement) => {
      const fromUser = group.members.find((m) => m._id.toString() === settlement.from);
      const toUser = group.members.find((m) => m._id.toString() === settlement.to);
      return {
        from: settlement.from,
        fromName: fromUser?.name || 'Unknown',
        to: settlement.to,
        toName: toUser?.name || 'Unknown',
        amount: settlement.amount,
      };
    });

    // Format balances with user info
    const formattedBalances = Object.entries(balances).map(([userId, balance]) => {
      const user = group.members.find((m) => m._id.toString() === userId);
      return {
        userId,
        userName: user?.name || 'Unknown',
        balance: parseFloat(balance.toFixed(2)),
      };
    });

    res.json({
      balances: formattedBalances,
      settlements: formattedSettlements,
    });
  } catch (error) {
    console.error('Get balances error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

