
import { useState, useEffect } from "react";
import {
  Home, Search, Compass, Heart, MessageCircle, PlusSquare,
  User, Settings, LogOut, Menu, X, Image, Send, Bookmark,
  MoreHorizontal, Bell
} from "lucide-react";

import Auth from "./Auth";
import Profile from "./Profile";
import Discover from "./Discover";
import Notifications from "./Notifications";
import Messages from "./Messages";
import SearchPage from "./SearchPage";
import SettingsPage from "./SettingsPage";
import API from "./api";
import "./App.css";

function App() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("connectly_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [activeComments, setActiveComments] = useState(null);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postError, setPostError] = useState("");
  const [activeTab, setActiveTab] = useState("Home");
  const [showCreate, setShowCreate] = useState(false);
  const [caption, setCaption] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setPosts([]);
      setLoadingPosts(false);
      return;
    }

    const fetchPosts = async () => {
      try {
        setLoadingPosts(true);
        setPostError("");

        const response = await API.get("/posts");

        const formattedPosts = response.data.posts.map((post) => ({
          id: post.id,
          name: post.full_name,
          username: post.username,
          avatar: post.profile_image
            ? `http://localhost:5000${post.profile_image}`
            : "https://i.pravatar.cc/100?img=12",
          image: `http://localhost:5000${post.image_url}`,
          caption: post.caption || "",
          likes: Number(post.likes_count),
          comments: Number(post.comments_count),
          time: new Date(post.created_at).toLocaleString(),
          isLiked: Boolean(post.is_liked)
        }));

        setPosts(formattedPosts);
      } catch (error) {
        setPostError(
          error.response?.data?.message || "Unable to load posts."
        );
      } finally {
        setLoadingPosts(false);
      }
    };

    fetchPosts();
  }, [user]);

  const handleLogin = (data) => {
    setUser(data.user);
  };

  const handleLogout = () => {
    localStorage.removeItem("connectly_token");
    localStorage.removeItem("connectly_user");
    setUser(null);
    setActiveTab("Home");
    setUnreadCount(0);
    setIsMobileMenuOpen(false);
  };

  const handleProfileUpdate = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("connectly_user", JSON.stringify(updatedUser));
  };

  const handleLike = async (postId) => {
    try {
      const response = await API.post(`/posts/${postId}/like`);
      const isLiked = Boolean(response.data.is_liked);

      setPosts((previousPosts) =>
        previousPosts.map((post) =>
          post.id === postId
            ? {
                ...post,
                isLiked,
                likes: post.likes + (isLiked ? 1 : -1)
              }
            : post
        )
      );
    } catch (error) {
      alert(error.response?.data?.message || "Unable to like this post.");
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();

    if (!caption.trim() || !selectedImage) {
      alert("Please add a caption and select an image.");
      return;
    }

    const formData = new FormData();
    formData.append("caption", caption);
    formData.append("image", selectedImage);

    try {
      setUploading(true);
      await API.post("/posts", formData);

      const response = await API.get("/posts");

      const formattedPosts = response.data.posts.map((post) => ({
        id: post.id,
        name: post.full_name,
        username: post.username,
        avatar: post.profile_image
          ? `http://localhost:5000${post.profile_image}`
          : "https://i.pravatar.cc/100?img=12",
        image: `http://localhost:5000${post.image_url}`,
        caption: post.caption || "",
        likes: Number(post.likes_count),
        comments: Number(post.comments_count),
        time: new Date(post.created_at).toLocaleString(),
        isLiked: Boolean(post.is_liked)
      }));

      setPosts(formattedPosts);
      setCaption("");
      setSelectedImage(null);
      setShowCreate(false);
      alert("Post published successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to publish post.");
    } finally {
      setUploading(false);
    }
  };

  const handleLoadComments = async (postId) => {
    if (activeComments === postId) {
      setActiveComments(null);
      return;
    }

    try {
      const response = await API.get(`/posts/${postId}/comments`);

      setComments((previous) => ({
        ...previous,
        [postId]: response.data.comments
      }));

      setActiveComments(postId);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to load comments.");
    }
  };

  const handleAddComment = async (postId) => {
    const commentText = commentInputs[postId]?.trim();
    if (!commentText) return;

    try {
      await API.post(`/posts/${postId}/comments`, {
        comment_text: commentText
      });

      const response = await API.get(`/posts/${postId}/comments`);

      setComments((previous) => ({
        ...previous,
        [postId]: response.data.comments
      }));

      setCommentInputs((previous) => ({
        ...previous,
        [postId]: ""
      }));

      setPosts((previousPosts) =>
        previousPosts.map((post) =>
          post.id === postId
            ? { ...post, comments: post.comments + 1 }
            : post
        )
      );
    } catch (error) {
      alert(error.response?.data?.message || "Unable to add comment.");
    }
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  const navigation = [
    { name: "Home", icon: Home },
    { name: "Search", icon: Search },
    { name: "Explore", icon: Compass },
    { name: "Messages", icon: MessageCircle },
    { name: "Notifications", icon: Heart },
    { name: "Create Post", icon: PlusSquare }
  ];

  const stories = [
    {
      name: "Your Story",
      image: user.profile_image
        ? `http://localhost:5000${user.profile_image}`
        : "https://i.pravatar.cc/100?img=12",
      own: true
    },
    { name: "Sophia", image: "https://i.pravatar.cc/100?img=47" },
    { name: "Alex", image: "https://i.pravatar.cc/100?img=11" },
    { name: "Emma", image: "https://i.pravatar.cc/100?img=44" },
    { name: "Daniel", image: "https://i.pravatar.cc/100?img=13" },
    { name: "Olivia", image: "https://i.pravatar.cc/100?img=49" }
  ];

  const suggestions = [
    { name: "Emma Watson", username: "emma.watson", image: "https://i.pravatar.cc/100?img=44" },
    { name: "Daniel Smith", username: "daniel.s", image: "https://i.pravatar.cc/100?img=13" },
    { name: "Olivia Brown", username: "olivia.b", image: "https://i.pravatar.cc/100?img=49" }
  ];

  const handleNavigation = (name) => {
    setActiveTab(name);
    setIsMobileMenuOpen(false);

    if (name === "Create Post") {
      setShowCreate(true);
    }
  };

  const profileImage = user.profile_image
    ? `http://localhost:5000${user.profile_image}`
    : "https://i.pravatar.cc/100?img=12";

  const pageTitle = {
    Home: "Home Feed",
    Search: "Search Connectly",
    Explore: "Discover People",
    Profile: "My Profile",
    Notifications: "Notifications",
    Messages: "Messages",
    Settings: "Settings"
  };

  const pageSubtitle = {
    Home: "See what's happening around you.",
    Search: "Find people and explore community posts.",
    Explore: "Find people and grow your Connectly community.",
    Profile: "Manage your personal information.",
    Notifications: "Stay updated with your Connectly activity.",
    Messages: "Connect and chat with your people.",
    Settings: "Manage your account and preferences."
  };

  return (
    <div className="app-layout">
      <aside className={`sidebar ${isMobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">C</div>
          <span>connectly</span>
        </div>

        <button
          className="mobile-menu"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${activeTab === item.name ? "active" : ""}`}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={21} />
                <span>{item.name}</span>

                {item.name === "Notifications" && unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
            className={`nav-item ${activeTab === "Profile" ? "active" : ""}`}
            onClick={() => handleNavigation("Profile")}
          >
            <User size={21} />
            <span>Profile</span>
          </button>

          <button
            className={`nav-item ${activeTab === "Settings" ? "active" : ""}`}
            onClick={() => handleNavigation("Settings")}
          >
            <Settings size={21} />
            <span>Settings</span>
          </button>

          <button className="nav-item" onClick={handleLogout}>
            <LogOut size={21} />
            <span>Log out</span>
          </button>

          <div className="sidebar-profile">
            <img src={profileImage} alt="Profile" />
            <div>
              <strong>{user.full_name}</strong>
              <span>@{user.username}</span>
            </div>
            <MoreHorizontal size={20} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{pageTitle[activeTab] || activeTab}</h2>
            <p>{pageSubtitle[activeTab] || "Welcome to Connectly."}</p>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-button"
              onClick={() => setActiveTab("Search")}
            >
              <Search size={20} />
            </button>

            <button
              className="icon-button"
              onClick={() => setActiveTab("Notifications")}
            >
              <Bell size={20} />
            </button>

            <img src={profileImage} alt="User" />
          </div>
        </header>

        {activeTab === "Profile" ? (
          <div className="feed-container">
            <Profile user={user} onProfileUpdate={handleProfileUpdate} />
          </div>
        ) : activeTab === "Search" ? (
          <div className="feed-container">
            <SearchPage />
          </div>
        ) : activeTab === "Settings" ? (
          <div className="feed-container">
            <SettingsPage
              user={user}
              onNavigate={setActiveTab}
              onLogout={handleLogout}
            />
          </div>
        ) : activeTab === "Explore" ? (
          <div className="feed-container">
            <Discover />
          </div>
        ) : activeTab === "Notifications" ? (
          <div className="feed-container">
            <Notifications onUnreadCountChange={setUnreadCount} />
          </div>
        ) : activeTab === "Messages" ? (
          <div className="feed-container">
            <Messages />
          </div>
        ) : activeTab === "Home" ? (
          <div className="feed-container">
            <section className="stories-section">
              <div className="section-heading">
                <h3>Stories</h3>
                <span>See all</span>
              </div>

              <div className="stories-list">
                {stories.map((story) => (
                  <div className="story" key={story.name}>
                    <div className={`story-ring ${story.own ? "own-story" : ""}`}>
                      <img src={story.image} alt={story.name} />
                      {story.own && <span className="story-plus">+</span>}
                    </div>
                    <span>{story.own ? "Your Story" : story.name}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="create-post-card">
              <img src={profileImage} alt="User" />
              <button onClick={() => setShowCreate(true)}>
                What's on your mind?
              </button>
              <button
                className="create-image-button"
                onClick={() => setShowCreate(true)}
              >
                <Image size={20} />
                <span>Photo</span>
              </button>
            </section>

            <section className="posts-section">
              {loadingPosts && <p>Loading posts...</p>}
              {postError && <p>{postError}</p>}

              {!loadingPosts && !postError && posts.length === 0 && (
                <p>No posts yet. Be the first to share something!</p>
              )}

              {posts.map((post) => (
                <article className="post-card" key={post.id}>
                  <div className="post-header">
                    <div className="post-user">
                      <img src={post.avatar} alt={post.name} />
                      <div>
                        <strong>{post.name}</strong>
                        <span>@{post.username} · {post.time}</span>
                      </div>
                    </div>

                    <button className="icon-button">
                      <MoreHorizontal size={22} />
                    </button>
                  </div>

                  <p className="post-caption">{post.caption}</p>
                  <img className="post-image" src={post.image} alt="Post" />

                  <div className="post-actions">
                    <div className="post-action-group">
                      <button
                        className={post.isLiked ? "liked" : ""}
                        onClick={() => handleLike(post.id)}
                      >
                        <Heart
                          size={22}
                          fill={post.isLiked ? "currentColor" : "none"}
                        />
                      </button>

                      <span>{post.likes}</span>

                      <button onClick={() => handleLoadComments(post.id)}>
                        <MessageCircle size={22} />
                      </button>

                      <span>{post.comments}</span>

                      <button>
                        <Send size={21} />
                      </button>
                    </div>

                    <button>
                      <Bookmark size={22} />
                    </button>
                  </div>

                  <div className="post-footer">
                    <strong>{post.likes} likes</strong>

                    <button
                      className="view-comments-button"
                      onClick={() => handleLoadComments(post.id)}
                    >
                      {activeComments === post.id
                        ? "Hide comments"
                        : `View all ${post.comments} comments`}
                    </button>
                  </div>

                  {activeComments === post.id && (
                    <div className="comments-section">
                      <div className="comments-list">
                        {(comments[post.id] || []).map((comment) => (
                          <div className="comment-item" key={comment.id}>
                            <strong>@{comment.username}</strong>
                            <span>{comment.comment_text}</span>
                          </div>
                        ))}

                        {comments[post.id]?.length === 0 && (
                          <p>No comments yet. Be the first!</p>
                        )}
                      </div>

                      <div className="comment-input">
                        <input
                          type="text"
                          placeholder="Write a comment..."
                          value={commentInputs[post.id] || ""}
                          onChange={(e) =>
                            setCommentInputs((previous) => ({
                              ...previous,
                              [post.id]: e.target.value
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleAddComment(post.id);
                            }
                          }}
                        />

                        <button onClick={() => handleAddComment(post.id)}>
                          Post
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </section>
          </div>
        ) : (
          <div className="feed-container">
            <p>This feature is coming soon!</p>
          </div>
        )}
      </main>

      <aside className="right-sidebar">
        <div className="right-heading">
          <h3>Suggested for you</h3>
          <button onClick={() => setActiveTab("Explore")}>See all</button>
        </div>

        <div className="suggestion-list">
          {suggestions.map((person) => (
            <div className="suggestion" key={person.username}>
              <img src={person.image} alt={person.name} />

              <div className="suggestion-info">
                <strong>{person.name}</strong>
                <span>@{person.username}</span>
              </div>

              <button onClick={() => setActiveTab("Explore")}>Follow</button>
            </div>
          ))}
        </div>

        <div className="community-card">
          <div className="community-icon">✦</div>
          <h3>Make connections that matter.</h3>
          <p>Share your moments, discover new people, and stay connected.</p>
        </div>

        <div className="footer-links">
          About · Help · Privacy · Terms
          <p>© 2026 Connectly</p>
        </div>
      </aside>

      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="create-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create a post</h3>
              <button onClick={() => setShowCreate(false)}>
                <X size={22} />
              </button>
            </div>

            <div className="modal-user">
              <img src={profileImage} alt="User" />
              <strong>{user.full_name}</strong>
            </div>

            <form onSubmit={handleCreatePost}>
              <textarea
                placeholder="Write something you'd like to share..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                required
              />

              <div className="modal-upload">
                <Image size={22} />
                <label htmlFor="post-image">Choose a photo</label>
                <input
                  id="post-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedImage(e.target.files[0])}
                  required
                />
              </div>

              {selectedImage && <p>{selectedImage.name}</p>}

              <button
                className="publish-button"
                type="submit"
                disabled={uploading}
              >
                {uploading ? "Publishing..." : "Publish Post"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
