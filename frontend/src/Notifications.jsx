
import React, { useEffect, useState } from "react";
import { Heart, MessageCircle, UserPlus, Bell, CheckCheck } from "lucide-react";
import API from "./api";
import "./Notifications.css";

function Notifications({ onUnreadCountChange }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await API.get("/notifications");
      const data = response.data.notifications || [];

      setNotifications(data);

      const unread = data.filter((item) => !item.is_read).length;

      if (onUnreadCountChange) {
        onUnreadCountChange(unread);
      }

      setError("");
    } catch (err) {
      setError("Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);

      setNotifications((previous) => {
        const updated = previous.map((item) =>
          item.id === id ? { ...item, is_read: 1 } : item
        );

        const unread = updated.filter((item) => !item.is_read).length;

        if (onUnreadCountChange) {
          onUnreadCountChange(unread);
        }

        return updated;
      });
    } catch (err) {
      alert("Unable to mark notification as read.");
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.put("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, is_read: 1 }))
      );

      if (onUnreadCountChange) {
        onUnreadCountChange(0);
      }
    } catch (err) {
      alert("Unable to mark all notifications as read.");
    }
  };

  const getIcon = (type) => {
    if (type === "like") return <Heart size={19} />;
    if (type === "comment") return <MessageCircle size={19} />;
    return <UserPlus size={19} />;
  };

  const getTime = (date) => {
    const time = new Date(date);
    return time.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  return (
    <div className="notifications-page">
      <div className="notifications-heading">
        <div>
          <h2>Notifications</h2>
          <p>Stay updated with your Connectly activity.</p>
        </div>

        {unreadCount > 0 && (
          <button
            className="mark-all-button"
            onClick={markAllAsRead}
          >
            <CheckCheck size={17} />
            Mark all as read
          </button>
        )}
      </div>

      {unreadCount > 0 && (
        <div className="notification-summary">
          You have {unreadCount} unread notification
          {unreadCount !== 1 ? "s" : ""}.
        </div>
      )}

      {loading ? (
        <div className="notification-message">Loading notifications...</div>
      ) : error ? (
        <div className="notification-message error">{error}</div>
      ) : notifications.length === 0 ? (
        <div className="notification-empty">
          <div className="empty-icon">
            <Bell size={30} />
          </div>
          <h3>You're all caught up!</h3>
          <p>When someone likes, comments, or follows you, you'll see it here.</p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((item) => (
            <div
              className={`notification-item ${!item.is_read ? "unread" : ""}`}
              key={item.id}
            >
              <div className="notification-avatar">
                {item.profile_image ? (
                  <img
                    src={`http://localhost:5000${item.profile_image}`}
                    alt={item.full_name}
                  />
                ) : (
                  <div className="notification-avatar-fallback">
                    {item.full_name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
              </div>

              <div className="notification-icon">
                {getIcon(item.type)}
              </div>

              <div className="notification-content">
                <p>{item.message}</p>
                <span>{getTime(item.created_at)}</span>
              </div>

              {!item.is_read && (
                <button
                  className="mark-read-button"
                  onClick={() => markAsRead(item.id)}
                >
                  Mark as read
                </button>
              )}

              {!item.is_read && (
                <span className="unread-dot"></span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
