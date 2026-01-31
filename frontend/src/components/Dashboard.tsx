import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { TaskList } from '../types';
import { taskListsAPI } from '../services/api';

const Dashboard: React.FC = () => {
  const [taskLists, setTaskLists] = useState<TaskList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadTaskLists();
  }, []);

  const loadTaskLists = async () => {
    try {
      const lists = await taskListsAPI.getAll();
      setTaskLists(lists);
    } catch (err: any) {
      setError('Failed to load task lists');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTaskList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;

    setCreating(true);
    try {
      const newList = await taskListsAPI.create({ title: newListTitle });
      setTaskLists([newList, ...taskLists]);
      setNewListTitle('');
      setShowCreateForm(false);
    } catch (err: any) {
      setError('Failed to create task list');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTaskList = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this task list?')) {
      return;
    }

    try {
      await taskListsAPI.delete(id);
      setTaskLists(taskLists.filter(list => list.id !== id));
    } catch (err: any) {
      setError('Failed to delete task list');
    }
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Task Management Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {user?.email}</span>
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        {error && <div className="error-message">{error}</div>}

        <div className="dashboard-actions">
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="create-button"
          >
            {showCreateForm ? 'Cancel' : 'Create New Task List'}
          </button>
        </div>

        {showCreateForm && (
          <div className="create-form-container">
            <form onSubmit={handleCreateTaskList} className="create-form">
              <input
                type="text"
                placeholder="Task list title"
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                required
                disabled={creating}
              />
              <button type="submit" disabled={creating || !newListTitle.trim()}>
                {creating ? 'Creating...' : 'Create'}
              </button>
            </form>
          </div>
        )}

        <div className="task-lists-grid">
          {taskLists.length === 0 ? (
            <div className="empty-state">
              <h3>No task lists yet</h3>
              <p>Create your first task list to get started!</p>
            </div>
          ) : (
            taskLists.map((taskList) => (
              <div key={taskList.id} className="task-list-card">
                <div className="task-list-header">
                  <h3>{taskList.title}</h3>
                  <div className="task-list-meta">
                    <span className={`permission-badge ${taskList.permission.toLowerCase()}`}>
                      {taskList.permission}
                    </span>
                    {taskList.isOwner && <span className="owner-badge">Owner</span>}
                  </div>
                </div>

                <div className="task-list-info">
                  <p>Tasks: {taskList.tasks?.length || 0}</p>
                  {taskList.shares && taskList.shares.length > 0 && (
                    <p>Shared with: {taskList.shares.length} user(s)</p>
                  )}
                  <p className="created-date">
                    Created: {new Date(taskList.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="task-list-actions">
                  <Link
                    to={`/task-list/${taskList.id}`}
                    className="view-button"
                  >
                    View Tasks
                  </Link>
                  {taskList.isOwner && (
                    <button
                      onClick={() => handleDeleteTaskList(taskList.id)}
                      className="delete-button"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;