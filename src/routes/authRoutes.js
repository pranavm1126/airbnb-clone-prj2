import { Router } from 'express'
import { currentUser, login, register } from '../controllers/authController.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { loginSchema, registerSchema } from '../middleware/validationSchemas.js'
import { asyncHandler } from '../utils/http.js'

const router = Router()
router.post('/register', validate(registerSchema), asyncHandler(register))
router.post('/login', validate(loginSchema), asyncHandler(login))
router.get('/me', requireAuth, asyncHandler(currentUser))
export default router
