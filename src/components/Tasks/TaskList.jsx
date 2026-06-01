import React, { useState, useEffect } from 'react';
import { database } from '../../firebase/Config';
import { ref, onValue, remove, update } from 'firebase/database';
import { useAuth } from '../../contexts/AuthContext';
import { signOut } from "firebase/auth";
import { auth } from "../../firebase/Config";
import TaskForm from "./TaskForm";
import TaskItem from "./TaskItem";
import toast from 'react-hot-toast';
import NotificationBell from '../layout/NotificationBell';
import { 
  sendNotification, 
  sendCompletionCelebration, 
  sendWelcomeBack,
  sendDailySummary 
} from '../../utils/notifications';

export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notificationSent, setNotificationSent] = useState(false);
  const { currentUser } = useAuth();

  // Real-time listener for tasks
  useEffect(() => {
    if (!currentUser) return;

    const tasksRef = ref(database, `users/${currentUser.uid}/tasks`);
    
    const unsubscribe = onValue(tasksRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const tasksArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setTasks(tasksArray);
        
        // Send daily summary once per day (check localStorage)
        const lastSummaryDate = localStorage.getItem('lastSummaryDate');
        const today = new Date().toDateString();
        
        if (lastSummaryDate !== today && tasksArray.filter(t => !t.completed).length > 0) {
          sendDailySummary(tasksArray.filter(t => !t.completed));
          localStorage.setItem('lastSummaryDate', today);
        }
      } else {
        setTasks([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Welcome back notification (only once per session)
  useEffect(() => {
    if (!loading && currentUser && !notificationSent) {
      const userName = currentUser.email.split('@')[0];
      const pendingCount = tasks.filter(t => !t.completed).length;
      
      setTimeout(() => {
        sendWelcomeBack(userName, pendingCount);
      }, 1000);
      
      setNotificationSent(true);
    }
  }, [loading, currentUser, tasks, notificationSent]);

  const handleDelete = async (taskId, taskTitle) => {
    try {
      const taskRef = ref(database, `users/${currentUser.uid}/tasks/${taskId}`);
      await remove(taskRef);
      toast.success('Task deleted');
      
      // Send notification for deletion (optional)
      sendNotification(
        "🗑️ Task Deleted",
        `"${taskTitle}" has been removed from your list.`,
        "task-deleted"
      );
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleToggleComplete = async (taskId, completed, taskTitle) => {
    try {
      const taskRef = ref(database, `users/${currentUser.uid}/tasks/${taskId}`);
      await update(taskRef, { completed: !completed });
      
      if (!completed) {
        // Task was just completed
        const completedCount = tasks.filter(t => t.completed).length + 1;
        toast.success('Task completed! 🎉');
        sendCompletionCelebration(taskTitle, completedCount);
      } else {
        toast.success('Task marked incomplete');
        sendNotification(
          "🔄 Task Reopened",
          `"${taskTitle}" has been moved back to pending.`,
          "task-reopened"
        );
      }
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out');
      
      sendNotification(
        "👋 See you soon!",
        "Your tasks are safely saved. Come back soon!",
        "logout"
      );
    } catch (error) {
      toast.error('Failed to log out');
    }
  };

  const pendingTasks = tasks.filter(task => !task.completed);
  const completedTasks = tasks.filter(task => task.completed);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 shadow-xl">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-indigo-600 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <span>📋</span> Team Task Manager
            </h1>
            <p className="text-gray-500 mt-1">Welcome, {currentUser.email}</p>
            {pendingTasks.length > 0 && (
              <p className="text-sm text-orange-500 mt-1">
                ⚡ {pendingTasks.length} task{pendingTasks.length > 1 ? 's' : ''} pending
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <NotificationBell />
            
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors transform hover:scale-105"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats Bar - Shows notification status */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mb-6 text-white">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-sm opacity-80">📊 Today's Progress</span>
              <div className="text-2xl font-bold">
                {completedTasks.length} / {tasks.length} Completed
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm opacity-80">Productivity Score</span>
              <div className="text-2xl font-bold">
                {tasks.length === 0 ? '0%' : `${Math.round((completedTasks.length / tasks.length) * 100)}%`}
              </div>
            </div>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-white/20 rounded-full h-2 mt-3">
            <div 
              className="bg-green-400 rounded-full h-2 transition-all duration-500"
              style={{ width: tasks.length === 0 ? '0%' : `${(completedTasks.length / tasks.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Task Form */}
        <TaskForm />

        {/* Tasks Columns */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Pending Tasks */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b-2 border-purple-500 flex items-center gap-2">
              <span>📝</span> To Do ({pendingTasks.length})
            </h2>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {pendingTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onDelete={handleDelete}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
              {pendingTasks.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-4xl mb-2">✨</p>
                  <p>No pending tasks. Relax or add one!</p>
                </div>
              )}
            </div>
          </div>

          {/* Completed Tasks */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b-2 border-green-500 flex items-center gap-2">
              <span>✅</span> Completed ({completedTasks.length})
            </h2>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {completedTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onDelete={handleDelete}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
              {completedTasks.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-4xl mb-2">🎯</p>
                  <p>Complete some tasks to see them here!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}