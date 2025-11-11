import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [tags, setTags] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState('light');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    tags: [],
    deadline: ''
  });

  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    const savedTags = localStorage.getItem('tags');
    const savedTheme = localStorage.getItem('theme');
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedTags) setTags(JSON.parse(savedTags));
    if (savedTheme) setTheme(savedTheme);
  }, []);
  useEffect(() => { localStorage.setItem('tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('tags', JSON.stringify(tags)); }, [tags]);
  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.body.className = theme;
  }, [theme]);

  const handleAddTask = () => {
    if (newTask.title.trim() === '') return;
    const task = { id: Date.now(), ...newTask, createdAt: new Date().toISOString() };
    setTasks([...tasks, task]);
    setNewTask({ title: '', description: '', tags: [], deadline: '' });
    setIsAddingTask(false);
  };
  const handleUpdateTask = () => {
    if (newTask.title.trim() === '') return;
    setTasks(tasks.map(task => task.id === editingTask.id ? { ...task, ...newTask } : task));
    setNewTask({ title: '', description: '', tags: [], deadline: '' });
    setEditingTask(null);
  };
  const handleDeleteTask = (taskId) => setTasks(tasks.filter(task => task.id !== taskId));
  const startEditTask = (task) => {
    setEditingTask(task);
    setNewTask({
      title: task.title,
      description: task.description,
      tags: task.tags,
      deadline: task.deadline
    });
    setIsAddingTask(false);
  };
  const handleAddTag = (tagName) => {
    if (tagName.trim() === '' || tags.includes(tagName)) return;
    setTags([...tags, tagName]);
  };
  const toggleTaskTag = (tagName) => {
    if (newTask.tags.includes(tagName)) {
      setNewTask({
        ...newTask,
        tags: newTask.tags.filter(t => t !== tagName)
      });
    } else {
      setNewTask({
        ...newTask,
        tags: [...newTask.tags, tagName]
      });
    }
  };
  const filteredTasks = tasks.filter(task => {
    const searchLower = searchQuery.toLowerCase();
    return (
      task.title.toLowerCase().includes(searchLower) ||
      task.description.toLowerCase().includes(searchLower) ||
      task.tags.some(tag => tag.toLowerCase().includes(searchLower))
    );
  });
  const isOverdue = (deadline) => {
    if (!deadline) return false;
    return new Date(deadline) < new Date();
  };
  return (
    <div className="app">
      <header className="header">
        <h1>Task Manager</h1>
        <button className="theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </header>
      <div className="container">
        <div className="search-bar">
          <input type="text" placeholder="Поиск задач..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        {!isAddingTask && !editingTask && (
          <button className="btn btn-primary" onClick={() => setIsAddingTask(true)}>
            + Добавить задачу
          </button>
        )}
        {(isAddingTask || editingTask) && (
          <div className="task-form">
            <h2>{editingTask ? 'Редактировать задачу' : 'Новая задача'}</h2>
            <input type="text" placeholder="Название задачи" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} />
            <textarea placeholder="Описание задачи" value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} />
            <div className="deadline-input">
              <label>Дедлайн:</label>
              <input type="datetime-local" value={newTask.deadline} onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })} />
            </div>
            <div className="tags-section">
              <h3>Теги</h3>
              <div className="tags-list">
                {tags.map(tag => (
                  <label key={tag} className="tag-checkbox">
                    <input type="checkbox" checked={newTask.tags.includes(tag)}  onChange={() => toggleTaskTag(tag)} />
                    <span>{tag}</span>
                  </label>
                ))}
              </div>
              <div className="add-tag">
                <input type="text" placeholder="Новый тег" onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddTag(e.target.value);
                    e.target.value = '';
                  }
                }} />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={editingTask ? handleUpdateTask : handleAddTask}>
                {editingTask ? 'Сохранить' : 'Добавить'}
              </button>
              <button className="btn btn-secondary" onClick={() => {
                setIsAddingTask(false);
                setEditingTask(null);
                setNewTask({ title: '', description: '', tags: [], deadline: '' });
              }}>
                Отмена
              </button>
            </div>
          </div>
        )}
        <div className="tasks-list">
          {filteredTasks.length === 0 ? (
            <p className="empty-state">Нет задач</p>
          ) : (
            filteredTasks.map(task => (
              <div key={task.id} className={`task-card ${isOverdue(task.deadline) ? 'overdue' : ''}`}>
                <div className="task-header">
                  <h3>{task.title}</h3>
                  {isOverdue(task.deadline) && (<span className="overdue-badge">Просрочено</span>)}
                </div>
                {task.description && (<p className="task-description">{task.description}</p>)}
                {task.deadline && (<p className="task-deadline">📅 {new Date(task.deadline).toLocaleString('ru-RU')}</p>)}
                {task.tags.length > 0 && (
                  <div className="task-tags">
                    {task.tags.map(tag => (<span key={tag} className="tag">{tag}</span>))}
                  </div>
                )}
                <div className="task-actions">
                  <button className="btn btn-edit" onClick={() => startEditTask(task)}>
                    ✏️ Редактировать
                  </button>
                  <button className="btn btn-delete" onClick={() => handleDeleteTask(task.id)}>
                    🗑️ Удалить
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
export default App;
