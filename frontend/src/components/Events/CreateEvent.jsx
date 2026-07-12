import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FaImage, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaDollarSign, FaTicketAlt } from 'react-icons/fa';
import './Events.css';

function CreateEvent() {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(false);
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
    tags: []
  });

  const categories = ['Conference', 'Workshop', 'Concert', 'Festival', 'Sports', 'Art', 'Business', 'Education', 'Entertainment', 'Other'];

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
    setLoading(true);

    // Validate form
    if (!formData.title.trim()) {
      setError('Please enter an event title');
      setLoading(false);
      return;
    }
    if (!formData.description.trim()) {
      setError('Please enter a description');
      setLoading(false);
      return;
    }
    if (!formData.date) {
      setError('Please select a date');
      setLoading(false);
      return;
    }
    if (!formData.time) {
      setError('Please select a time');
      setLoading(false);
      return;
    }
    if (!formData.location.trim()) {
      setError('Please enter a location');
      setLoading(false);
      return;
    }
    if (!formData.totalTickets || formData.totalTickets < 1) {
      setError('Please enter a valid number of tickets');
      setLoading(false);
      return;
    }

    try {
      const eventData = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        totalTickets: parseInt(formData.totalTickets),
        availableTickets: parseInt(formData.totalTickets),
        organizer: user?.id || '65f9e8c3d4e5f6a7b8c9d0e1'
      };

      console.log('📝 Creating event:', eventData);

      const response = await axios.post('/api/events', eventData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Event created:', response.data);
      setSuccess('Event created successfully! 🎉');

      // Reset form
      setFormData({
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
        tags: []
      });

      setTimeout(() => {
        navigate('/events');
      }, 1500);

    } catch (error) {
      console.error('❌ Create event error:', error);
      if (error.response) {
        setError(error.response.data?.error || 'Failed to create event');
      } else if (error.request) {
        setError('No response from server. Please check your connection.');
      } else {
        setError('An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-event-container">
      <div className="create-event-header">
        <h1>🎪 Create New Event</h1>
        <p>Fill in the details below to create your event</p>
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
              placeholder="Enter event title"
              value={formData.title}
              onChange={handleChange}
              required
              disabled={loading}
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
              disabled={loading}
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
            placeholder="Describe your event..."
            rows="4"
            value={formData.description}
            onChange={handleChange}
            required
            disabled={loading}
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
                disabled={loading}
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
                disabled={loading}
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
              placeholder="Enter location name"
              value={formData.location}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="address.street">Street</label>
            <input
              name="address.street"
              type="text"
              placeholder="Street address"
              value={formData.address.street}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="address.city">City</label>
            <input
              name="address.city"
              type="text"
              placeholder="City"
              value={formData.address.city}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="address.state">State</label>
            <input
              name="address.state"
              type="text"
              placeholder="State"
              value={formData.address.state}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="address.zipCode">Zip Code</label>
            <input
              name="address.zipCode"
              type="text"
              placeholder="Zip Code"
              value={formData.address.zipCode}
              onChange={handleChange}
              disabled={loading}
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
                placeholder="0.00"
                value={formData.price}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="totalTickets">Total Tickets *</label>
            <div className="input-icon-wrapper">
              <FaTicketAlt className="input-icon" />
              <input
                id="totalTickets"
                name="totalTickets"
                type="number"
                min="1"
                placeholder="100"
                value={formData.totalTickets}
                onChange={handleChange}
                required
                disabled={loading}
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
              placeholder="https://example.com/image.jpg"
              value={formData.image}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            onClick={() => navigate(-1)} 
            className="cancel-btn"
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={loading} 
            className="submit-btn"
          >
            {loading ? 'Creating...' : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ✅ THIS IS THE IMPORTANT LINE - MAKE SURE THIS IS AT THE END
export default CreateEvent;