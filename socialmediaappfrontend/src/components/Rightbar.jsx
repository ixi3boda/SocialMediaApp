import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { toPublicUrl, defaultProfilePic } from "../pages/api";
import "./Rightbar.css";

const Rightbar = ({ onSelectUser }) => {
  const { user, loading: authLoading } = useAuth(); 
  const [allUsers, setAllUsers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true); 
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchUsersAndFriends = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token"); 

        const [usersRes, friendsRes] = await Promise.all([
          api.get("/users", { headers: { Authorization: `Bearer ${token}` } }),
          api.get("/users/friends", { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        setAllUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
        setFriends(Array.isArray(friendsRes.data) ? friendsRes.data : []);
      } catch (err) {
        console.error("Error fetching users/friends", err);
        setError("Failed to fetch users/friends.");
        setAllUsers([]);
        setFriends([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUsersAndFriends();
  }, [user]);

  const handleAddFriend = async (friendEmail) => {
    try {
      const token = localStorage.getItem("token");
      await api.post(`/users/add-friend/${friendEmail}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFriends((prev) => [...prev, { email: friendEmail }]);
    } catch (err) {
      console.error("Error adding friend", err);
      setError("Failed to add friend.");
    }
  };

  const handleUnfriend = async (friendEmail) => {
    try {
      const token = localStorage.getItem("token");
      await api.post(`/users/unfriend/${friendEmail}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFriends((prev) => prev.filter((f) => f.email !== friendEmail));
    } catch (err) {
      console.error("Error removing friend", err);
      setError("Failed to remove friend.");
    }
  };

  const isFriend = (email) => friends.some((f) => f.email === email);

  if (authLoading || loading) return <div className="rightbar">Loading...</div>;
  if (!user) return <div className="rightbar">Please log in</div>;
  if (error) return <div className="rightbar">Error: {error}</div>;

  
  return (
    <div className="rightbar">
      <h3>All Users</h3>
      <ul className="user-list">
        {(allUsers || [])
          .filter((u) => u.email !== user.email)
          .map((u) => (
            <li key={u.email} className="user-item">
              <div className="user-info">
                <img
                  src={u.profilePicUrl ? toPublicUrl(u.profilePicUrl) : defaultProfilePic}
                  alt={u.username || "User"}
                  className="user-avatar"
                />
                <div>
                  <p className="username">{u.username}</p>
                </div>
              </div>
              <div className="user-actions">
                {isFriend(u.email) ? (
                  <>
                    <button
                      className="btn text-btn"
                      onClick={() => onSelectUser(u)}
                    >
                      Message
                    </button>
                    <button
                      className="btn unfriend-btn"
                      onClick={() => handleUnfriend(u.email)}
                    >
                      Unfriend
                    </button>
                  </>
                ) : (
                  <button
                    className="btn add-btn"
                    onClick={() => handleAddFriend(u.email)}
                  >
                    Add Friend
                  </button>
                )}
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
};

export default Rightbar;
