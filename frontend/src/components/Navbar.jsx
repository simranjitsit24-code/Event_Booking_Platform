import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaUser, 
  FaTicketAlt, 
  FaCalendarAlt, 
  FaSignOutAlt, 
  FaBars, 
  FaTimes,
  FaPlus,
  FaHome,
  FaCog
} from 'react-icons/fa';
import './Navbar.css';

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
    setDropdownOpen(false);
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon">🎫</span>
          <span className="brand-text">EventHub</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="nav-links desktop-nav">
          <Link to="/" className="nav-link">
            <FaHome /> Home
          </Link>
          <Link to="/events" className="nav-link">
            <FaCalendarAlt /> Events
          </Link>
          {isAuthenticated && (
            <>
              <Link to="/my-bookings" className="nav-link">
                <FaTicketAlt /> My Bookings
              </Link>
              {(user?.role === 'organizer' || user?.role === 'admin') && (
                <Link to="/create-event" className="nav-link create-link">
                  <FaPlus /> Create Event
                </Link>
              )}
            </>
          )}
        </div>

        {/* User Section */}
        <div className="nav-user">
          {isAuthenticated ? (
            <div className="user-menu">
              <div className="user-info" onClick={toggleDropdown}>
                <img 
                  src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=6c5ce7&color=fff&size=40`} 
                  alt={user?.name} 
                  className="user-avatar"
                />
                <span className="user-name">{user?.name}</span>
                <span className="dropdown-arrow">▼</span>
              </div>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="dropdown-menu">
                  <Link to="/dashboard" onClick={() => setDropdownOpen(false)}>
                    <FaUser /> Dashboard
                  </Link>
                  <Link to="/my-bookings" onClick={() => setDropdownOpen(false)}>
                    <FaTicketAlt /> My Bookings
                  </Link>
                  {(user?.role === 'organizer' || user?.role === 'admin') && (
                    <Link to="/create-event" onClick={() => setDropdownOpen(false)}>
                      <FaPlus /> Create Event
                    </Link>
                  )}
                  {user?.role === 'admin' && (
                    <Link to="/admin" onClick={() => setDropdownOpen(false)}>
                      <FaCog /> Admin Panel
                    </Link>
                  )}
                  <button onClick={handleLogout} className="logout-btn">
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="login-btn">Login</Link>
              <Link to="/register" className="register-btn">Register</Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button className="mobile-toggle" onClick={toggleMenu}>
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/" className="mobile-link" onClick={() => setMenuOpen(false)}>
            <FaHome /> Home
          </Link>
          <Link to="/events" className="mobile-link" onClick={() => setMenuOpen(false)}>
            <FaCalendarAlt /> Events
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/my-bookings" className="mobile-link" onClick={() => setMenuOpen(false)}>
                <FaTicketAlt /> My Bookings
              </Link>
              {(user?.role === 'organizer' || user?.role === 'admin') && (
                <Link to="/create-event" className="mobile-link" onClick={() => setMenuOpen(false)}>
                  <FaPlus /> Create Event
                </Link>
              )}
              <Link to="/dashboard" className="mobile-link" onClick={() => setMenuOpen(false)}>
                <FaUser /> Dashboard
              </Link>
              <button onClick={handleLogout} className="mobile-logout">
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="mobile-link" onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;