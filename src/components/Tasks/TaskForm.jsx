import React, { useState } from 'react';
import { database } from '../../firebase/Config';
import { ref, push } from 'firebase/database';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function TaskForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      return toast.error('Please enter a task title');
    }

    setLoading(true);
    
    try {
      const tasksRef = ref(database, `users/${currentUser.uid}/tasks`);
      await push(tasksRef, {
        title: title.trim(),
        description: description.trim() || 'No description',
        completed: false,
        createdAt: Date.now()
      });
      
      setTitle('');
      setDescription('');
      toast.success('Task added! ✨');
    } catch (error) {
      toast.error('Failed to add task');
    }
    
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <div className="space-y-4">
        <input
          type="text"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors disabled:bg-gray-100"
        />
        
        <textarea
          placeholder="Add description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={loading}
          rows="3"
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors disabled:bg-gray-100 resize-none"
        />
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] transition-transform"
        >
          {loading ? 'Adding...' : '+ Add Task'}
        </button>
      </div>
    </form>
  );
}