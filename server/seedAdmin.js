require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Utilisateur = require('./models/Utilisateur')

;(async () => {
  await mongoose.connect(process.env.MONGO_URI)
  const email = 'admin@transport.cm'
  if (await Utilisateur.findOne({ email })) {
    console.log('Admin déjà existant')
  } else {
    await Utilisateur.create({
      nom: 'Administrateur',
      email,
      motDePasse: await bcrypt.hash('admin123', 10),
      role: 'admin'
    })
    console.log('Admin créé :', email, '/ admin123')
  }
  await mongoose.disconnect()
})()