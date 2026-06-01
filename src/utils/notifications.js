// Request notification permission from user
export async function requestNotificationPermission() {
  if (!("Notification" in window)) {
    console.log("This browser does not support notifications");
    return false;
  }
  
  const permission = await Notification.requestPermission();
  return permission === "granted";
}

// Send a single notification
export function sendNotification(title, body, tag = "task") {
  if (Notification.permission === "granted") {
    const notification = new Notification(title, {
      body: body,
      icon: "https://cdn-icons-png.flaticon.com/512/2838/2838912.png",
      badge: "https://cdn-icons-png.flaticon.com/512/2838/2838912.png",
      tag: tag,
      vibrate: [200, 100, 200],
      silent: false
    });
    
    // Auto-close after 5 seconds
    setTimeout(() => notification.close(), 5000);
    
    return notification;
  }
  return null;
}

// Send task reminder notification
export function sendTaskReminder(taskTitle, dueDate) {
  const timeUntilDue = dueDate - new Date();
  const hoursUntilDue = Math.floor(timeUntilDue / (1000 * 60 * 60));
  
  let reminderText = "";
  if (hoursUntilDue <= 1) {
    reminderText = "due very soon! ⚠️";
  } else if (hoursUntilDue <= 24) {
    reminderText = `due in ${hoursUntilDue} hours`;
  } else {
    const daysUntilDue = Math.floor(hoursUntilDue / 24);
    reminderText = `due in ${daysUntilDue} days`;
  }
  
  sendNotification(
    `📋 Task Reminder: ${taskTitle}`,
    `This task is ${reminderText}. Don't forget to complete it!`,
    `reminder-${taskTitle}`
  );
}

// Send daily summary of pending tasks
export function sendDailySummary(pendingTasks) {
  if (pendingTasks.length === 0) {
    sendNotification(
      "🎉 Great job!",
      "You have no pending tasks. Enjoy your day!",
      "daily-summary"
    );
  } else {
    sendNotification(
      `📊 Daily Task Summary`,
      `You have ${pendingTasks.length} pending task${pendingTasks.length > 1 ? 's' : ''} to complete today. Stay productive! 💪`,
      "daily-summary"
    );
  }
}

// Send notification when task is completed (encouragement)
export function sendCompletionCelebration(taskTitle, totalCompleted) {
  let celebrationMessage = "";
  
  if (totalCompleted === 1) {
    celebrationMessage = "Great start! 🎉";
  } else if (totalCompleted === 5) {
    celebrationMessage = "You're on fire! 🔥";
  } else if (totalCompleted === 10) {
    celebrationMessage = "Amazing milestone! 🏆";
  } else {
    celebrationMessage = "Keep up the good work! ✨";
  }
  
  sendNotification(
    `✅ Task Completed: ${taskTitle}`,
    `${celebrationMessage} You've completed ${totalCompleted} task${totalCompleted > 1 ? 's' : ''} in total!`,
    `completion-${taskTitle}`
  );
}

// Send notification when user logs in (welcome back)
export function sendWelcomeBack(userName, pendingTasksCount) {
  if (pendingTasksCount > 0) {
    sendNotification(
      `👋 Welcome back, ${userName}!`,
      `You have ${pendingTasksCount} pending task${pendingTasksCount > 1 ? 's' : ''}. Ready to crush them? 💪`,
      "welcome-back"
    );
  } else {
    sendNotification(
      `👋 Welcome back, ${userName}!`,
      "You're all caught up! Add some new tasks to stay productive. 🚀",
      "welcome-back"
    );
  }
}

// Schedule notification for due tasks (call this on app load)
export function scheduleDueDateNotifications(tasks) {
  tasks.forEach(task => {
    if (task.dueDate && !task.completed) {
      const dueDateTime = new Date(task.dueDate);
      const now = new Date();
      const timeUntilDue = dueDateTime - now;
      
      // Only schedule if due date is in the future and within 24 hours
      if (timeUntilDue > 0 && timeUntilDue <= 24 * 60 * 60 * 1000) {
        setTimeout(() => {
          sendTaskReminder(task.title, dueDateTime);
        }, timeUntilDue);
      }
    }
  });
}