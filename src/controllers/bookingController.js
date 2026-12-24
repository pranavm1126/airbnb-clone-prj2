import mongoose from 'mongoose'
import Booking from '../models/Booking.js'
import Listing from '../models/Listing.js'
import { countNights, isValidStay } from '../utils/booking.js'
import { httpError } from '../utils/http.js'

export async function createBooking(req, res) {
  const { checkIn, checkOut, guests } = req.body
  if (!isValidStay(checkIn, checkOut)) throw httpError(400, 'Choose valid future check-in and check-out dates')
  const listing = await Listing.findById(req.params.listingId)
  if (!listing) throw httpError(404, 'Listing not found')
  if (listing.host.toString() === req.user.id) throw httpError(403, 'You cannot book your own listing')
  if (guests > listing.maxGuests) throw httpError(400, `This listing accommodates up to ${listing.maxGuests} guests`)

  const session = await mongoose.startSession()
  let booking
  try {
    await session.withTransaction(async () => {
      const lock = await Listing.updateOne(
        { _id: listing.id },
        { $inc: { availabilityVersion: 1 } },
        { session },
      )
      if (lock.modifiedCount !== 1) throw httpError(404, 'Listing not found')

      const conflict = await Booking.exists({
        listing: listing.id,
        status: 'confirmed',
        checkIn: { $lt: new Date(checkOut) },
        checkOut: { $gt: new Date(checkIn) },
      }).session(session)
      if (conflict) throw httpError(409, 'Those dates are no longer available')

      const totalPrice = countNights(checkIn, checkOut) * listing.pricePerNight
      ;[booking] = await Booking.create(
        [{ guest: req.user.id, listing: listing.id, checkIn, checkOut, guests, totalPrice }],
        { session },
      )
    })
  } finally {
    await session.endSession()
  }
  res.status(201).json({ data: booking })
}

export async function myBookings(req, res) {
  const bookings = await Booking.find({ guest: req.user.id })
    .populate('listing')
    .sort({ checkIn: -1 })
  res.json({ data: bookings })
}

export async function cancelBooking(req, res) {
  const booking = await Booking.findOne({ _id: req.params.id, guest: req.user.id })
  if (!booking) throw httpError(404, 'Booking not found')
  if (booking.status === 'cancelled') throw httpError(409, 'Booking is already cancelled')
  if (booking.checkIn <= new Date()) throw httpError(400, 'A stay that has started cannot be cancelled')
  booking.status = 'cancelled'
  await booking.save()
  res.json({ data: booking })
}
