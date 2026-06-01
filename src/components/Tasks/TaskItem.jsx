import React, { useState } from 'react';
import { FaTrash, FaCheck, FaUndo } from 'react-icons/fa';

export default function TaskItem({ task, onDelete, onToggleComplete }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    await onDelete(task.id, task.title);  // Pass task title
    setIsDeleting(false);
  };

  const handleToggleComplete = async () => {
    await onToggleComplete(task.id, task.completed, task.title);  // Pass task title
  };

  return (
    <div className={`bg-gray-50 rounded-xl p-4 mb-3 transition-all transform hover:translate-x-1 hover:shadow-md border-l-4 ${
      task.completed ? 'border-l-green-500 opacity-75' : 'border-l-purple-500'
    }`}>
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <h3 className={`font-semibold text-gray-800 mb-1 ${task.completed ? 'line-through text-gray-400' : ''}`}>
            {task.title}
          </h3>
          {task.description && task.description !== 'No description' && (
            <p className="text-gray-600 text-sm mb-2">{task.description}</p>
          )}
          <small className="text-gray-400 text-xs">
            {new Date(task.createdAt).toLocaleDateString()}
          </small>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleToggleComplete}
            className={`p-2 rounded-lg transition-all transform hover:scale-105 ${
              task.completed 
                ? 'bg-orange-500 hover:bg-orange-600 text-white' 
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {task.completed ? <FaUndo size={14} /> : <FaCheck size={14} />}
          </button>
          
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaTrash size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}