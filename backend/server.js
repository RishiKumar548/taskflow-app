const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

// Simple MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/taskflow')
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.log('MongoDB connection error:', err));

// User Schema
const userSchema = new mongoose.Schema({
  email: String,
  password: String,
});

const taskSchema = new mongoose.Schema({
  userId: String,
  title: String,
  completed: { type: Boolean, default: false },
});

const User = mongoose.model('User', userSchema);
const Task = mongoose.model('Task', taskSchema);

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashed });
    await user.save();
    res.json({ message: 'User created' });
  } catch (err) {
    res.status(400).json({ error: 'Email exists' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'User not found' });
    
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: 'Wrong password' });
    
    const token = jwt.sign({ userId: user._id }, 'secret');
    res.json({ token, userId: user._id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get tasks
app.get('/api/tasks/:userId', async (req, res) => {
  const tasks = await Task.find({ userId: req.params.userId });
  res.json(tasks);
});

// Add task
app.post('/api/tasks', async (req, res) => {
  const { userId, title } = req.body;
  const task = new Task({ userId, title });
  await task.save();
  res.json(task);
});

// Delete task
app.delete('/api/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// Update task
app.put('/api/tasks/:id', async (req, res) => {
  const { completed } = req.body;
  const task = await Task.findByIdAndUpdate(req.params.id, { completed }, { new: true });
  res.json(task);
});

app.listen(5000, () => {
  console.log('Server running on port 5000');
});