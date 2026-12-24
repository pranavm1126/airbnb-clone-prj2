import mongoose from 'mongoose'
import { ZodError } from 'zod'

export function notFound(_req, _res, next) {
  next(Object.assign(new Error('Route not found'), { status: 404 }))
}

export function errorHandler(error, _req, res, _next) {
  let status = error.status ?? 500
  let message = error.message ?? 'Internal server error'

  if (error instanceof mongoose.Error.CastError || error instanceof ZodError) {
    status = 400
    message = 'Invalid request data'
  } else if (error.code === 11000) {
    status = 409
    message = 'This record already exists'
  } else if (error instanceof mongoose.Error.ValidationError) {
    status = 400
    message = Object.values(error.errors)[0]?.message ?? 'Invalid request data'
  }

  if (status >= 500) console.error(error)
  res.status(status).json({ error: { message } })
}
