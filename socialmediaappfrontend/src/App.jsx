import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import { AuthProvider, useAuth } from "./context/AuthContext";
import CreatePost from "./pages/CreatePost";
import Search from "./pages/Search";
import Friends from "./pages/Friends";
import ProfilePage from "./pages/ProfilePage";
import MyPosts from "./pages/MyPosts"

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected route */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />

          {/* Redirect unknown paths */}
          <Route path="*" element={<Navigate to="/" />} />
          <Route path="/create-post" element={<CreatePost />} />
          <Route path="/search" element={<Search />} />
          <Route path = "/friends" element = {<Friends />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path= "/my-posts" element={<MyPosts />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
