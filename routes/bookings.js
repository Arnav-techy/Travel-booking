const express = require('express');
const Booking = require('../models/Booking');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes are protected with auth middleware
router.use(auth);

// POST /api/bookings — Create a new booking
router.post('/', async (req, res) => {
  try {
    const {
      destinationName,
      travelDate,
      numberOfTravelers,
      packageType,
      price,
      bookingStatus,
      contactAddress,
    } = req.body;

    const booking = await Booking.create({
      userId: req.userId,
      destinationName,
      travelDate,
      numberOfTravelers,
      packageType,
      price,
      bookingStatus,
      contactAddress,
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/bookings — Get all bookings for logged-in user
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.userId }).sort({
      createdAt: -1,
    });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/bookings/:id — Get a single booking
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/bookings/:id — Update a booking
router.put('/:id', async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/bookings/:id — Delete a booking
router.delete('/:id', async (req, res) => {
  try {
    const booking = await Booking.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
