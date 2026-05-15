import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [userId, setUserId] = useState(localStorage.getItem('userId'));
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    if (token && userId) {
      fetchTasks();
    }
  }, [token, userId]);

  const fetchTasks = async () => {
    const response = await fetch(`http://localhost:5000/api/tasks/${userId}`);
    const data = await response.json();
    setTasks(data);
  };

  const handleRegister = async () => {
    const response = await fetch('http://localhost:5000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (response.ok) {
      alert('Registration successful! Please login.');
    } else {
      alert('Registration failed');
    }
  };

  const handleLogin = async () => {
    const response = await fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (response.ok) {
      setToken(data.token);
      setUserId(data.userId);
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      fetchTasks();
    } else {
      alert('Login failed');
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUserId(null);
    localStorage.clear();
    setTasks([]);
  };

  const addTask = async () => {
    if (!newTask.trim()) return;
    const response = await fetch('http://localhost:5000/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, title: newTask }),
    });
    const task = await response.json();
    setTasks([...tasks, task]);
    setNewTask('');
  };

  const deleteTask = async (id) => {
    await fetch(`http://localhost:5000/api/tasks/${id}`, { method: 'DELETE' });
    setTasks(tasks.filter(task => task._id !== id));
  };

  const toggleTask = async (id, completed) => {
    await fetch(`http://localhost:5000/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !completed }),
    });
    setTasks(tasks.map(task => 
      task._id === id ? { ...task, completed: !completed } : task
    ));
  };

  if (!token) {
    return (
      <div className="auth-container">
        <h1>TaskFlow - Productivity Manager</h1>
        <div className="auth-box">
          <h3>Login / Register</h3>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button onClick={handleLogin}>Login</button>
          <button onClick={handleRegister}>Register</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <h1>TaskFlow</h1>
      <button onClick={handleLogout} className="logout-btn">Logout</button>
      
      <div className="add-task">
        <input type="text" placeholder="Enter a new task..." value={newTask} onChange={(e) => setNewTask(e.target.value)} />
        <button onClick={addTask}>Add Task</button>
      </div>
      
      <ul className="task-list">
        {tasks.map(task => (
          <li key={task._id} className={task.completed ? 'completed' : ''}>
            <span onClick={() => toggleTask(task._id, task.completed)}>{task.title}</span>
            <button onClick={() => deleteTask(task._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
