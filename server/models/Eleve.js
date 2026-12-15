const mongoose = require('mongoose')

module.exports = mongoose.model('Eleve', new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  prenom: { type: String, required: true, trim: true },
  dateNaissance: { type: Date, required: true },
  classe: { type: String, required: true, trim: true },
  nomParent: { type: String, required: true, trim: true },
  telephoneParent: { type: String, required: true, match: /^(\+237)?6\d{8}$/ },
  adresse: { type: String, trim: true },
  statut: { type: String, enum: ['inscrit', 'en_attente', 'inactif'], default: 'inscrit' },
  codeInscription: { type: String, unique: true, required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur', default: null }
}, { timestamps: true }))