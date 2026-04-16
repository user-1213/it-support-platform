import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    const userData = await User.findById(user._id).select('-password');
    console.log(`🔐 LOGIN  │ ${userData.role.toUpperCase().padEnd(8)} │ ${userData.name} (${email})`);
    res.json({ token, user: userData });
  } catch (err) {
    console.log(`🔐 LOGIN  │ FAILED   │ ${req.body.email || '?'} — ${err.message}`);
    res.status(500).json({ error: err.message });
  }
});

router.post('/signup', async (req, res) => {
  try {
    const { email, password, confirmPassword, name, role, emp_id, agent_id, admin_id, skills } = req.body;
    
    // Validate required fields
    if (!email || !password || !confirmPassword || !name || !role) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate password match
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    // Validate email domain
    if (!email.endsWith('@gmail.com') && !email.endsWith('@company.com')) {
      return res.status(400).json({ error: 'Email must be @gmail.com or @company.com' });
    }

    // Check if email already exists
    if (await User.findOne({ email })) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Validate role-specific fields
    if (role === 'employee' && !emp_id) {
      return res.status(400).json({ error: 'Employee ID is required for employees' });
    }
    if (role === 'agent' && !agent_id) {
      return res.status(400).json({ error: 'Agent ID is required for agents' });
    }
    if (role === 'admin' && !admin_id) {
      return res.status(400).json({ error: 'Admin ID is required for admins' });
    }

    // Create user object
    const userData = {
      email,
      password,
      name,
      role,
      emp_id: role === 'employee' ? emp_id : undefined,
      agent_id: role === 'agent' ? agent_id : undefined,
      admin_id: role === 'admin' ? admin_id : undefined,
      skills: role === 'agent' ? (Array.isArray(skills) ? skills : []) : []
    };

    const user = await User.create(userData);
    
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    const userResponse = await User.findById(user._id).select('-password');
    console.log(`🔐 SIGNUP │ ${userResponse.role.toUpperCase().padEnd(8)} │ ${userResponse.name} (${email})`);
    
    res.status(201).json({ token, user: userResponse });
  } catch (err) {
    console.log(`🔐 SIGNUP │ FAILED   │ ${req.body.email || '?'} — ${err.message}`);
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', authenticate, async (req, res) => {
  res.json(req.user);
});

export default router;
