import React, { useState } from "react";
import api, { toPublicUrl, defaultProfilePic } from "../pages/api";
import "./Post.css";

export default function Post({ post, refreshPosts }) {
  const [comment, setComment] = useState("");

  const handleLike = async () => {
    try {
      await api.post(`/posts/${post.id}/like`, null);
      refreshPosts();
    } catch (err) {
      console.error("Like failed:", err?.response?.status, err?.message);
    }
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    try {
      await api.post(`/posts/${post.id}/comment`, comment, {
        headers: { "Content-Type": "text/plain" },
      });
      refreshPosts();
      setComment("");
    } catch (err) {
      console.error("Comment failed:", err?.response?.status, err?.message);
    }
  };


  return (
    <div className="post">
      <div className="post-header">
        <img
          src={post.authorProfilePicUrl ? toPublicUrl(post.authorProfilePicUrl) : defaultProfilePic}
          alt={post.authorUsername || "User"}
          className="profile-pic"
        />
        <div className="post-info">
          <h4>{post.authorUsername}</h4>
          <span>{new Date(post.createdAt).toLocaleString()}</span>
        </div>
      </div>

      <div className="post-content">
        <p>{post.content}</p>
        {post.imageUrl && (
          <img src={toPublicUrl(post.imageUrl)} alt="Post" className="post-image" />
        )}
      </div>

      <div className="post-actions">
        <button onClick={handleLike}>
          Like ({post.likesCount ?? (post.likes ? post.likes.length : 0)})
        </button>
        <button
          onClick={() =>
            document.getElementById(`comment-input-${post.id}`)?.focus()
          }
        >
          Comment
        </button>
      </div>

      <div className="comments">
        {post.comments && post.comments.length > 0 ? (
          post.comments.map((c, i) => (
            <div key={i} className="comment">
              <img
                src={c.authorProfilePicUrl ? toPublicUrl(c.authorProfilePicUrl) : defaultProfilePic}
                alt={c.authorUsername || "User"}
                className="comment-profile-pic"
              />
              <div className="comment-body">
                <strong>{c.authorUsername}</strong>
                <p>{c.content}</p>
                <span className="comment-date">
                  {new Date(c.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))
        ) : (
          <p className="no-comments">No comments yet</p>
        )}
      </div>

      <div className="comment-input">
        <input
          id={`comment-input-${post.id}`}
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write a comment..."
        />
        <button onClick={handleComment}>Comment</button>
      </div>
    </div>
  );
}
