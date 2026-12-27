
import { useEffect, useMemo, useState } from "react";
import { Search, Users, Image, UserPlus, UserCheck } from "lucide-react";
import API from "./api";
import "./SearchPage.css";

function SearchPage() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userResponse, postResponse] = await Promise.all([
          API.get("/users/discover"),
          API.get("/posts")
        ]);

        setUsers(userResponse.data.users || []);
        setPosts(postResponse.data.posts || []);
      } catch (error) {
        console.error("Search loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) =>
      `${user.full_name} ${user.username}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [users, query]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) =>
      `${post.caption || ""} ${post.full_name || ""} ${post.username || ""}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [posts, query]);

  const getImage = (path) => {
    if (!path) return null;
    return path.startsWith("http")
      ? path
      : `http://localhost:5000${path}`;
  };

  const handleFollow = async (userId) => {
    try {
      setFollowLoading(userId);

      const response = await API.post(`/follow/${userId}`);

      setUsers((previous) =>
        previous.map((user) =>
          user.id === userId
            ? {
                ...user,
                is_following: response.data.is_following,
                followers_count: response.data.is_following
                  ? Number(user.followers_count) + 1
                  : Number(user.followers_count) - 1
              }
            : user
        )
      );
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update follow status.");
    } finally {
      setFollowLoading(null);
    }
  };

  return (
    <div className="search-page">
      <div className="search-page-heading">
        <div>
          <h2>Search Connectly</h2>
          <p>Discover people and explore posts from the community.</p>
        </div>
      </div>

      <div className="search-main-box">
        <Search size={21} />
        <input
          type="text"
          placeholder="Search people, usernames or posts..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button onClick={() => setQuery("")}>Clear</button>
        )}
      </div>

      <div className="search-filters">
        {["All", "People", "Posts"].map((filter) => (
          <button
            key={filter}
            className={activeFilter === filter ? "selected" : ""}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="search-empty">Searching Connectly...</div>
      ) : (
        <>
          {(activeFilter === "All" || activeFilter === "People") && (
            <section className="search-section">
              <div className="search-section-heading">
                <h3><Users size={19} /> People</h3>
                <span>{filteredUsers.length} results</span>
              </div>

              {filteredUsers.length === 0 ? (
                <p className="search-empty">
                  No matching people found.
                </p>
              ) : (
                <div className="search-people-grid">
                  {filteredUsers.map((user) => (
                    <div className="search-person-card" key={user.id}>
                      {getImage(user.profile_image) ? (
                        <img
                          className="search-person-avatar"
                          src={getImage(user.profile_image)}
                          alt={user.full_name}
                        />
                      ) : (
                        <div className="search-person-avatar search-avatar-fallback">
                          {user.full_name?.charAt(0)?.toUpperCase()}
                        </div>
                      )}

                      <h4>{user.full_name}</h4>
                      <span>@{user.username}</span>
                      <p>{user.bio || "No bio added yet."}</p>

                      <button
                        className={Number(user.is_following) ? "search-following" : "search-follow"}
                        onClick={() => handleFollow(user.id)}
                        disabled={followLoading === user.id}
                      >
                        {followLoading === user.id
                          ? "Please wait..."
                          : Number(user.is_following)
                            ? <><UserCheck size={16} /> Following</>
                            : <><UserPlus size={16} /> Follow</>}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {(activeFilter === "All" || activeFilter === "Posts") && (
            <section className="search-section">
              <div className="search-section-heading">
                <h3><Image size={19} /> Posts</h3>
                <span>{filteredPosts.length} results</span>
              </div>

              {filteredPosts.length === 0 ? (
                <p className="search-empty">No matching posts found.</p>
              ) : (
                <div className="search-post-grid">
                  {filteredPosts.map((post) => (
                    <article className="search-post-card" key={post.id}>
                      <img
                        className="search-post-image"
                        src={getImage(post.image_url)}
                        alt="Post"
                      />
                      <div className="search-post-info">
                        <strong>{post.full_name}</strong>
                        <span>@{post.username}</span>
                        <p>{post.caption || "No caption"}</p>
                        <small>♥ {post.likes_count} likes</small>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {query.trim() && filteredUsers.length === 0 && filteredPosts.length === 0 && (
            <div className="search-no-results">
              <Search size={35} />
              <h3>No results found</h3>
              <p>Try searching with another name or keyword.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default SearchPage;
