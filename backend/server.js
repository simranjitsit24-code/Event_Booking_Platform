const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============ MODELS ============
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'organizer', 'admin'], default: 'user' },
  avatar: { type: String, default: '' },
  bio: { type: String, default: '' }
}, { timestamps: true });

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Conference', 'Workshop', 'Concert', 'Festival', 'Sports', 'Art', 'Business', 'Education', 'Entertainment', 'Other'],
    required: true 
  },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  location: { type: String, required: true },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  image: { type: String, default: 'https://via.placeholder.com/800x400?text=Event+Image' },
  price: { type: Number, default: 0 },
  totalTickets: { type: Number, required: true },
  availableTickets: { type: Number, required: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['upcoming', 'ongoing', 'completed', 'cancelled'], default: 'upcoming' },
  tags: [String],
  featured: { type: Boolean, default: false }
}, { timestamps: true });

const BookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  tickets: { type: Number, required: true, min: 1 },
  totalAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paymentMethod: { type: String, enum: ['stripe', 'paypal', 'cash'], default: 'stripe' },
  paymentId: { type: String },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
  ticketNumber: { type: String, unique: true }
}, { timestamps: true });

BookingSchema.pre('save', function(next) {
  if (!this.ticketNumber) {
    this.ticketNumber = 'TKT-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
  }
  next();
});

const ReviewSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

ReviewSchema.index({ event: 1, user: 1 }, { unique: true });

const User = mongoose.model('User', UserSchema);
const Event = mongoose.model('Event', EventSchema);
const Booking = mongoose.model('Booking', BookingSchema);
const Review = mongoose.model('Review', ReviewSchema);

// ============ CONNECT TO MONGODB ============
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/event_booking';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB Error:', err));

// ============ ROUTES ============

// Health Check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Root
app.get('/', (req, res) => {
  res.json({
    message: 'Event Booking API is running!',
    endpoints: {
      auth: '/api/auth/register, /api/auth/login, /api/auth/me',
      events: '/api/events, /api/events/:id, /api/events/stats/categories',
      bookings: '/api/bookings, /api/bookings/my-bookings',
      reviews: '/api/reviews/event/:eventId',
      seed: '/api/seed',
      health: '/health'
    }
  });
});

