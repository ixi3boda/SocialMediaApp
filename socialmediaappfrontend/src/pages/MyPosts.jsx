import React, { useEffect, useState } from "react";
import api, { toPublicUrl } from "./api";
import "./MyPosts.css";

export default function MyPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/posts/me", {
        headers: { Authorization: token ? `Bearer ${token}` : "" }
      });
      setPosts(res.data || []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load posts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onDelete(id) {
    if (!confirm("Delete this post?")) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/posts/${id}`, {
        headers: { Authorization: token ? `Bearer ${token}` : "" }
      });
      setPosts(p => p.filter(x => x.id !== id));
    } catch (err) {
      alert("Failed to delete post");
    }
  }

  async function onEdit(id) {
    const content = prompt("New content:");
    if (content == null) return;
    const form = new FormData();
    form.append("content", content);
    try {
      const token = localStorage.getItem("token");
      const res = await api.put(`/posts/${id}`, form, {
        headers: { Authorization: token ? `Bearer ${token}` : "" }
      });
      setPosts(p => p.map(x => x.id === id ? res.data : x));
    } catch (err) {
      alert("Failed to edit post");
    }
  }

  if (loading) return <div className="my-posts"><p>Loading...</p></div>;
  if (error) return <div className="my-posts"><p>{error}</p></div>;

  return (
    <div className="my-posts">
      <h2>My Posts</h2>
      {posts.length === 0 && <p>No posts yet.</p>}
      {posts.map(p => (
        <div key={p.id} className="post-card">
          <div>{p.content}</div>
          {p.imageUrl && <img src={toPublicUrl(p.imageUrl)} alt="post" />}
          <div className="post-actions">
            <button onClick={() => onEdit(p.id)}>Edit</button>
            <button onClick={() => onDelete(p.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
