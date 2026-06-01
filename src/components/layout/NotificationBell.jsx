import React, { useState, useEffect } from 'react';
import { FaBell, FaCheckCircle } from 'react-icons/fa';
import { requestNotificationPermission } from '../../utils/notifications';
import toast from 'react-hot-toast';

export default function NotificationBell() {
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    // Check if permission already granted
    if (Notification.permission === "granted") {
      setPermissionGranted(true);
    }
  }, []);

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      setPermissionGranted(true);
      toast.success("Notifications enabled! 🔔");
      
      // Send test notification
      setTimeout(() => {
        new Notification("✅ Notifications enabled!", {
          body: "You'll now receive task reminders and updates.",
          icon: "https://cdn-icons-png.flaticon.com/512/2838/2838912.png"
        });
      }, 1000);
    } else {
      toast.error("Notification permission denied. You can enable it in browser settings.");
    }
  };

  if (permissionGranted) {
    return (
      <div className="relative group">
        <div className="bg-green-100 text-green-600 p-2 rounded-full">
          <FaCheckCircle className="w-5 h-5" />
        </div>
        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
          <div className="bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
            Notifications enabled
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={handleEnableNotifications}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded-full transition-colors transform hover:scale-105"
      >
        <FaBell className="w-5 h-5" />
      </button>
      
      {showTooltip && (
        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 z-10">
          <div className="bg-gray-800 text-white text-sm rounded-lg py-2 px-3 whitespace-nowrap shadow-lg">
            Enable notifications for reminders 🔔
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
              <div className="border-4 border-transparent border-t-gray-800"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}