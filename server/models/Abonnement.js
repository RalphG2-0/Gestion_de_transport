const mongoose = require('mongoose')

module.exports = mongoose.model('Abonnement', new mongoose.Schema({
  eleve: { type: mongoose.Schema.Types.ObjectId, ref: 'Eleve', required: true },
  trajet: { type: mongoose.Schema.Types.ObjectId, ref: 'Trajet', required: true },
  montantMensuel: { type: Number, required: true },
  dateDebut: { type: Date, default: Date.now },
  dateFin: Date,                       // vide = toujours actif
  statut: { type: String, enum: ['actif', 'suspendu', 'resilie'], default: 'actif' }
}))