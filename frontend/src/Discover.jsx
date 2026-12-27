
import { useEffect, useState } from "react";
import { Users, UserPlus, UserCheck, Search } from "lucide-react";
import API from "./api";
import "./Discover.css";

function Discover() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [followLoading, setFollowLoading] = useState(null);

  const fetchUsers = async () => {
    try {
      const response = await API.get("/users/discover");
      setUsers(response.data.users);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleFollow = async (userId) => {
    try {
      setFollowLoading(userId);

      const response = await API.post(`/follow/${userId}`);

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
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

  const filteredUsers = users.filter((user) =>
    `${user.full_name} ${user.username}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="discover-loading">Discovering people...</div>;
  }

  return (
    <div className="discover-page">
      <div className="discover-heading">
        <div>
          <h2>Discover People</h2>
          <p>Find people and grow your Connectly community.</p>
        </div>

        <div className="discover-icon">
          <Users size={24} />
        </div>
      </div>

      <div className="discover-search">
        <Search size={19} />
        <input
          type="text"
          placeholder="Search by name or username..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="discover-results">
        <h3>People You May Know</h3>
        <span>{filteredUsers.length} people</span>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="discover-empty">
          <Users size={35} />
          <h3>No people found</h3>
          <p>Try searching with another name or username.</p>
        </div>
      ) : (
        <div className="discover-grid">
          {filteredUsers.map((user) => (
            <div className="discover-card" key={user.id}>
              <div className="discover-card-cover"></div>

              <img
                className="discover-avatar"
                src={
                  user.profile_image
                    ? `http://localhost:5000${user.profile_image}`
                    : `https://i.pravatar.cc/150?u=${user.username}`
                }
                alt={user.full_name}
              />

              <div className="discover-user-info">
                <h3>{user.full_name}</h3>
                <span>@{user.username}</span>
                <p>{user.bio || "No bio added yet."}</p>
              </div>

              <div className="discover-followers">
                <Users size={16} />
                {user.followers_count} followers
              </div>

              <button
                className={
                  Number(user.is_following)
                    ? "discover-following-button"
                    : "discover-follow-button"
                }
                onClick={() => handleFollow(user.id)}
                disabled={followLoading === user.id}
              >
                {followLoading === user.id ? (
                  "Please wait..."
                ) : Number(user.is_following) ? (
                  <>
                    <UserCheck size={17} />
                    Following
                  </>
                ) : (
                  <>
                    <UserPlus size={17} />
                    Follow
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Discover;
