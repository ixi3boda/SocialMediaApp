import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar({ onSelectUser }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const dropdownRef = useRef(null);
  const profileRef = useRef(null);

 
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const debounce = setTimeout(async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `http://localhost:8080/api/users/search?q=${query}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setResults(res.data.filter((u) => u.email !== user?.email));
      } catch (err) {
        console.error(err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);


    return () => clearTimeout(debounce);
  }, [query, user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setResults([]);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="navbar">
      {/* Left: Logo */}
      <div className="navbar-left">
        <span className="nav-logo" onClick={() => navigate("/")}>
          MySocialApp
        </span>
      </div>

      {/* Middle: Search */}
      <div className="navbar-middle" ref={dropdownRef}>
        <input
          type="text"
          className="search-input"
          placeholder="Search users..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {loading && <div className="search-loading">Searching...</div>}

        {results.length > 0 && (
          <div className="search-dropdown">
            {results.map((u) => (
              <div
                key={u.email}
                className="search-card"
                onClick={() => {
                  if (onSelectUser) onSelectUser(u);
                  setQuery("");
                  setResults([]);
                }}
              >
                <img
                  src={u.profilePicUrl || "/default-avatar.png"}
                  alt={u.username}
                  className="search-avatar"
                />
                <div className="search-info">
                  <h4>{u.username}</h4>
                  <p>{u.email}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Navigation & Profile */}
      <div className="navbar-right">
        <span className="nav-link" onClick={() => navigate("/")}>
          Home
        </span>
        <span className="nav-link" onClick={() => navigate("/friends")}>
          Friends
        </span>
        <span className="nav-link" onClick={() => navigate("/my-posts")}>
          My Posts
        </span>

        {/* Profile */}
        {user && (
          <div className="profile-container" ref={profileRef}>
            <img
              src={user.profilePicUrl || "/default-avatar.png"}
              alt={user.username}
              className="profile-avatar"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
            />
            {showProfileMenu && (
              <div className="profile-dropdown">
                <div className="profile-item" onClick={() => navigate("/profile")}>
                  View Profile
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
