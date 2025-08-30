import React, { useState } from "react";
import UserProfile from "../components/UserProfile";
import PostList from "../components/PostList";
import Rightbar from "../components/Rightbar";
import Chat from "../components/Chat";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import "./Home.css";

export default function Home() {
  const [selectedUser, setSelectedUser] = useState(null);
  const { user } = useAuth();
  
  const handleSelectUser = (user) => {
    setSelectedUser(user);
  };

  return (
    <div className="home-page">
      <Navbar onSelectUser={handleSelectUser} />

      <div className="home-container">
        <div className="left-sidebar">
          <UserProfile />
        </div>

        <div className="main-content">
          <PostList />
        </div>

        <div className="right-sidebar">
         {selectedUser ? (
           <Chat
            user={user}
           friend={selectedUser}
             onClose={() => setSelectedUser(null)}
           />
        ) : (
           <Rightbar onSelectUser={handleSelectUser} />
        )}
        </div>
      </div>

    </div>
  );
}
