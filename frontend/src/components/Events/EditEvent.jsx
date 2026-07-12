import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FaImage, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaDollarSign, FaTicketAlt } from 'react-icons/fa';
import './Events.css';

function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Conference',
    date: '',
    time: '',
    location: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    image: '',
    price: 0,
    totalTickets: 100,
    availableTickets: 100,
    tags: []
  });

  const categories = ['Conference', 'Workshop', 'Concert', 'Festival', 'Sports', 'Art', 'Business', 'Education', 'Entertainment', 'Other'];

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const response = await axios.get(`/api/events/${id}`);
      const event = response.data;
      setFormData({
        title: event.title,
        description: event.description,
        category: event.category,
        date: event.date.split('T')[0],
        time: event.time,
        location: event.location,
        address: event.address || { street: '', city: '', state: '', zipCode: '', country: '' },
        image: event.image || '',
        price: event.price,
        totalTickets: event.totalTickets,
        availableTickets: event.availableTickets,
        tags: event.tags || []
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching event:', error);
      setError('Failed to load event');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: { ...prev.address, [addressField]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const eventData = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        totalTickets: parseInt(formData.totalTickets),
        availableTickets: parseInt(formData.availableTickets)
      };

      await axios.put(`/api/events/${id}`, eventData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      setSuccess('Event updated successfully! 🎉');

      setTimeout(() => {
        navigate(`/events/${id}`);
      }, 1500);

    } catch (error) {
      console.error('Update event error:', error);
      setError(error.response?.data?.error || 'Failed to update event');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading event...</p>
      </div>
    );
  }

  return (
    <div className="create-event-container">
      <div className="create-event-header">
        <h1>✏️ Edit Event</h1>
        <p>Update your event details</p>
      </div>

      <form onSubmit={handleSubmit} className="create-event-form">
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="title">Event Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              required
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              disabled={submitting}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleChange}
            required
            disabled={submitting}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="date">Date *</label>
            <div className="input-icon-wrapper">
              <FaCalendarAlt className="input-icon" />
              <input
                id="date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="time">Time *</label>
            <div className="input-icon-wrapper">
              <FaClock className="input-icon" />
              <input
                id="time"
                name="time"
                type="time"
                value={formData.time}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="location">Location *</label>
          <div className="input-icon-wrapper">
            <FaMapMarkerAlt className="input-icon" />
            <input
              id="location"
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              required
              disabled={submitting}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="address.street">Street</label>
            <input
              name="address.street"
              type="text"
              value={formData.address.street}
              onChange={handleChange}
              disabled={submitting}
            />
          </div>
          <div className="form-group">
            <label htmlFor="address.city">City</label>
            <input
              name="address.city"
              type="text"
              value={formData.address.city}
              onChange={handleChange}
              disabled={submitting}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="address.state">State</label>
            <input
              name="address.state"
              type="text"
              value={formData.address.state}
              onChange={handleChange}
              disabled={submitting}
            />
          </div>
          <div className="form-group">
            <label htmlFor="address.zipCode">Zip Code</label>
            <input
              name="address.zipCode"
              type="text"
              value={formData.address.zipCode}
              onChange={handleChange}
              disabled={submitting}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">Price ($)</label>
            <div className="input-icon-wrapper">
              <FaDollarSign className="input-icon" />
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="availableTickets">Available Tickets</label>
            <div className="input-icon-wrapper">
              <FaTicketAlt className="input-icon" />
              <input
                id="availableTickets"
                name="availableTickets"
                type="number"
                min="0"
                value={formData.availableTickets}
                onChange={handleChange}
                disabled={submitting}
              />
            </div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="image">Image URL</label>
          <div className="input-icon-wrapper">
            <FaImage className="input-icon" />
            <input
              id="image"
              name="image"
              type="url"
              value={formData.image}
              onChange={handleChange}
              disabled={submitting}
            />
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={() => navigate(-1)} 
            className="cancel-btn"
            disabled={submitting}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={submitting} 
            className="submit-btn"
          >
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditEvent;