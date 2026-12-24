import { Router } from 'express'
import { createReview, listingReviews } from '../controllers/reviewController.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { reviewSchema } from '../middleware/validationSchemas.js'
import { asyncHandler } from '../utils/http.js'

const router = Router()
router.get('/listing/:listingId', asyncHandler(listingReviews))
router.post('/', requireAuth, validate(reviewSchema), asyncHandler(createReview))
export default router
