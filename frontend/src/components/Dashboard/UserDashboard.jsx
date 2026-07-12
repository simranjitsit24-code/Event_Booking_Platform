import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { 
  FaUser, FaTicketAlt, FaCalendarAlt, FaStar, 
  FaHeart, FaEdit, FaSignOutAlt, FaEye 
} from 'react-icons/fa';
import './Dashboard.css';

function UserDashboard() {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingEvents: 0,
    reviews: 0,
    favorites: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const bookingsRes = await axios.get('/api/bookings/my-bookings');
      setBookings(bookingsRes.data);
      
      setStats({
        totalBookings: bookingsRes.data.length,
        upcomingEvents: bookingsRes.data.filter(b => b.status === 'confirmed').length,
        reviews: 0,
        favorites: 0
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>📊 Dashboard</h1>
        <p>Welcome back, {user?.name}!</p>
      </div>

      <div className="dashboard-grid">
        {/* Profile Card */}
        <div className="dashboard-card profile-card">
          <div className="profile-avatar">
            <img 
              src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=6c5ce7&color=fff&size=100`} 
              alt={user?.name} 
            />
          </div>
          <h3>{user?.name}</h3>
          <p className="profile-email">{user?.email}</p>
          <p className="profile-role">{user?.role || 'User'}</p>
          <div className="profile-actions">
            <button className="edit-profile-btn">
              <FaEdit /> Edit Profile
            </button>
            <button className="logout-btn" onClick={logout}>
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon"><FaTicketAlt /></div>
            <div className="stat-info">
              <span className="stat-number">{stats.totalBookings}</span>
              <span className="stat-label">Total Bookings</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><FaCalendarAlt /></div>
            <div className="stat-info">
              <span className="stat-number">{stats.upcomingEvents}</span>
              <span className="stat-label">Upcoming Events</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><FaStar /></div>
            <div className="stat-info">
              <span className="stat-number">{stats.reviews}</span>
              <span className="stat-label">Reviews</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><FaHeart /></div>
            <div className="stat-info">
              <span className="stat-number">{stats.favorites}</span>
              <span className="stat-label">Favorites</span>
            </div>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="dashboard-card recent-bookings">
          <div className="card-header">
            <h3>Recent Bookings</h3>
            <Link to="/my-bookings" className="view-all-link">
              View All <FaEye />
            </Link>
          </div>
          {bookings.length === 0 ? (
            <p className="no-data">No bookings yet</p>
          ) : (
            <div className="booking-list">
              {bookings.slice(0, 3).map((booking) => (
                <div key={booking._id} className="booking-item">
                  <div className="booking-item-info">
                    <h4>{booking.event?.title}</h4>
                    <p>{new Date(booking.event?.date).toLocaleDateString()}</p>
                  </div>
                  <span className={`status-badge status-${booking.status}`}>
                    {booking.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="dashboard-card quick-actions">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <Link to="/events" className="action-btn">
              <FaCalendarAlt /> Browse Events
            </Link>
            <Link to="/my-bookings" className="action-btn">
              <FaTicketAlt /> My Bookings
            </Link>
            <Link to="/create-event" className="action-btn">
              <FaCalendarAlt /> Create Event
            </Link>
            <Link to="/profile" className="action-btn">
              <FaUser /> Edit Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;