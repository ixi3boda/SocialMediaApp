import React, { useEffect, useState } from "react";
import Post from "./Post";
import api from "../pages/api";
import "./PostList.css";

export default function PostList() {
  const [posts, setPosts] = useState([]);

  const fetchPosts = async () => {
    try {
      const res = await api.get("/posts");
      console.log("Posts response:", res.data);
      setPosts(res.data || []);
    } catch (err) {
      console.error("Failed to fetch posts:", err?.response?.status, err?.message);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <div className="post-list">
      {posts.map((post) => (
        <Post key={post.id} post={post} refreshPosts={fetchPosts} />
      ))}
    </div>
  );
}
