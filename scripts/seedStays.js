import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import { connectDatabase } from '../src/config/database.js'
import Listing from '../src/models/Listing.js'
import User from '../src/models/User.js'

const demoStays = [
  {
    title: 'The Monsoon Glasshouse',
    description: 'Wake up among the tea gardens in this light-filled hideaway. Sip coffee on the veranda, watch the mist move across the hills, and come home to a cozy fireplace after a day exploring Munnar.',
    propertyType: 'Cabin',
    location: { city: 'Munnar', country: 'India', address: 'Tea Garden Road', coordinates: [77.0595, 10.0889] },
    pricePerNight: 6800,
    maxGuests: 3,
    amenities: ['Mountain view', 'Fireplace', 'Breakfast nook', 'Free parking'],
    images: ['https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80'],
  },
  {
    title: 'Slow Days by the Sea',
    description: 'A breezy, sunlit home tucked beside the coast. Spend the morning on the shaded balcony, walk to the beach for a swim, then gather around the long dining table for a relaxed dinner.',
    propertyType: 'Apartment',
    location: { city: 'Candolim', country: 'India', address: 'North Goa', coordinates: [73.7622, 15.5187] },
    pricePerNight: 5400,
    maxGuests: 4,
    amenities: ['Balcony', 'Kitchen', 'Air conditioning', 'Beach access'],
    images: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'],
  },
  {
    title: 'A Little House Above the Ganges',
    description: 'Find a quieter rhythm in this warm riverside home. The private terrace looks toward the foothills, while cafes and riverside walking paths are an easy stroll away.',
    propertyType: 'House',
    location: { city: 'Rishikesh', country: 'India', address: 'Tapovan', coordinates: [78.2676, 30.0869] },
    pricePerNight: 4200,
    maxGuests: 5,
    amenities: ['River view', 'Private terrace', 'Kitchen', 'Yoga space'],
    images: ['https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80'],
  },
  {
    legacy: { title: 'Ubud Garden Hideaway', city: 'Ubud' },
    title: 'Palace Lane Rooftop Stay',
    description: 'A colorful haveli-inspired home tucked into Jaipur’s old city. Start the day with chai on the rooftop terrace, then wander nearby bazaars, craft shops, and historic lanes.',
    propertyType: 'House',
    location: { city: 'Jaipur', country: 'India', address: 'Pink City', coordinates: [75.7873, 26.9124] },
    pricePerNight: 5200,
    maxGuests: 3,
    amenities: ['Rooftop terrace', 'Air conditioning', 'Kitchen', 'Market nearby'],
    images: ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80'],
  },
  {
    legacy: { title: 'The Kyoto Courtyard Loft', city: 'Kyoto' },
    title: 'Alleppey Backwater Cottage',
    description: 'A slow-living cottage beside Kerala’s quiet backwaters. Watch houseboats drift past from the veranda, enjoy the garden breeze, and explore the canals at an easy pace.',
    propertyType: 'Cottage',
    location: { city: 'Alappuzha', country: 'India', address: 'Backwater village', coordinates: [76.3388, 9.4981] },
    pricePerNight: 4800,
    maxGuests: 4,
    amenities: ['Backwater view', 'Veranda', 'Garden', 'Breakfast nook'],
    images: ['https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80'],
  },
  {
    legacy: { title: 'Blue Hour on the Aegean', city: 'Oia' },
    title: 'Coorg Coffee Estate Cottage',
    description: 'A cozy cottage surrounded by coffee plants and forested hills. Spend the day on estate walks, listen to the rain from the covered porch, and settle in for a peaceful night.',
    propertyType: 'Cottage',
    location: { city: 'Madikeri', country: 'India', address: 'Coorg coffee country', coordinates: [75.7382, 12.3375] },
    pricePerNight: 5600,
    maxGuests: 3,
    amenities: ['Coffee estate', 'Mountain view', 'Covered porch', 'Free parking'],
    images: ['https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80'],
  },
  {
    title: 'The Manali Cedar Chalet',
    description: 'A snug cedar-lined chalet with a balcony looking toward the Himalayan foothills. Come back from a mountain walk to a warm cup of tea and a quiet evening by the window.',
    propertyType: 'Cabin',
    location: { city: 'Manali', country: 'India', address: 'Old Manali', coordinates: [77.1887, 32.2396] },
    pricePerNight: 7500,
    maxGuests: 4,
    amenities: ['Mountain view', 'Balcony', 'Heating', 'Workspace'],
    images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80'],
  },
  {
    title: 'Pondicherry French Quarter Home',
    description: 'A cheerful heritage-style home with bright shutters and a leafy courtyard. Walk to the promenade, browse neighborhood bakeries, and return for a relaxed afternoon at home.',
    propertyType: 'House',
    location: { city: 'Puducherry', country: 'India', address: 'White Town', coordinates: [79.8300, 11.9416] },
    pricePerNight: 3900,
    maxGuests: 3,
    amenities: ['Courtyard', 'Bicycles', 'Kitchen', 'Walkable neighborhood'],
    images: ['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80'],
  },
  {
    title: 'Udaipur Lakeview Haveli',
    description: 'A welcoming old-city stay with a small terrace and glimpses of Lake Pichola. Explore the lanes on foot, then take in the evening colors from the rooftop.',
    propertyType: 'Apartment',
    location: { city: 'Udaipur', country: 'India', address: 'Old City', coordinates: [73.6833, 24.5760] },
    pricePerNight: 6100,
    maxGuests: 4,
    amenities: ['Lake view', 'Rooftop terrace', 'Air conditioning', 'Kitchenette'],
    images: ['https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80'],
  },
]

async function seedStays() {
  await connectDatabase()
  let host = await User.findOne({ role: 'host' }).sort({ createdAt: 1 })
  if (!host) {
    host = await User.create({
      name: 'Stayfinder Demo Host',
      email: 'demo-host@stayfinder.invalid',
      role: 'host',
      passwordHash: await bcrypt.hash(randomBytes(32).toString('base64url'), 12),
    })
  }

  let added = 0
  let updated = 0
  for (const stay of demoStays) {
    const { legacy, ...listing } = stay
    const currentFilter = { host: host._id, title: listing.title, 'location.city': listing.location.city }
    const current = await Listing.findOne(currentFilter)
    if (current) {
      const imagesChanged =
        current.images.length !== listing.images.length ||
        listing.images.some((image, index) => current.images[index] !== image)
      if (imagesChanged) {
        await Listing.updateOne({ _id: current._id }, { $set: { images: listing.images } })
        updated += 1
      }
      continue
    }

    if (legacy) {
      const previous = await Listing.findOne({
        host: host._id,
        title: legacy.title,
        'location.city': legacy.city,
      })
      if (previous) {
        await Listing.updateOne({ _id: previous._id }, { $set: { ...listing, host: host._id } })
        updated += 1
        continue
      }
    }

    const result = await Listing.updateOne(
      currentFilter,
      { $setOnInsert: { ...listing, host: host._id } },
      { upsert: true },
    )
    if (result.upsertedCount) added += 1
  }

  console.log(`Added ${added} and updated ${updated} sample stays; ${demoStays.length} Indian sample stays are available.`)
}

try {
  await seedStays()
} catch (error) {
  console.error('Unable to seed sample stays:', error)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
