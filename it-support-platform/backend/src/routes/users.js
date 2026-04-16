import express from 'express';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/agents', authenticate, async (req, res) => {
  try {
    const agents = await User.find({ role: 'agent' }).select('-password');
    res.json(agents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/employees', authenticate, authorize('admin'), async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('-password');
    res.json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/profile/update', authenticate, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/profile/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New passwords do not match' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    
    console.log(`🔐 PASSWORD │ Changed for ${user.email}`);
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/profile/update-skills', authenticate, async (req, res) => {
  try {
    const { skills } = req.body;
    
    if (!Array.isArray(skills)) {
      return res.status(400).json({ error: 'Skills must be an array' });
    }

    const user = await User.findById(req.user._id);
    if (user.role !== 'agent') {
      return res.status(403).json({ error: 'Only agents can update skills' });
    }

    user.skills = skills;
    await user.save();
    
    console.log(`🎯 SKILLS │ Updated for ${user.email}: [${skills.join(', ')}]`);
    res.json(await User.findById(req.user._id).select('-password'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(await User.findById(user._id).select('-password'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    console.log(`🗑️  DELETED │ ${user.role.toUpperCase().padEnd(8)} │ ${user.email}`);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/analytics/overview', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [ticketCount, resolvedCount, agentCount, byCategory, byPriority, byStatus] = await Promise.all([
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'Resolved' }),
      User.countDocuments({ role: 'agent' }),
      Ticket.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Ticket.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Ticket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
    ]);
    const rate = ticketCount ? ((resolvedCount / ticketCount) * 100).toFixed(1) : 0;
    console.log(`📊 ANALYTICS │ tickets=${ticketCount} │ resolved=${resolvedCount} │ rate=${rate}% │ agents=${agentCount}`);
    res.json({
      totalTickets: ticketCount,
      resolvedTickets: resolvedCount,
      agentCount,
      byCategory,
      byPriority,
      byStatus,
      resolutionRate: rate,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
