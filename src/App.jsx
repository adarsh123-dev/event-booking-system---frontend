
import { useState, useEffect } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation
} from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import Events from './pages/Events';
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';
import AdminBookings from './pages/AdminBookings';

import { logoutUser } from './api/authService';
import './App.css';

// Home Page
function Home() {
  return (
    <div className="home-page">

      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">
            YOUR NEXT EXPERIENCE STARTS HERE
          </span>

          <h1>
            Discover Events.
            <br />
            Book Your Moments.
          </h1>

          <p>
            Explore amazing concerts, conferences, workshops
            and unforgettable experiences.
          </p>

          <Link to="/events" className="hero-button">
            Explore Events →
          </Link>
        </div>
      </section>

      <section className="home-features">
        <h2>Why Choose EventBook?</h2>

        <div className="features-grid">
          <div className="feature-card">
            <h3>🎟️ Easy Booking</h3>
            <p>Book your favourite events in just a few clicks.</p>
          </div>

          <div className="feature-card">
            <h3>⚡ Instant Confirmation</h3>
            <p>Get your booking confirmation immediately.</p>
          </div>

          <div className="feature-card">
            <h3>🔒 Secure Platform</h3>
            <p>Your account and bookings are protected.</p>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <h2>Ready for your next experience?</h2>
        <p>Find an event that inspires you.</p>

        <Link to="/events" className="hero-button">
          Browse All Events
        </Link>
      </section>

    </div>
  );
}

// Protect Admin Routes
function AdminRoute({ children }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role !== 'ADMIN') {
    return <Navigate to="/events" replace />;
  }

  return children;
}

// Main Application
function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('token'))
  );

  const [role, setRole] = useState(
    localStorage.getItem('role')
  );

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem('token')));
    setRole(localStorage.getItem('role'));
  }, [location.pathname]);

  const handleLogout = () => {
    logoutUser();
    setIsLoggedIn(false);
    setRole(null);
    navigate('/login');
  };

  return (
    <>
      {/* Navbar */}
      <nav className="navbar">
        <h2>EventBook</h2>

        <div>
          <Link to="/">Home</Link>
          <Link to="/events">Events</Link>

          {isLoggedIn && role === 'USER' && (
            <Link to="/my-bookings">My Bookings</Link>
          )}

          {isLoggedIn && role === 'ADMIN' && (
            <>
              <Link to="/admin">Admin Dashboard</Link>
              <Link to="/admin/bookings">All Bookings</Link>
            </>
          )}

          {!isLoggedIn ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          ) : (
            <button onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      </nav>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/events" element={<Events />} />

        <Route
          path="/booking/:eventId"
          element={<Booking />}
        />

        <Route
          path="/my-bookings"
          element={
            isLoggedIn && role === 'USER'
              ? <MyBookings />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/bookings"
          element={
            <AdminRoute>
              <AdminBookings />
            </AdminRoute>
          }
        />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}

// Root Component
function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
