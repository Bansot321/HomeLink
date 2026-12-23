import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import authRoutes from './routes/authRoutes.js'

dotenv.config()

const app = express()

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)

app.use(express.json())

// API ROUTES
app.use('/api/auth', authRoutes)

// HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'HomeLink API is running.',
  })
})

// START SERVER
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`HomeLink server running on port ${PORT}`)
})
