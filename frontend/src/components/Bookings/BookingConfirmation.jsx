import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FaCheckCircle, FaTicketAlt, FaCalendarAlt, FaMapMarkerAlt, FaDownload } from 'react-icons/fa';
import './Bookings.css';

function BookingConfirmation() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      const response = await axios.get(`/api/bookings/${id}`);
      setBooking(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching booking:', error);
      setError('Failed to load booking details');
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="confirmation-loading">
        <div className="loading-spinner"></div>
        <p>Loading confirmation...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="confirmation-error">
        <h3>❌ {error || 'Booking not found'}</h3>
        <Link to="/events">Browse Events</Link>
      </div>
    );
  }

  return (
    <div className="confirmation-container">
      <div className="confirmation-card">
        <div className="confirmation-icon">
          <FaCheckCircle />
        </div>
        <h1>Booking Confirmed! 🎉</h1>
        <p>Your tickets have been booked successfully</p>

        <div className="confirmation-details">
          <div className="confirmation-event">
            <h2>{booking.event?.title}</h2>
            <div className="event-meta">
              <span><FaCalendarAlt /> {formatDate(booking.event?.date)}</span>
              <span><FaMapMarkerAlt /> {booking.event?.location}</span>
            </div>
          </div>

          <div className="confirmation-tickets">
            <div className="ticket-info">
              <FaTicketAlt />
              <div>
                <span className="label">Tickets</span>
                <span className="value">{booking.tickets}</span>
              </div>
            </div>
            <div className="ticket-info">
              <FaTicketAlt />
              <div>
                <span className="label">Total Amount</span>
                <span className="value">${booking.totalAmount.toFixed(2)}</span>
              </div>
            </div>
            <div className="ticket-info">
              <FaTicketAlt />
              <div>
                <span className="label">Ticket Number</span>
                <span className="value ticket-number">{booking.ticketNumber}</span>
              </div>
            </div>
          </div>

          <div className="confirmation-actions">
            <button className="download-btn">
              <FaDownload /> Download Tickets
            </button>
            <Link to="/my-bookings" className="my-bookings-btn">
              View My Bookings
            </Link>
            <Link to="/events" className="browse-more-btn">
              Browse More Events
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirmation;