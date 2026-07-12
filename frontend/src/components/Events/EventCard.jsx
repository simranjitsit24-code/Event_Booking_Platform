import React from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaMapMarkerAlt, FaTicketAlt, FaStar, FaUsers } from 'react-icons/fa';
import './Events.css';

function EventCard({ event, featured }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <Link to={`/events/${event._id}`} className={`event-card ${featured ? 'featured' : ''}`}>
      <div className="event-card-image">
        <img 
          src={event.image || 'https://via.placeholder.com/400x250?text=Event+Image'} 
          alt={event.title} 
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x250?text=Event+Image';
          }}
        />
        {featured && (
          <span className="featured-badge">🌟 Featured</span>
        )}
        {event.availableTickets <= 0 && (
          <span className="sold-out-badge">Sold Out</span>
        )}
        {event.availableTickets > 0 && event.availableTickets < 10 && (
          <span className="limited-badge">⚠️ Limited Tickets</span>
        )}
      </div>
      
      <div className="event-card-body">
        <div className="event-card-top">
          <h3 className="event-card-title">{event.title}</h3>
          <span className="event-card-category">{event.category}</span>
        </div>
        
        <p className="event-card-description">{truncateText(event.description, 100)}</p>
        
        <div className="event-card-details">
          <div className="detail-item">
            <FaCalendarAlt className="detail-icon" />
            <span>{formatDate(event.date)}</span>
          </div>
          <div className="detail-item">
            <FaMapMarkerAlt className="detail-icon" />
            <span>{event.location}</span>
          </div>
          <div className="detail-item">
            <FaTicketAlt className="detail-icon" />
            <span>{event.availableTickets} tickets left</span>
          </div>
        </div>
        
        <div className="event-card-footer">
          <div className="event-price">
            {event.price === 0 ? 'Free' : `$${event.price}`}
          </div>
          <div className="event-card-rating">
            <FaStar className="star-icon" />
            <span>{event.rating || 4.5}</span>
            <span className="rating-count">({event.totalReviews || 0})</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default EventCard;