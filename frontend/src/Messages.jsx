
import { useEffect, useState } from "react";
import { Search, Send, MessageCircle, ArrowLeft } from "lucide-react";
import API from "./api";
import "./Messages.css";

function Messages() {
  const [conversations, setConversations] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("connectly_user") || "{}");

  const fetchConversations = async () => {
    try {
      const response = await API.get("/messages/conversations");
      setConversations(response.data.conversations || []);
    } catch (error) {
      console.error("Unable to load conversations:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await API.get("/users/discover");
      setUsers(response.data.users || []);
    } catch (error) {
      console.error("Unable to load users:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await API.get(`/messages/${userId}`);
      setMessages(response.data.messages || []);
      fetchConversations();
    } catch (error) {
      console.error("Unable to load messages:", error);
    }
  };

  useEffect(() => {
    fetchConversations();
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!selectedUser) return;

    fetchMessages(selectedUser.id);

    const interval = setInterval(() => {
      fetchMessages(selectedUser.id);
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedUser]);

  const openConversation = (user) => {
    setSelectedUser(user);
    setMessages([]);
  };

  const sendMessage = async (event) => {
    event.preventDefault();

    if (!messageText.trim() || !selectedUser || sending) return;

    try {
      setSending(true);

      await API.post(`/messages/${selectedUser.id}`, {
        message_text: messageText.trim()
      });

      setMessageText("");
      await fetchMessages(selectedUser.id);
      await fetchConversations();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to send message.");
    } finally {
      setSending(false);
    }
  };

  const filteredUsers = users.filter((user) =>
    `${user.full_name} ${user.username}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const getProfileImage = (user) => {
    if (!user?.profile_image) return null;

    return user.profile_image.startsWith("http")
      ? user.profile_image
      : `http://localhost:5000${user.profile_image}`;
  };

  return (
    <div className="messages-page">
      <div className="messages-heading">
        <div>
          <h2>Messages</h2>
          <p>Connect and chat with your people.</p>
        </div>
      </div>

      <div className="messages-layout">
        <div className={`messages-sidebar ${selectedUser ? "mobile-hidden" : ""}`}>
          <div className="messages-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search people..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <h3>People</h3>

          <div className="conversation-list">
            {loading ? (
              <p className="messages-empty">Loading people...</p>
            ) : filteredUsers.length === 0 ? (
              <p className="messages-empty">No users found.</p>
            ) : (
              filteredUsers.map((user) => {
                const conversation = conversations.find(
                  (item) => item.id === user.id
                );

                return (
                  <button
                    className={`conversation-item ${selectedUser?.id === user.id ? "active" : ""}`}
                    key={user.id}
                    onClick={() => openConversation(user)}
                  >
                    {getProfileImage(user) ? (
                      <img src={getProfileImage(user)} alt="" />
                    ) : (
                      <div className="message-avatar">
                        {user.full_name?.charAt(0)?.toUpperCase()}
                      </div>
                    )}

                    <div className="conversation-info">
                      <strong>{user.full_name}</strong>
                      <span>
                        {conversation?.last_message || `@${user.username}`}
                      </span>
                    </div>

                    {conversation?.unread_count > 0 && (
                      <span className="message-unread">
                        {conversation.unread_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className={`chat-window ${selectedUser ? "mobile-visible" : ""}`}>
          {selectedUser ? (
            <>
              <div className="chat-header">
                <button
                  className="chat-back-button"
                  onClick={() => setSelectedUser(null)}
                >
                  <ArrowLeft size={20} />
                </button>

                {getProfileImage(selectedUser) ? (
                  <img src={getProfileImage(selectedUser)} alt="" />
                ) : (
                  <div className="message-avatar">
                    {selectedUser.full_name?.charAt(0)?.toUpperCase()}
                  </div>
                )}

                <div>
                  <strong>{selectedUser.full_name}</strong>
                  <span>@{selectedUser.username}</span>
                </div>
              </div>

              <div className="chat-messages">
                {messages.length === 0 ? (
                  <div className="chat-empty">
                    <MessageCircle size={38} />
                    <p>Start your conversation!</p>
                    <span>Send your first message below.</span>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`message-bubble ${
                        Number(message.sender_id) === Number(currentUser.id)
                          ? "sent"
                          : "received"
                      }`}
                    >
                      <p>{message.message_text}</p>
                      <span>
                        {new Date(message.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <form className="chat-input" onSubmit={sendMessage}>
                <input
                  type="text"
                  placeholder="Write a message..."
                  value={messageText}
                  onChange={(event) => setMessageText(event.target.value)}
                />
                <button
                  type="submit"
                  disabled={!messageText.trim() || sending}
                >
                  <Send size={18} />
                </button>
              </form>
            </>
          ) : (
            <div className="chat-welcome">
              <div className="chat-welcome-icon">
                <MessageCircle size={42} />
              </div>
              <h3>Your messages</h3>
              <p>Select someone from the list to start chatting.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Messages;
