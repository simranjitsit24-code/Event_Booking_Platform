import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  FaCalendarAlt, FaMapMarkerAlt, FaTicketAlt, FaUser, 
  FaStar, FaShare, FaHeart, FaRegHeart, FaArrowLeft,
  FaClock, FaUsers, FaDollarSign
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import './Events.css';

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchEventDetails();
    fetchReviews();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      const response = await axios.get(`/api/events/${id}`);
      setEvent(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching event:', error);
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`/api/reviews/event/${id}`);
      setReviews(response.data.reviews || []);
      setAverageRating(response.data.averageRating || 0);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setBookingLoading(true);
    try {
      const response = await axios.post('/api/bookings', {
        eventId: id,
        tickets: tickets
      });
      navigate(`/booking-confirmation/${response.data.booking._id}`);
    } catch (error) {
      console.error('Booking error:', error);
      alert(error.response?.data?.error || 'Booking failed');
    } finally {
      setBookingLoading(false);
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
      <div className="event-details-loading">
        <div className="loading-spinner"></div>
        <p>Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="event-not-found">
        <h2>Event not found</h2>
        <Link to="/events">Back to Events</Link>
      </div>
    );
  }

  return (
    <div className="event-details-container">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <FaArrowLeft /> Back
      </button>

      <div className="event-details-hero">
        <img 
          src={event.image || 'https://via.placeholder.com/1200x400?text=Event+Image'} 
          alt={event.title} 
        />
        <div className="event-details-overlay">
          <div className="event-details-header">
            <h1>{event.title}</h1>
            <div className="event-actions">
              <button className="favorite-btn">
                {isFavorite ? <FaHeart /> : <FaRegHeart />}
              </button>
              <button className="share-btn">
                <FaShare />
              </button>
            </div>
          </div>
          <div className="event-details-meta">
            <span><FaCalendarAlt /> {formatDate(event.date)}</span>
            <span><FaClock /> {event.time}</span>
            <span><FaMapMarkerAlt /> {event.location}</span>
            <span><FaUser /> By {event.organizer?.name || 'Unknown'}</span>
          </div>
        </div>
      </div>

      <div className="event-details-content">
        <div className="event-details-main">
          <div className="event-description">
            <h2>About this event</h2>
            <p>{event.description}</p>
          </div>

          <div className="event-info-grid">
            <div className="info-item">
              <FaUsers />
              <div>
                <h4>Attendees</h4>
                <p>{event.attendees?.length || 0} people</p>
              </div>
            </div>
            <div className="info-item">
              <FaTicketAlt />
              <div>
                <h4>Available Tickets</h4>
                <p>{event.availableTickets} / {event.totalTickets}</p>
              </div>
            </div>
            <div className="info-item">
              <FaDollarSign />
              <div>
                <h4>Price</h4>
                <p>{event.price === 0 ? 'Free' : `$${event.price}`}</p>
              </div>
            </div>
            <div className="info-item">
              <FaStar />
              <div>
                <h4>Rating</h4>
                <p>{averageRating.toFixed(1)} ({reviews.length} reviews)</p>
              </div>
            </div>
          </div>

          <div className="event-reviews">
            <h3>Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p className="no-reviews">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map(review => (
                <div key={review._id} className="review-item">
                  <div className="review-header">
                    <div className="review-user">
                      <img 
                        src={review.user?.avatar || `https://ui-avatars.com/api/?name=${review.user?.name || 'User'}&background=6c5ce7&color=fff&size=40`} 
                        alt={review.user?.name} 
                      />
                      <div>
                        <span className="review-name">{review.user?.name || 'Anonymous'}</span>
                        <div className="review-stars">
                          {[...Array(5)].map((_, i) => (
                            <FaStar key={i} className={i < review.rating ? 'filled' : ''} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <span className="review-date">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="event-details-sidebar">
          <div className="booking-card">
            <h3>Get Tickets</h3>
            <div className="ticket-selector">
              <label>Number of Tickets</label>
              <div className="quantity-selector">
                <button 
                  onClick={() => setTickets(Math.max(1, tickets - 1))}
                  disabled={tickets <= 1}
                >
                  -
                </button>
                <span>{tickets}</span>
                <button 
                  onClick={() => setTickets(Math.min(event.availableTickets, tickets + 1))}
                  disabled={tickets >= event.availableTickets}
                >
                  +
                </button>
              </div>
            </div>
            <div className="booking-total">
              <span>Total</span>
              <span className="total-price">
                {event.price === 0 ? 'Free' : `$${(event.price * tickets).toFixed(2)}`}
              </span>
            </div>
            <button 
              className="book-now-btn"
              onClick={handleBooking}
              disabled={bookingLoading || event.availableTickets === 0}
            >
              {bookingLoading ? 'Booking...' : 
               event.availableTickets === 0 ? 'Sold Out' : 'Book Now'}
            </button>
            {event.availableTickets > 0 && (
              <p className="tickets-left">{event.availableTickets} tickets left</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventDetails;