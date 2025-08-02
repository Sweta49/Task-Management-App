import React, { useEffect, useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

const TaskDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [filter, setFilter] = useState('All');
  const navigate = useNavigate();

  const fetchTasks = async () => {
    try {
      const res = await API.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      alert('Session expired');
      localStorage.removeItem('token');
      navigate('/login');
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    if (!title) return;
    const res = await API.post('/tasks', { title, priority });
    setTasks([...tasks, res.data]);
    setTitle('');
    setPriority('Medium');
  };

  const toggleComplete = async (id, completed) => {
    const res = await API.put(`/tasks/${id}`, { completed: !completed });
    setTasks(tasks.map(task => (task._id === id ? res.data : task)));
  };

  const deleteTask = async (id) => {
    await API.delete(`/tasks/${id}`);
    setTasks(tasks.filter(task => task._id !== id));
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'All') return true;
    return task.priority === filter;
  });

  return (
    <div>
      <h2>Task Dashboard</h2>
      <button onClick={logout}>Logout</button>
      <div>
        <input value={title} placeholder="New Task" onChange={(e) => setTitle(e.target.value)} />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <button onClick={addTask}>Add Task</button>
      </div>

      <div>
        <label>Filter by Priority: </label>
        <select onChange={(e) => setFilter(e.target.value)} value={filter}>
          <option>All</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </div>

      <ul>
        {filteredTasks.map(task => (
          <li key={task._id}>
            <span
              style={{ textDecoration: task.completed ? 'line-through' : 'none', marginRight: '10px' }}
              onClick={() => toggleComplete(task._id, task.completed)}
            >
              {task.title} ({task.priority})
            </span>
            <button onClick={() => deleteTask(task._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TaskDashboard;
