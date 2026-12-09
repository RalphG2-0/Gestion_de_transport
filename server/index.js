require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ ok: true }))

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connecté')
    app.listen(process.env.PORT, () =>
      console.log(`API sur http://localhost:${process.env.PORT}`))
  })
  .catch(err => console.error(err))