import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { toPublicUrl, defaultProfilePic } from "../pages/api";
import api from "../pages/api";
import "./ProfilePage.css";

export default function ProfilePage() {
  const { user, updateProfile, refreshMe } = useAuth();

  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(
    user?.profilePicUrl ? toPublicUrl(user.profilePicUrl) : defaultProfilePic
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setBio(user.bio || "");
      setPreview(user.profilePicUrl ? toPublicUrl(user.profilePicUrl) : defaultProfilePic);
    }
  }, [user]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    setAvatar(file || null);
    setPreview(file ? URL.createObjectURL(file) : defaultProfilePic);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("bio", bio);
      if (avatar) formData.append("avatar", avatar);

      await api.put("/users/me", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const updatedUser = await refreshMe();

      setPreview(updatedUser.profilePicUrl ? toPublicUrl(updatedUser.profilePicUrl) : defaultProfilePic);

      setMessage("Profile updated!");
      setAvatar(null);
    } catch (err) {
      setMessage(err?.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <h2>My Profile</h2>

      <div className="profile-card">
        <div className="avatar-section">
          <img
            src={preview || defaultProfilePic}
            alt={user?.username || "User"}
            className="profile-avatar"
          />
          <input type="file" accept="image/*" onChange={handleAvatarChange} />
        </div>

        <form className="profile-form" onSubmit={handleSubmit}>
          <label>
            Username:
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>

          <label>
            Bio:
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>

          {message && <p className="message">{message}</p>}
        </form>
      </div>
    </div>
  );
}
