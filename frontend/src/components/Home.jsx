import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaTicketAlt, 
  FaArrowRight, 
  FaStar, 
  FaUsers,
  FaSearch,
  FaHeart
} from 'react-icons/fa';
import EventCard from './Events/EventCard';
import './Home.css';

function Home() {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalUsers: 0,
    totalBookings: 0
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchEvents();
    fetchStats();
    fetchCategories();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('/api/events');
      const events = response.data;
      
      // Get featured events
      const featured = events.filter(e => e.featured).slice(0, 4);
      setFeaturedEvents(featured);
      
      // Get upcoming events
      const upcoming = events.filter(e => e.status === 'upcoming').slice(0, 6);
      setUpcomingEvents(upcoming);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching events:', error);
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      // In production, fetch from API
      setStats({
        totalEvents: 150,
        totalUsers: 2500,
        totalBookings: 5000
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/events/stats/categories');
      setCategories(response.data.slice(0, 6));
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Fallback categories
      setCategories([
        { _id: 'Conference', count: 25 },
        { _id: 'Workshop', count: 30 },
        { _id: 'Concert', count: 20 },
        { _id: 'Festival', count: 15 },
        { _id: 'Sports', count: 18 },
        { _id: 'Art', count: 12 }
      ]);
    }
  };

  const categoryIcons = {
    'Conference': '💼',
    'Workshop': '🔧',
    'Concert': '🎵',
    'Festival': '🎉',
    'Sports': '⚽',
    'Art': '🎨',
    'Business': '📊',
    'Education': '📚',
    'Entertainment': '🎭',
    'Other': '🎪'
  };

  if (loading) {
    return (
      <div className="home-loading">
        <div className="loading-spinner"></div>
        <p>Loading events...</p>
      </div>
    );
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Discover Amazing <span>Events</span></h1>
          <p>Find and book tickets for the best events in your city</p>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">{stats.totalEvents}+</span>
              <span className="stat-label">Events</span>
            </div>
            <div className="stat">
              <span className="stat-number">{stats.totalUsers}+</span>
              <span className="stat-label">Happy Users</span>
            </div>
            <div className="stat">
              <span className="stat-number">{stats.totalBookings}+</span>
              <span className="stat-label">Bookings</span>
            </div>
          </div>
          <div className="hero-search">
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input 
                type="text" 
                placeholder="Search for events, categories, locations..."
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    window.location.href = `/events?search=${e.target.value}`;
                  }
                }}
              />
            </div>
          </div>
          <div className="hero-buttons">
            <Link to="/events" className="hero-btn primary">
              Explore Events <FaArrowRight />
            </Link>
            <Link to="/create-event" className="hero-btn secondary">
              Create Event
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="section-header">
          <h2>📂 Browse by Category</h2>
          <Link to="/events" className="view-all">
            View All
          </Link>
        </div>
        <div className="categories-grid">
          {categories.map((category) => (
            <Link 
              to={`/events?category=${category._id}`} 
              key={category._id} 
              className="category-card"
            >
              <span className="category-icon">
                {categoryIcons[category._id] || '📌'}
              </span>
              <span className="category-name">{category._id}</span>
              <span className="category-count">{category.count} events</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Events */}
      {featuredEvents.length > 0 && (
        <section className="featured-section">
          <div className="section-header">
            <h2>✨ Featured Events</h2>
            <Link to="/events?featured=true" className="view-all">
              View All
            </Link>
          </div>
          <div className="featured-grid">
            {featuredEvents.map(event => (
              <EventCard key={event._id} event={event} featured />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section className="upcoming-section">
        <div className="section-header">
          <h2>📅 Upcoming Events</h2>
          <Link to="/events" className="view-all">
            View All
          </Link>
        </div>
        <div className="events-grid">
          {upcomingEvents.length > 0 ? (
            upcomingEvents.map(event => (
              <EventCard key={event._id} event={event} />
            ))
          ) : (
            <div className="no-events">
              <p>No upcoming events found. Check back later!</p>
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Create Your Own Event?</h2>
          <p>Join thousands of organizers who use EventHub to host amazing events</p>
          <Link to="/create-event" className="cta-btn">
            Create Event <FaArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;