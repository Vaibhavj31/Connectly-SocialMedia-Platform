
import { useEffect, useState } from "react";
import {
  User,
  Mail,
  AtSign,
  Edit3,
  Save,
  X,
  Camera
} from "lucide-react";
import API from "./api";
import "./Profile.css";

function Profile({ user, onProfileUpdate }) {
  const [profile, setProfile] = useState(user);
  const [fullName, setFullName] = useState(user.full_name || "");
  const [bio, setBio] = useState(user.bio || "");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/users/me");
        setProfile(response.data.user);
        setFullName(response.data.user.full_name || "");
        setBio(response.data.user.bio || "");
      } catch (error) {
        alert(error.response?.data?.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const profileImage = previewImage
    ? previewImage
    : profile.profile_image
      ? `http://localhost:5000${profile.profile_image}`
      : "https://i.pravatar.cc/150?img=12";

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      return;
    }

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handlePhotoUpload = async () => {
    if (!selectedImage) {
      alert("Please select a profile picture first.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("profileImage", selectedImage);

      const response = await API.put("/users/me/photo", formData);

      const updatedUser = {
        ...profile,
        profile_image: response.data.profile_image
      };

      setProfile(updatedUser);
      onProfileUpdate(updatedUser);

      setSelectedImage(null);
      setPreviewImage("");

      alert("Profile picture updated successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to upload profile picture.");
    }
  };

  const handleSave = async () => {
    if (!fullName.trim()) {
      alert("Full name is required.");
      return;
    }

    try {
      setSaving(true);

      await API.put("/users/me", {
        full_name: fullName,
        bio: bio
      });

      const updatedUser = {
        ...profile,
        full_name: fullName.trim(),
        bio
      };

      setProfile(updatedUser);
      onProfileUpdate(updatedUser);
      setEditing(false);

      alert("Profile updated successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <h2>My Profile</h2>
          <p>Manage your personal information.</p>
        </div>

        {!editing ? (
          <button
            className="profile-edit-button"
            onClick={() => setEditing(true)}
          >
            <Edit3 size={17} />
            Edit Profile
          </button>
        ) : (
          <button
            className="profile-cancel-button"
            onClick={() => {
              setFullName(profile.full_name || "");
              setBio(profile.bio || "");
              setEditing(false);
            }}
          >
            <X size={17} />
            Cancel
          </button>
        )}
      </div>

      <div className="profile-card">
        <div className="profile-cover"></div>

        <div className="profile-main">
          <div className="profile-avatar-wrapper">
            <img
              className="profile-avatar"
              src={profileImage}
              alt="Profile"
            />

            <label className="profile-photo-button" title="Choose profile picture">
              <Camera size={17} />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
            </label>
          </div>

          <div className="profile-details">
            <h2>{profile.full_name}</h2>
            <span>@{profile.username}</span>
            <p>{profile.bio || "No bio added yet."}</p>
          </div>
        </div>

        {selectedImage && (
          <div className="profile-upload-actions">
            <span>New profile picture selected</span>
            <button
              className="profile-save-button"
              onClick={handlePhotoUpload}
            >
              <Camera size={17} />
              Upload Picture
            </button>
            <button
              className="profile-cancel-button"
              onClick={() => {
                setSelectedImage(null);
                setPreviewImage("");
              }}
            >
              Cancel
            </button>
          </div>
        )}

        <div className="profile-information">
          <h3>Personal Information</h3>

          <div className="profile-field">
            <label>
              <User size={17} />
              Full Name
            </label>

            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={!editing}
              placeholder="Enter your full name"
            />
          </div>

          <div className="profile-field">
            <label>
              <AtSign size={17} />
              Username
            </label>

            <input
              type="text"
              value={profile.username || ""}
              disabled
            />
          </div>

          <div className="profile-field">
            <label>
              <Mail size={17} />
              Email Address
            </label>

            <input
              type="email"
              value={profile.email || ""}
              disabled
            />
          </div>

          <div className="profile-field">
            <label>Bio</label>

            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              disabled={!editing}
              placeholder="Tell people something about yourself..."
              maxLength={500}
            />
            <span className="bio-count">{bio.length}/500</span>
          </div>

          {editing && (
            <button
              className="profile-save-button"
              onClick={handleSave}
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
