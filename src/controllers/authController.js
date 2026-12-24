import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { httpError } from '../utils/http.js'

function tokenFor(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured')
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role }
}

export async function register(req, res) {
  const existing = await User.exists({ email: req.body.email })
  if (existing) throw httpError(409, 'An account with this email already exists')
  const passwordHash = await bcrypt.hash(req.body.password, 12)
  const user = await User.create({ ...req.body, passwordHash })
  res.status(201).json({ data: { user: publicUser(user), token: tokenFor(user) } })
}

export async function login(req, res) {
  const user = await User.findOne({ email: req.body.email }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    throw httpError(401, 'Email or password is incorrect')
  }
  res.json({ data: { user: publicUser(user), token: tokenFor(user) } })
}

export function currentUser(req, res) {
  res.json({ data: { user: publicUser(req.user) } })
}
