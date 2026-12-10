const mongoose = require('mongoose')

const schema = new mongoose.Schema({
  abonnement: { type: mongoose.Schema.Types.ObjectId, ref: 'Abonnement', required: true },
  mois: { type: String, required: true },   // format "2026-12"
  montant: { type: Number, required: true },
  statut: { type: String, enum: ['en_attente', 'paye', 'en_retard'], default: 'en_attente' },
  datePaiement: Date,
  modePaiement: { type: String, enum: ['especes', 'mobile_money', 'virement'] }
})

// One payment per subscription per month
schema.index({ abonnement: 1, mois: 1 }, { unique: true })

module.exports = mongoose.model('Paiement', schema)const mongoose = require('mongoose')

const schema = new mongoose.Schema({
  abonnement: { type: mongoose.Schema.Types.ObjectId, ref: 'Abonnement', required: true },
  mois: { type: String, required: true },   // format "2026-12"
  montant: { type: Number, required: true },
  statut: { type: String, enum: ['en_attente', 'paye', 'en_retard'], default: 'en_attente' },
  datePaiement: Date,
  modePaiement: { type: String, enum: ['especes', 'mobile_money', 'virement'] }
})

// One payment per subscription per month
schema.index({ abonnement: 1, mois: 1 }, { unique: true })

module.exports = mongoose.model('Paiement', schema)