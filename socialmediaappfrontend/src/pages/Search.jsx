
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { toPublicUrl, defaultProfilePic } from "../pages/api";
import "./Search.css";

export default function Search({ onSelectUser }) {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [friends, setFriends] = useState([]);
 
  useEffect(() => {
    if (!user) return;
    const fetchFriends = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:8080/api/users/friends", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFriends(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to fetch friends:", err);
      }
    };
    fetchFriends();
  }, [user]);

  const isFriend = (email) => friends.some((f) => f.email === email);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `http://localhost:8080/api/users/search?q=${query}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setResults(res.data.filter((u) => u.email !== user?.email));
      } catch (err) {
        console.error("Search failed:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300); 

    return () => clearTimeout(delayDebounceFn);
  }, [query, user]);

  const handleAddFriend = async (friendEmail) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(`http://localhost:8080/api/users/add-friend/${friendEmail}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFriends((prev) => [...prev, { email: friendEmail }]);
    } catch (err) {
      console.error("Failed to add friend:", err);
    }
  };

  const handleUnfriend = async (friendEmail) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(`http://localhost:8080/api/users/unfriend/${friendEmail}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFriends((prev) => prev.filter((f) => f.email !== friendEmail));
    } catch (err) {
      console.error("Failed to unfriend:", err);
    }
  };

  const handleMessage = (friend) => {
    if (onSelectUser) onSelectUser(friend);
  };


  return (
    <div className="search-container">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search users..."
        className="search-input"
      />

      {loading && <p>Searching...</p>}

      <div className="search-results">
        {results.length === 0 && query && !loading ? (
          <p className="no-results">No users found.</p>
        ) : (
          results.map((user) => (
            <div key={user.email} className="search-card">
              <img
                src={user.profilePicUrl ? toPublicUrl(user.profilePicUrl) : defaultProfilePic}
                alt={user.username}
                className="search-avatar"
              />
              <div className="search-info">
                <h4>{user.username}</h4>
                <p>{user.email}</p>
              </div>
              <div className="user-actions">
                {isFriend(user.email) ? (
                  <>
                    <button className="btn text-btn" onClick={() => handleMessage(user)}>
                      Message
                    </button>
                    <button className="btn unfriend-btn" onClick={() => handleUnfriend(user.email)}>
                      Unfriend
                    </button>
                  </>
                ) : (
                  <button className="btn add-btn" onClick={() => handleAddFriend(user.email)}>
                    Add Friend
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
