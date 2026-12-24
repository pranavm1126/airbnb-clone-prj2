import { Router } from 'express'
import {
  createListing,
  deleteListing,
  getListing,
  hostListings,
  searchListings,
  updateListing,
} from '../controllers/listingController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { listingSchema } from '../middleware/validationSchemas.js'
import { asyncHandler } from '../utils/http.js'

const router = Router()
router.get('/', asyncHandler(searchListings))
router.get('/host/mine', requireAuth, requireRole('host'), asyncHandler(hostListings))
router.get('/:id', asyncHandler(getListing))
router.post('/', requireAuth, requireRole('host'), validate(listingSchema), asyncHandler(createListing))
router.put('/:id', requireAuth, requireRole('host'), validate(listingSchema), asyncHandler(updateListing))
router.delete('/:id', requireAuth, requireRole('host'), asyncHandler(deleteListing))
export default router
