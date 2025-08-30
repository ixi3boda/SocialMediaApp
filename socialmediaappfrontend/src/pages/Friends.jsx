
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Friends.css";

export default function Friends({ onSelectUser }) {
  const { user, loading: authLoading } = useAuth();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchFriends = async () => {
      try {
        const token = localStorage.getItem("token");
        const friendsRes = await axios.get(
          "http://localhost:8080/api/users/friends",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setFriends(Array.isArray(friendsRes.data) ? friendsRes.data : []);
      } catch (err) {
        console.error("Failed to fetch friends", err);
        setError("Failed to fetch friends.");
        setFriends([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFriends();
  }, [user]);

  const handleUnfriend = async (friendEmail) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:8080/api/users/unfriend/${friendEmail}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFriends((prev) => prev.filter((f) => f.email !== friendEmail));
    } catch (err) {
      console.error("Error removing friend", err);
      setError("Failed to remove friend.");
    }
  };

  if (authLoading || loading) return <div className="friends-container">Loading friends...</div>;
  if (!user) return <div className="friends-container">Please log in</div>;
  if (error) return <div className="friends-container">Error: {error}</div>;

  return (
    <div className="friends-container">
      <h2>Your Friends</h2>
      {friends.length === 0 ? (
        <p className="no-friends">You haven’t added any friends yet.</p>
      ) : (
        <ul className="user-list">
          {friends.map((friend) => (
            <li key={friend.email} className="user-item">
              <div className="user-info">
                <img
                  src={friend.profilePicUrl || "/default-avatar.png"}
                  alt={friend.username}
                  className="user-avatar"
                />
                <div>
                  <p className="username">{friend.username}</p>
                </div>
              </div>
              <div className="user-actions">
                <button
                  className="btn text-btn"
                  onClick={() => onSelectUser(friend)}
                >
                  Message
                </button>
                <button
                  className="btn unfriend-btn"
                  onClick={() => handleUnfriend(friend.email)}
                >
                  Unfriend
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
