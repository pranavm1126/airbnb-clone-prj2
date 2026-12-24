import { z } from 'zod'

const coordinatesSchema = z.tuple([
  z.coerce.number().min(-180).max(180),
  z.coerce.number().min(-90).max(90),
])

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(100),
  role: z.enum(['guest', 'host']).default('guest'),
})

export const loginSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(100),
})

export const listingSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(20).max(3000),
  propertyType: z.string().trim().min(2).max(40),
  location: z.object({
    city: z.string().trim().min(2).max(80),
    country: z.string().trim().min(2).max(80),
    address: z.string().trim().max(180).optional().default(''),
    coordinates: coordinatesSchema,
  }),
  pricePerNight: z.coerce.number().positive().max(100000),
  maxGuests: z.coerce.number().int().min(1).max(30),
  amenities: z.array(z.string().trim().min(1).max(40)).max(30).default([]),
  images: z.array(z.url().max(1000)).max(10).default([]),
})

export const bookingSchema = z.object({
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  guests: z.coerce.number().int().min(1).max(30),
})

export const listingSearchSchema = z.object({
  city: z.string().trim().max(80).optional(),
  propertyType: z.string().trim().max(40).optional(),
  guests: z.coerce.number().int().min(1).max(30).optional(),
  minPrice: z.coerce.number().positive().max(100000).optional(),
  maxPrice: z.coerce.number().positive().max(100000).optional(),
  checkIn: z.iso.date().optional(),
  checkOut: z.iso.date().optional(),
}).refine((query) => query.minPrice === undefined || query.maxPrice === undefined || query.minPrice <= query.maxPrice, {
  message: 'Minimum price cannot exceed maximum price',
}).refine((query) => Boolean(query.checkIn) === Boolean(query.checkOut), {
  message: 'Both check-in and check-out dates are required',
}).refine((query) => !query.checkIn || new Date(query.checkOut) > new Date(query.checkIn), {
  message: 'Check-out must be after check-in',
})

export const reviewSchema = z.object({
  bookingId: z.string().regex(/^[a-f\d]{24}$/i),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(1200),
})

