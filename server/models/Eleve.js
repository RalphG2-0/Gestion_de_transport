const mongoose = require('mongoose')

module.exports = mongoose.model('Eleve', new mongoose.Schema({
  nom: { type: String, required: true },
  classe: String,
  codeInscription: { type: String, unique: true, required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur', default: null }
}))