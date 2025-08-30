import React, { useEffect, useState } from "react";
import axios from "axios";
import api from "../pages/api";
import { useAuth } from "../context/AuthContext";
import "./Chat.css";

const Chat = ({ user, friend, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    if (friend) {
      fetchMessages();
    }
  }, [friend]);

  const fetchMessages = async () => {
  const res = await api.get(`/messages/chat/${friend.email}`);
  setMessages(res.data || []);
  };

  const handleSend = async () => {
   if (!newMessage.trim()) return;
   await api.post(`/messages/send/${friend.email}`, newMessage, {
     headers: { "Content-Type": "text/plain" },
   });
   setNewMessage("");
   await fetchMessages();
 };

  if (!friend) return null;

  return (
    <div className="chat-container">
      <div className="chat-header">
       Chat with {friend.username}
       <button className="close-btn" onClick={onClose}>×</button>
      </div>
      <div className="chat-messages">
       {messages.map((msg) => (
          <div className={`message ${msg.senderUsername === user.username ? "own-message" : "friend-message"}`}>
             <div className="message-text">{msg.senderUsername}: {msg.content}</div>
            <div className="message-time">{new Date(msg.sentAt).toLocaleString()}</div>
           </div>
         ))}
       </div>
      <div className="chat-input">
        <input
          type="text"
          placeholder="Type your message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
};

export default Chat;
