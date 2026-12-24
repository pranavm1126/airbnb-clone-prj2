import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { httpError } from '../utils/http.js'
import { asyncHandler } from '../utils/http.js'

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) throw httpError(401, 'Sign in to continue')
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured')

  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw httpError(401, 'Your session is invalid or has expired')
  }

  const user = await User.findById(payload.sub)
  if (!user) throw httpError(401, 'Your account could not be found')
  req.user = user
  next()
})

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(httpError(403, 'You do not have permission to perform this action'))
    }
    next()
  }
}
