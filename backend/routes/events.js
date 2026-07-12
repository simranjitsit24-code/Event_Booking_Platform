const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { auth, authorize } = require('../middleware/auth');

// Get all events
router.get('/', async (req, res) => {
  try {
    const { category, search, date, location, sort, status, featured } = req.query;
    let query = {};

    if (category) query.category = category;
    if (status) query.status = status;
    if (featured) query.featured = featured === 'true';

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    let sortOption = {};
    switch(sort) {
      case 'date-asc':
        sortOption = { date: 1 };
        break;
      case 'date-desc':
        sortOption = { date: -1 };
        break;
      case 'price-asc':
        sortOption = { price: 1 };
        break;
      case 'price-desc':
        sortOption = { price: -1 };
        break;
      case 'popular':
        sortOption = { attendees: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const events = await Event.find(query)
      .populate('organizer', 'name email')
      .sort(sortOption);

    res.json(events);
  } catch (error) {
    console.error('Get Events Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email phone')
      .populate('attendees', 'name email');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Get Event Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create event
router.post('/', auth, authorize('organizer', 'admin'), async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      organizer: req.user._id,
      availableTickets: req.body.totalTickets,
    };

    const event = new Event(eventData);
    await event.save();

    res.status(201).json({
      message: 'Event created successfully',
      event,
    });
  } catch (error) {
    console.error('Create Event Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update event
router.put('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this event' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Event updated successfully',
      event: updatedEvent,
    });
  } catch (error) {
    console.error('Update Event Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete event
router.delete('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this event' });
    }

    await event.deleteOne();

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete Event Error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;