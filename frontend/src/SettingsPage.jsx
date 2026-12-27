
import {
  User, Mail, AtSign, ShieldCheck, LogOut, Edit3,
  Info, ChevronRight
} from "lucide-react";
import "./SettingsPage.css";

function SettingsPage({ user, onNavigate, onLogout }) {
  return (
    <div className="settings-page">
      <div className="settings-heading">
        <h2>Settings</h2>
        <p>Manage your account and Connectly preferences.</p>
      </div>

      <div className="settings-profile-card">
        <div className="settings-avatar">
          {user?.profile_image ? (
            <img
              src={
                user.profile_image.startsWith("http")
                  ? user.profile_image
                  : `http://localhost:5000${user.profile_image}`
              }
              alt="Profile"
            />
          ) : (
            <User size={32} />
          )}
        </div>

        <div className="settings-profile-info">
          <h3>{user?.full_name}</h3>
          <span>@{user?.username}</span>
          <p>{user?.email}</p>
        </div>

        <button
          className="settings-edit-button"
          onClick={() => onNavigate("Profile")}
        >
          <Edit3 size={16} />
          Edit Profile
        </button>
      </div>

      <section className="settings-section">
        <h3>Account Information</h3>

        <div className="settings-option">
          <div className="settings-option-icon"><User size={19} /></div>
          <div className="settings-option-content">
            <strong>Full Name</strong>
            <span>{user?.full_name || "Not available"}</span>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-icon"><AtSign size={19} /></div>
          <div className="settings-option-content">
            <strong>Username</strong>
            <span>@{user?.username || "Not available"}</span>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-icon"><Mail size={19} /></div>
          <div className="settings-option-content">
            <strong>Email Address</strong>
            <span>{user?.email || "Not available"}</span>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <h3>Account Management</h3>

        <button
          className="settings-action"
          onClick={() => onNavigate("Profile")}
        >
          <div className="settings-option-icon"><Edit3 size={19} /></div>
          <div className="settings-option-content">
            <strong>Edit your profile</strong>
            <span>Update your name, bio and profile picture.</span>
          </div>
          <ChevronRight size={19} />
        </button>

        <div className="settings-option">
          <div className="settings-option-icon"><ShieldCheck size={19} /></div>
          <div className="settings-option-content">
            <strong>Account Security</strong>
            <span>Your account is protected with login authentication.</span>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <h3>About Connectly</h3>

        <div className="settings-option">
          <div className="settings-option-icon"><Info size={19} /></div>
          <div className="settings-option-content">
            <strong>Connectly Social Media</strong>
            <span>Connect • Share • Discover</span>
            <small>Version 1.0.0</small>
          </div>
        </div>
      </section>

      <button className="settings-logout-button" onClick={onLogout}>
        <LogOut size={19} />
        Log Out
      </button>
    </div>
  );
}

export default SettingsPage;
