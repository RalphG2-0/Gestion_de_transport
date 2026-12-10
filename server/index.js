require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => res.send('API Transport Scolaire OK'))
app.get('/api/health', (req, res) => res.json({ ok: true }))

app.use('/api/auth', require('./routes/auth'))
app.use('/api/eleves', require('./routes/eleves'))
app.use('/api/vehicules', require('./routes/vehicules'))
app.use('/api/trajets', require('./routes/trajets'))
app.use('/api/abonnements', require('./routes/abonnements'))
app.use('/api/paiements', require('./routes/paiements'))

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connecté')
    app.listen(process.env.PORT, () =>
      console.log(`API sur http://localhost:${process.env.PORT}`))
  })
  .catch(err => console.error(err))