const mongoose = require('mongoose')

module.exports = mongoose.model('Vehicule', new mongoose.Schema({
  immatriculation: { type: String, unique: true, required: true, uppercase: true, trim: true },
  marque: { type: String, required: true, trim: true },
  modele: { type: String, required: true, trim: true },
  capacite: { type: Number, required: true, min: 1 },
  etat: { type: String, enum: ['disponible', 'en_maintenance', 'hors_service'], default: 'disponible' },
  notes: { type: String, trim: true }
}, { timestamps: true }))