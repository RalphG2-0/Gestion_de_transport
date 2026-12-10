const mongoose = require('mongoose')

module.exports = mongoose.model('Utilisateur', new mongoose.Schema({
  nom: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  motDePasse: { type: String, required: true },
  role: { type: String, enum: ['parent', 'chauffeur', 'admin'], default: 'parent' }
}))