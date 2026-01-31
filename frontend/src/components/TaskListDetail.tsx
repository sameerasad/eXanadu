import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { TaskList, Task } from '../types';
import { taskListsAPI, tasksAPI } from '../services/api';
import ShareModal from './ShareModal';

const TaskListDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [taskList, setTaskList] = useState<TaskList | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (id) {
      loadTaskListAndTasks();
    }
  }, [id]);

  const loadTaskListAndTasks = async () => {
    if (!id) return;

    try {
      const [taskListData, tasksData] = await Promise.all([
        taskListsAPI.getById(id),
        tasksAPI.getAll(id)
      ]);
      
      setTaskList(taskListData);
      setTasks(tasksData);
    } catch (err: any) {
      setError('Failed to load task list');
      if (err.response?.status === 403) {
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim() || !id) return;

    setCreating(true);
    try {
      const task = await tasksAPI.create({
        title: newTask.title,
        description: newTask.description || undefined,
        taskListId: id
      });
      
      setTasks([task, ...tasks]);
      setNewTask({ title: '', description: '' });
      setShowCreateForm(false);
    } catch (err: any) {
      setError('Failed to create task');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, status: Task['status']) => {
    try {
      const updatedTask = await tasksAPI.update(taskId, { status });
      setTasks(tasks.map(task => 
        task.id === taskId ? { ...task, status } : task
      ));
    } catch (err: any) {
      setError('Failed to update task status');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await tasksAPI.delete(taskId);
      setTasks(tasks.filter(task => task.id !== taskId));
    } catch (err: any) {
      setError('Failed to delete task');
    }
  };

  const canEdit = taskList?.permission === 'EDIT';

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  if (!taskList) {
    return <div className="error-container">Task list not found</div>;
  }

  return (
    <div className="task-list-detail">
      <header className="detail-header">
        <div className="header-content">
          <div className="header-left">
            <Link to="/dashboard" className="back-link">← Back to Dashboard</Link>
            <h1>{taskList.title}</h1>
            <div className="task-list-meta">
              <span className={`permission-badge ${taskList.permission.toLowerCase()}`}>
                {taskList.permission}
              </span>
              {taskList.isOwner && <span className="owner-badge">Owner</span>}
            </div>
          </div>
          
          <div className="header-actions">
            {taskList.isOwner && (
              <button
                onClick={() => setShowShareModal(true)}
                className="share-button"
              >
                Share
              </button>
            )}
            {canEdit && (
              <button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="create-button"
              >
                {showCreateForm ? 'Cancel' : 'Add Task'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="detail-main">
        {error && <div className="error-message">{error}</div>}

        {showCreateForm && canEdit && (
          <div className="create-form-container">
            <form onSubmit={handleCreateTask} className="create-task-form">
              <input
                type="text"
                placeholder="Task title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                required
                disabled={creating}
              />
              <textarea
                placeholder="Task description (optional)"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                disabled={creating}
                rows={3}
              />
              <button type="submit" disabled={creating || !newTask.title.trim()}>
                {creating ? 'Creating...' : 'Create Task'}
              </button>
            </form>
          </div>
        )}

        {taskList.shares && taskList.shares.length > 0 && (
          <div className="shared-users">
            <h3>Shared with:</h3>
            <div className="shared-users-list">
              {taskList.shares.map((share) => (
                <div key={share.id} className="shared-user">
                  <span>{share.user.email}</span>
                  <span className={`permission-badge ${share.permission.toLowerCase()}`}>
                    {share.permission}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="tasks-section">
          <h2>Tasks ({tasks.length})</h2>
          
          {tasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks yet. {canEdit ? 'Create your first task!' : ''}</p>
            </div>
          ) : (
            <div className="tasks-list">
              {tasks.map((task) => (
                <div key={task.id} className={`task-card ${task.status.toLowerCase()}`}>
                  <div className="task-content">
                    <h4>{task.title}</h4>
                    {task.description && <p>{task.description}</p>}
                    <div className="task-meta">
                      <span className="task-date">
                        Created: {new Date(task.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="task-actions">
                    <select
                      value={task.status}
                      onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value as Task['status'])}
                      disabled={!canEdit}
                      className="status-select"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                    
                    {canEdit && (
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="delete-task-button"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {showShareModal && taskList.isOwner && (
        <ShareModal
          taskListId={taskList.id}
          onClose={() => setShowShareModal(false)}
          onShare={() => {
            setShowShareModal(false);
            loadTaskListAndTasks(); // Reload to get updated shares
          }}
        />
      )}
    </div>
  );
};

export default TaskListDetail;