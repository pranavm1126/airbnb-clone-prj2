import mongoose from 'mongoose'
import Booking from '../models/Booking.js'
import Listing from '../models/Listing.js'
import Review from '../models/Review.js'
import { listingSearchSchema } from '../middleware/validationSchemas.js'
import { httpError } from '../utils/http.js'

export async function searchListings(req, res) {
  const parsed = listingSearchSchema.safeParse(req.query)
  if (!parsed.success) throw httpError(400, parsed.error.issues[0]?.message ?? 'Invalid search filters')
  const { city, propertyType, guests, minPrice, maxPrice, checkIn, checkOut } = parsed.data
  const filter = {}
  if (city) filter['location.city'] = { $regex: escapeRegExp(city), $options: 'i' }
  if (propertyType) filter.propertyType = { $regex: `^${escapeRegExp(propertyType)}$`, $options: 'i' }
  if (guests) filter.maxGuests = { $gte: guests }
  if (minPrice || maxPrice) {
    filter.pricePerNight = {}
    if (minPrice) filter.pricePerNight.$gte = minPrice
    if (maxPrice) filter.pricePerNight.$lte = maxPrice
  }
  let listings = await Listing.find(filter).populate('host', 'name').sort({ createdAt: -1 }).limit(100)

  if (checkIn && checkOut) {
    const occupiedIds = await Booking.distinct('listing', {
      status: 'confirmed',
      checkIn: { $lt: new Date(checkOut) },
      checkOut: { $gt: new Date(checkIn) },
    })
    const occupied = new Set(occupiedIds.map((id) => id.toString()))
    listings = listings.filter((listing) => !occupied.has(listing.id))
  }

  const listingIds = listings.map((listing) => listing._id)
  const ratings = await Review.aggregate([
    { $match: { listing: { $in: listingIds } } },
    { $group: { _id: '$listing', average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])
  const ratingByListing = new Map(ratings.map((item) => [item._id.toString(), item]))
  res.json({
    data: listings.map((listing) => ({
      ...listing.toJSON(),
      reviewSummary: ratingByListing.get(listing.id) ?? { average: null, count: 0 },
    })),
  })
}

export async function getListing(req, res) {
  const listing = await Listing.findById(req.params.id).populate('host', 'name')
  if (!listing) throw httpError(404, 'Listing not found')
  const reviews = await Review.find({ listing: listing.id }).populate('guest', 'name').sort({ createdAt: -1 })
  const summary = await Review.aggregate([
    { $match: { listing: new mongoose.Types.ObjectId(listing.id) } },
    { $group: { _id: '$listing', average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])
  res.json({ data: { listing, reviews, reviewSummary: summary[0] ?? { average: null, count: 0 } } })
}

export async function createListing(req, res) {
  const listing = await Listing.create({ ...req.body, host: req.user.id })
  res.status(201).json({ data: listing })
}

export async function updateListing(req, res) {
  const listing = await Listing.findOneAndUpdate(
    { _id: req.params.id, host: req.user.id },
    req.body,
    { new: true, runValidators: true },
  )
  if (!listing) throw httpError(404, 'Listing not found or you do not own it')
  res.json({ data: listing })
}

export async function deleteListing(req, res) {
  const listing = await Listing.findOne({ _id: req.params.id, host: req.user.id })
  if (!listing) throw httpError(404, 'Listing not found or you do not own it')
  const hasBookings = await Booking.exists({ listing: listing.id, status: 'confirmed', checkOut: { $gt: new Date() } })
  if (hasBookings) throw httpError(409, 'A listing with upcoming bookings cannot be deleted')
  await listing.deleteOne()
  res.status(204).end()
}

export async function hostListings(req, res) {
  const listings = await Listing.find({ host: req.user.id }).sort({ createdAt: -1 })
  const listingIds = listings.map((listing) => listing._id)
  const [bookings, reviews] = await Promise.all([
    Booking.find({ listing: { $in: listingIds } }).populate('guest', 'name').populate('listing').sort({ checkIn: 1 }),
    Review.aggregate([
      { $match: { listing: { $in: listingIds } } },
      { $group: { _id: '$listing', average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
  ])
  res.json({ data: { listings, bookings, reviews } })
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
