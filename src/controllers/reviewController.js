import Booking from '../models/Booking.js'
import Review from '../models/Review.js'
import { httpError } from '../utils/http.js'

export async function createReview(req, res) {
  const booking = await Booking.findOne({
    _id: req.body.bookingId,
    guest: req.user.id,
    status: 'confirmed',
    checkOut: { $lte: new Date() },
  })
  if (!booking) throw httpError(403, 'Reviews are available only after your completed stay')
  const review = await Review.create({
    listing: booking.listing,
    booking: booking.id,
    guest: req.user.id,
    rating: req.body.rating,
    comment: req.body.comment,
  })
  res.status(201).json({ data: review })
}

export async function listingReviews(req, res) {
  const reviews = await Review.find({ listing: req.params.listingId })
    .populate('guest', 'name')
    .sort({ createdAt: -1 })
  res.json({ data: reviews })
}
