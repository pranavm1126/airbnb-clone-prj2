import { Router } from 'express'
import { cancelBooking, createBooking, myBookings } from '../controllers/bookingController.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { bookingSchema } from '../middleware/validationSchemas.js'
import { asyncHandler } from '../utils/http.js'

const router = Router()
router.use(requireAuth)
router.get('/mine', asyncHandler(myBookings))
router.post('/:listingId', validate(bookingSchema), asyncHandler(createBooking))
router.patch('/:id/cancel', asyncHandler(cancelBooking))
export default router
