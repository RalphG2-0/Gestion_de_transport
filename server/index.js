require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const app = express()
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }))
app.use(express.json())

app.get('/', (req, res) => res.send('API Transport Scolaire OK'))
app.get('/api/health', (req, res) => res.json({ ok: true }))

app.use('/api/auth', require('./routes/auth'))
app.use('/api/eleves', require('./routes/eleves'))
app.use('/api/vehicules', require('./routes/vehicules'))
app.use('/api/trajets', require('./routes/trajets'))
app.use('/api/abonnements', require('./routes/abonnements'))
app.use('/api/paiements', require('./routes/paiements'))

const port = process.env.PORT || 5000
const mongoUri = process.env.MONGO_URI
if (!mongoUri) {
  console.error('MONGO_URI est requis dans server/.env')
  process.exit(1)
}

mongoose.connect(mongoUri)
  .then(() => {
    console.log('MongoDB connecté')
    app.listen(port, () =>
      console.log(`API sur http://localhost:${port}`))
  })
  .catch(err => console.error(err))