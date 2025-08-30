import React, { useState } from "react";
import api from "../pages/api";
import "./CreatePost.css";
import { useNavigate } from "react-router-dom";

export default function CreatePost() {
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const navigate = useNavigate();

  const handleCreate = async () => {
    if (!content.trim() && !image) return;
    try {
      const form = new FormData();
      if (content.trim()) form.append("content", content.trim());
      if (image) form.append("image", image);
      await api.post("/posts", form, { headers: { "Content-Type": "multipart/form-data" } });
      navigate("/"); 
    } catch (err) {
      console.error("Create post failed:", err?.response?.status, err?.message);
    }
  };

  return (
    <div className="create-post">
      <h2>Create a Post</h2>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's on your mind?"
      />
      <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
      <button onClick={handleCreate}>Post</button>
    </div>
  );
}
