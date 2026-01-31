import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { taskListsAPI, usersAPI } from '../services/api';

interface ShareModalProps {
  taskListId: string;
  onClose: () => void;
  onShare: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ taskListId, onClose, onShare }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<'VIEW' | 'EDIT'>('VIEW');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const usersData = await usersAPI.getAll();
      setUsers(usersData);
    } catch (err: any) {
      setError('Failed to load users');
    }
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');

    try {
      await taskListsAPI.share(taskListId, { email, permission });
      onShare();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to share task list');
    } finally {
      setLoading(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>Share Task List</h2>
          <button onClick={onClose} className="close-button">×</button>
        </div>

        <div className="modal-body">
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleShare} className="share-form">
            <div className="form-group">
              <label htmlFor="email">User Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter user email"
                required
                disabled={loading}
                list="users-list"
              />
              <datalist id="users-list">
                {users.map((user) => (
                  <option key={user.id} value={user.email} />
                ))}
              </datalist>
            </div>

            <div className="form-group">
              <label htmlFor="permission">Permission Level</label>
              <select
                id="permission"
                value={permission}
                onChange={(e) => setPermission(e.target.value as 'VIEW' | 'EDIT')}
                disabled={loading}
              >
                <option value="VIEW">View Only</option>
                <option value="EDIT">View & Edit</option>
              </select>
              <small className="permission-help">
                <strong>View:</strong> Can see tasks but cannot modify them<br />
                <strong>Edit:</strong> Can add, edit, and delete tasks
              </small>
            </div>

            <div className="form-actions">
              <button type="button" onClick={onClose} disabled={loading}>
                Cancel
              </button>
              <button type="submit" disabled={loading || !email.trim()}>
                {loading ? 'Sharing...' : 'Share'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;