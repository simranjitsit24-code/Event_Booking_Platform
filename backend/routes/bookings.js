const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { auth } = require('../middleware/auth');

// Create booking
router.post('/', auth, async (req, res) => {
  try {
    const { eventId, tickets, paymentMethod } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.availableTickets < tickets) {
      return res.status(400).json({ error: 'Not enough tickets available' });
    }

    const totalAmount = event.price * tickets;

    const booking = new Booking({
      user: req.user._id,
      event: eventId,
      tickets,
      totalAmount,
      paymentMethod,
      status: 'pending',
    });

    await booking.save();

    event.availableTickets -= tickets;
    event.attendees.push(req.user._id);
    await event.save();

    res.status(201).json({
      message: 'Booking created successfully',
      booking,
    });
  } catch (error) {
    console.error('Create Booking Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event', 'title date time location image')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error('Get Bookings Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Cancel booking
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    const event = await Event.findById(booking.event);
    if (event) {
      event.availableTickets += booking.tickets;
      event.attendees = event.attendees.filter(
        attendeeId => attendeeId.toString() !== req.user._id.toString()
      );
      await event.save();
    }

    res.json({
      message: 'Booking cancelled successfully',
      booking,
    });
  } catch (error) {
    console.error('Cancel Booking Error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;