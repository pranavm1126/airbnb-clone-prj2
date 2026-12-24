import mongoose from 'mongoose'

const listingSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    propertyType: { type: String, required: true, trim: true, maxlength: 40 },
    location: {
      city: { type: String, required: true, trim: true, maxlength: 80 },
      country: { type: String, required: true, trim: true, maxlength: 80 },
      address: { type: String, trim: true, maxlength: 180, default: '' },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coordinates) =>
            coordinates.length === 2 &&
            coordinates[0] >= -180 &&
            coordinates[0] <= 180 &&
            coordinates[1] >= -90 &&
            coordinates[1] <= 90,
          message: 'Coordinates must be [longitude, latitude]',
        },
      },
    },
    pricePerNight: { type: Number, required: true, min: 1 },
    maxGuests: { type: Number, required: true, min: 1, max: 30 },
    amenities: [{ type: String, trim: true, maxlength: 40 }],
    images: [{ type: String, trim: true, maxlength: 1000 }],
    availabilityVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
)

listingSchema.index({ 'location.city': 1, pricePerNight: 1 })

export default mongoose.model('Listing', listingSchema)
