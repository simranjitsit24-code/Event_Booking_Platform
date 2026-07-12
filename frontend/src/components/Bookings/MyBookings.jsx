import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaTicketAlt, FaCalendarAlt, FaMapMarkerAlt, FaChevronRight } from 'react-icons/fa';
import './Bookings.css';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get('/api/bookings/my-bookings');
      setBookings(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError('Failed to load bookings');
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await axios.put(`/api/bookings/${bookingId}/cancel`);
      fetchBookings();
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert(error.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { label: 'Pending', class: 'status-pending' },
      confirmed: { label: 'Confirmed', class: 'status-confirmed' },
      cancelled: { label: 'Cancelled', class: 'status-cancelled' },
      completed: { label: 'Completed', class: 'status-completed' }
    };
    return badges[status] || { label: status, class: '' };
  };

  if (loading) {
    return (
      <div className="bookings-loading">
        <div className="loading-spinner"></div>
        <p>Loading your bookings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bookings-error">
        <h3>❌ {error}</h3>
        <button onClick={fetchBookings}>Retry</button>
      </div>
    );
  }

  return (
    <div className="bookings-container">
      <div className="bookings-header">
        <h1>🎟️ My Bookings</h1>
        <p>Manage all your event tickets and bookings</p>
      </div>

      {bookings.length === 0 ? (
        <div className="no-bookings">
          <div className="no-bookings-icon">🎫</div>
          <h3>No bookings yet</h3>
          <p>Start exploring events and book your first ticket!</p>
          <Link to="/events" className="browse-events-btn">
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => {
            const status = getStatusBadge(booking.status);
            return (
              <div key={booking._id} className="booking-card">
                <div className="booking-card-image">
                  <img 
                    src={booking.event?.image || 'https://via.placeholder.com/200x150?text=Event'} 
                    alt={booking.event?.title} 
                  />
                </div>
                <div className="booking-card-content">
                  <div className="booking-card-header">
                    <h3>{booking.event?.title}</h3>
                    <span className={`status-badge ${status.class}`}>
                      {status.label}
                    </span>
                  </div>
                  <div className="booking-details">
                    <span>
                      <FaCalendarAlt /> {formatDate(booking.event?.date)}
                    </span>
                    <span>
                      <FaMapMarkerAlt /> {booking.event?.location}
                    </span>
                    <span>
                      <FaTicketAlt /> {booking.tickets} tickets
                    </span>
                  </div>
                  <div className="booking-total">
                    Total: <strong>${booking.totalAmount.toFixed(2)}</strong>
                  </div>
                  <div className="booking-actions">
                    <Link to={`/events/${booking.event?._id}`} className="view-event-btn">
                      View Event <FaChevronRight />
                    </Link>
                    {booking.status === 'pending' && (
                      <button 
                        className="cancel-booking-btn"
                        onClick={() => cancelBooking(booking._id)}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                  <div className="booking-ticket-number">
                    Ticket #: {booking.ticketNumber}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyBookings;