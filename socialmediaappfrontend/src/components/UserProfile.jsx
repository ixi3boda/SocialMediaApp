import React from "react";
import { useAuth } from "../context/AuthContext";
import { toPublicUrl, defaultProfilePic } from "../pages/api";
import "./UserProfile.css";
import { useNavigate } from "react-router-dom";

export default function UserProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return <div>Loading...</div>;

  const profilePicSrc = user.profilePicUrl
    ? toPublicUrl(user.profilePicUrl)
    : defaultProfilePic;

  return (
    <div className="user-profile">
      <img
        src={profilePicSrc}
        alt={user.username || "User"}
        className="profile-pic"
      />
      <h3>{user.username || "Anonymous"}</h3>
      <p>{user.bio || "No bio available"}</p>
      <button onClick={() => navigate("/create-post")}>Create Post</button>
    </div>
  );
}
