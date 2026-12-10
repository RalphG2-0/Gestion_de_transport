const mongoose = require('mongoose')

module.exports = mongoose.model('Vehicule', new mongoose.Schema({
  immatriculation: { type: String, unique: true, required: true },
  capacite: { type: Number, required: true },
  chauffeur: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur' }
}))