// ============ AUTH ROUTES ============
app.post('/api/auth/register', async (req, res) => {
  try {
    console.log('📝 Register request:', req.body);
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const user = new User({ 
      name, 
      email: email.toLowerCase(), 
      password,
      role: role || 'user'
    });
    await user.save();

    const token = Buffer.from(user._id.toString()).toString('base64');

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6c5ce7&color=fff&size=100`
      }
    });
  } catch (error) {
    console.error('❌ Register Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = Buffer.from(user._id.toString()).toString('base64');

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6c5ce7&color=fff&size=100`
      }
    });
  } catch (error) {
    console.error('❌ Login Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const userId = Buffer.from(token, 'base64').toString();
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('❌ Auth Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ EVENT ROUTES ============
app.get('/api/events', async (req, res) => {
  try {
    const { category, search, date, sort, status, featured } = req.query;
    let query = {};

    if (category) query.category = category;
    if (status) query.status = status;
    if (featured) query.featured = featured === 'true';

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    let sortOption = {};
    switch(sort) {
      case 'date-asc': sortOption = { date: 1 }; break;
      case 'date-desc': sortOption = { date: -1 }; break;
      case 'price-asc': sortOption = { price: 1 }; break;
      case 'price-desc': sortOption = { price: -1 }; break;
      case 'popular': sortOption = { attendees: -1 }; break;
      case 'recent': sortOption = { createdAt: -1 }; break;
      default: sortOption = { createdAt: -1 };
    }

    const events = await Event.find(query)
      .populate('organizer', 'name email')
      .sort(sortOption);

    console.log(`📊 Found ${events.length} events`);
    res.json(events);
  } catch (error) {
    console.error('❌ Get Events Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/events/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email phone')
      .populate('attendees', 'name email');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('❌ Get Event Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/events', async (req, res) => {
  try {
    console.log('📝 Create Event Request:', req.body);
    
    const { 
      title, description, category, date, time, location, 
      address, image, price, totalTickets, tags, organizer 
    } = req.body;

    // Validate required fields
    if (!title || !description || !category || !date || !time || !location || !totalTickets) {
      return res.status(400).json({ 
        error: 'Missing required fields: title, description, category, date, time, location, totalTickets' 
      });
    }

    const eventData = {
      title,
      description,
      category,
      date: new Date(date),
      time,
      location,
      address: address || {},
      image: image || 'https://via.placeholder.com/800x400?text=Event+Image',
      price: parseFloat(price) || 0,
      totalTickets: parseInt(totalTickets),
      availableTickets: parseInt(totalTickets),
      organizer: organizer || '65f9e8c3d4e5f6a7b8c9d0e1', // Fallback user ID
      tags: tags || [],
      status: 'upcoming'
    };

    const event = new Event(eventData);
    await event.save();

    console.log('✅ Event created:', event.title);
    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    console.error('❌ Create Event Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/events/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Event updated successfully',
      event: updatedEvent
    });
  } catch (error) {
    console.error('❌ Update Event Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/events/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete Event Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ CATEGORY STATS ============
app.get('/api/events/stats/categories', async (req, res) => {
  try {
    const stats = await Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    res.json(stats);
  } catch (error) {
    console.error('❌ Category Stats Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ BOOKING ROUTES ============
app.post('/api/bookings', async (req, res) => {
  try {
    const { eventId, tickets, userId } = req.body;
    
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.availableTickets < tickets) {
      return res.status(400).json({ error: 'Not enough tickets available' });
    }

    const totalAmount = event.price * tickets;
    const booking = new Booking({
      user: userId || '65f9e8c3d4e5f6a7b8c9d0e1',
      event: eventId,
      tickets,
      totalAmount,
      status: 'confirmed'
    });

    await booking.save();

    event.availableTickets -= tickets;
    await event.save();

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('❌ Booking Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bookings/my-bookings', async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('event', 'title date time location image')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('❌ Get Bookings Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/bookings/:id/cancel', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    booking.status = 'cancelled';
    await booking.save();

    const event = await Event.findById(booking.event);
    if (event) {
      event.availableTickets += booking.tickets;
      await event.save();
    }

    res.json({
      success: true,
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    console.error('❌ Cancel Booking Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ REVIEW ROUTES ============
app.get('/api/reviews/event/:eventId', async (req, res) => {
  try {
    const reviews = await Review.find({ event: req.params.eventId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

    res.json({
      reviews,
      averageRating,
      totalReviews: reviews.length
    });
  } catch (error) {
    console.error('❌ Get Reviews Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/reviews', async (req, res) => {
  try {
    const { eventId, rating, comment, userId } = req.body;

    const existingReview = await Review.findOne({ event: eventId, user: userId });
    if (existingReview) {
      return res.status(400).json({ error: 'You already reviewed this event' });
    }

    const review = new Review({
      event: eventId,
      user: userId || '65f9e8c3d4e5f6a7b8c9d0e1',
      rating,
      comment
    });

    await review.save();
    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      review
    });
  } catch (error) {
    console.error('❌ Add Review Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ SEED DATA ============
app.post('/api/seed', async (req, res) => {
  try {
    console.log('🌱 Seeding database...');

    // Create test user
    let user = await User.findOne({ email: 'user@test.com' });
    if (!user) {
      user = new User({
        name: 'Test User',
        email: 'user@test.com',
        password: 'test123',
        role: 'user'
      });
      await user.save();
      console.log('✅ Test user created');
    }

    // Create test organizer
    let organizer = await User.findOne({ email: 'organizer@test.com' });
    if (!organizer) {
      organizer = new User({
        name: 'Test Organizer',
        email: 'organizer@test.com',
        password: 'test123',
        role: 'organizer'
      });
      await organizer.save();
      console.log('✅ Test organizer created');
    }

    // Create admin
    let admin = await User.findOne({ email: 'admin@eventhub.com' });
    if (!admin) {
      admin = new User({
        name: 'Admin',
        email: 'admin@eventhub.com',
        password: 'admin123',
        role: 'admin'
      });
      await admin.save();
      console.log('✅ Admin created');
    }

    // Sample events with real images
    const sampleEvents = [
      {
        title: 'Tech Conference 2024',
        description: 'Join us for the biggest tech conference of the year. Featuring keynote speakers from Google, Microsoft, and AWS. Network with industry leaders and discover the latest trends in AI, Cloud Computing, and Web3.',
        category: 'Conference',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        time: '09:00 AM',
        location: 'San Francisco Convention Center',
        address: {
          street: '747 Howard St',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94103',
          country: 'USA'
        },
        image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop',
        price: 99.99,
        totalTickets: 200,
        availableTickets: 200,
        organizer: organizer._id,
        featured: true,
        status: 'upcoming',
        tags: ['Technology', 'AI', 'Cloud']
      },
      {
        title: 'Summer Music Festival 2024',
        description: 'Experience an unforgettable weekend of live music from top international artists. Multiple stages, food trucks, and camping available. Lineup includes major headliners and emerging talents.',
        category: 'Festival',
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        time: '12:00 PM',
        location: 'Central Park',
        address: {
          street: 'Central Park',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=400&fit=crop',
        price: 149.99,
        totalTickets: 500,
        availableTickets: 500,
        organizer: organizer._id,
        featured: true,
        status: 'upcoming',
        tags: ['Music', 'Festival', 'Summer']
      },
      {
        title: 'Art Exhibition: Modern Masters',
        description: 'Explore the works of contemporary artists from around the world. This exhibition features paintings, sculptures, and digital art installations. Perfect for art enthusiasts and collectors.',
        category: 'Art',
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        time: '10:00 AM',
        location: 'Modern Art Gallery',
        address: {
          street: '580 5th Ave',
          city: 'New York',
          state: 'NY',
          zipCode: '10036',
          country: 'USA'
        },
        image: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=800&h=400&fit=crop',
        price: 25.00,
        totalTickets: 150,
        availableTickets: 150,
        organizer: organizer._id,
        featured: false,
        status: 'upcoming',
        tags: ['Art', 'Exhibition', 'Culture']
      },
      {
        title: 'AI & Machine Learning Workshop',
        description: 'Hands-on workshop covering the fundamentals of AI and Machine Learning. Learn from industry experts and build your own ML models. Includes practical coding sessions and real-world case studies.',
        category: 'Workshop',
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        time: '09:30 AM',
        location: 'Tech Hub',
        address: {
          street: '123 Tech St',
          city: 'Austin',
          state: 'TX',
          zipCode: '78701',
          country: 'USA'
        },
        image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=400&fit=crop',
        price: 45.00,
        totalTickets: 50,
        availableTickets: 50,
        organizer: organizer._id,
        featured: false,
        status: 'upcoming',
        tags: ['AI', 'Machine Learning', 'Workshop']
      },
      {
        title: 'Championship Football Match',
        description: 'Witness the most anticipated football match of the season. Two top teams battle it out for the championship title. Experience the electric atmosphere and cheer for your favorite team.',
        category: 'Sports',
        date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        time: '08:00 PM',
        location: 'City Stadium',
        address: {
          street: '500 Stadium Dr',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90001',
          country: 'USA'
        },
        image: 'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800&h=400&fit=crop',
        price: 35.00,
        totalTickets: 300,
        availableTickets: 300,
        organizer: organizer._id,
        featured: false,
        status: 'upcoming',
        tags: ['Sports', 'Football', 'Championship']
      },
      {
        title: 'Business Networking Gala',
        description: 'Connect with industry professionals, entrepreneurs, and investors at this exclusive networking event. Includes keynote speeches, panel discussions, and networking sessions. Perfect for expanding your business network.',
        category: 'Business',
        date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        time: '06:30 PM',
        location: 'Grand Hotel Ballroom',
        address: {
          street: '123 Grand Ave',
          city: 'Chicago',
          state: 'IL',
          zipCode: '60601',
          country: 'USA'
        },
        image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&h=400&fit=crop',
        price: 0,
        totalTickets: 100,
        availableTickets: 100,
        organizer: organizer._id,
        featured: false,
        status: 'upcoming',
        tags: ['Business', 'Networking', 'Gala']
      }
    ];

    let createdCount = 0;
    for (const eventData of sampleEvents) {
      const existing = await Event.findOne({ title: eventData.title });
      if (!existing) {
        const event = new Event(eventData);
        await event.save();
        createdCount++;
        console.log(`✅ Created event: ${eventData.title}`);
      }
    }

    res.json({
      success: true,
      message: `Database seeded successfully! Created ${createdCount} events.`,
      users: {
        testUser: { email: 'user@test.com', password: 'test123' },
        testOrganizer: { email: 'organizer@test.com', password: 'test123' },
        admin: { email: 'admin@eventhub.com', password: 'admin123' }
      },
      totalEvents: await Event.countDocuments()
    });
  } catch (error) {
    console.error('❌ Seed Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ ERROR HANDLING ============
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// ============ START SERVER ============
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🏥 Health: http://localhost:${PORT}/health`);
  console.log(`🌱 Seed: http://localhost:${PORT}/api/seed`);
});