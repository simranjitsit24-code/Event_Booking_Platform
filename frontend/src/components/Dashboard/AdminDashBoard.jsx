import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  FaUsers, FaCalendarAlt, FaTicketAlt, FaDollarSign, 
  FaEdit, FaTrash, FaEye, FaPlus, FaChartBar 
} from 'react-icons/fa';
import './Dashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEvents: 0,
    totalBookings: 0,
    totalRevenue: 0
  });
  const [recentEvents, setRecentEvents] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      // Fetch users
      const usersRes = await axios.get('/api/admin/users');
      // Fetch events
      const eventsRes = await axios.get('/api/events');
      // Fetch bookings
      const bookingsRes = await axios.get('/api/admin/bookings');

      setStats({
        totalUsers: usersRes.data.length || 0,
        totalEvents: eventsRes.data.length || 0,
        totalBookings: bookingsRes.data.length || 0,
        totalRevenue: bookingsRes.data.reduce((sum, b) => sum + b.totalAmount, 0)
      });

      setRecentEvents(eventsRes.data.slice(0, 5));
      setRecentBookings(bookingsRes.data.slice(0, 5));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setLoading(false);
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await axios.delete(`/api/events/${id}`);
      fetchAdminData();
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container admin-dashboard">
      <div className="dashboard-header">
        <h1>🛡️ Admin Dashboard</h1>
        <p>Manage your platform</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card admin-stat">
          <div className="stat-icon"><FaUsers /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.totalUsers}</span>
            <span className="stat-label">Total Users</span>
          </div>
        </div>
        <div className="stat-card admin-stat">
          <div className="stat-icon"><FaCalendarAlt /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.totalEvents}</span>
            <span className="stat-label">Total Events</span>
          </div>
        </div>
        <div className="stat-card admin-stat">
          <div className="stat-icon"><FaTicketAlt /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.totalBookings}</span>
            <span className="stat-label">Total Bookings</span>
          </div>
        </div>
        <div className="stat-card admin-stat">
          <div className="stat-icon"><FaDollarSign /></div>
          <div className="stat-info">
            <span className="stat-number">${stats.totalRevenue.toFixed(2)}</span>
            <span className="stat-label">Total Revenue</span>
          </div>
        </div>
      </div>

      <div className="admin-grid">
        {/* Recent Events */}
        <div className="admin-card">
          <div className="card-header">
            <h3>Recent Events</h3>
            <Link to="/create-event" className="add-btn">
              <FaPlus /> Add Event
            </Link>
          </div>
          <div className="admin-table">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentEvents.map(event => (
                  <tr key={event._id}>
                    <td>{event.title}</td>
                    <td>{new Date(event.date).toLocaleDateString()}</td>
                    <td>${event.price}</td>
                    <td>
                      <span className={`status-badge status-${event.status}`}>
                        {event.status}
                      </span>
                    </td>
                    <td className="action-buttons">
                      <Link to={`/edit-event/${event._id}`} className="action-btn edit">
                        <FaEdit />
                      </Link>
                      <button className="action-btn delete" onClick={() => deleteEvent(event._id)}>
                        <FaTrash />
                      </button>
                      <Link to={`/events/${event._id}`} className="action-btn view">
                        <FaEye />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="admin-card">
          <div className="card-header">
            <h3>Recent Bookings</h3>
          </div>
          <div className="admin-table">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>User</th>
                  <th>Tickets</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map(booking => (
                  <tr key={booking._id}>
                    <td>{booking.event?.title}</td>
                    <td>{booking.user?.name}</td>
                    <td>{booking.tickets}</td>
                    <td>${booking.totalAmount}</td>
                    <td>
                      <span className={`status-badge status-${booking.status}`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;