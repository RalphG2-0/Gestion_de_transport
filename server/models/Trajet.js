const mongoose = require('mongoose')

const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/

const schema = new mongoose.Schema({
  nom: String,                                   // généré : "départ → destination"
  depart: { type: String, required: true, trim: true },
  destination: { type: String, required: true, trim: true },
  arrets: [String],
  heureDepart: { type: String, required: true, match: HEURE },
  heureArrivee: { type: String, match: HEURE },
  vehicule: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicule', required: true },
  chauffeur: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur', required: true }
}, { timestamps: true })

schema.pre('validate', function () {
  this.nom = `${this.depart} → ${this.destination}`
})

module.exports = mongoose.model('Trajet', schema)