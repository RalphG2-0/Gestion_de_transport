const mongoose = require('mongoose')

module.exports = mongoose.model('Trajet', new mongoose.Schema({
  nom: { type: String, required: true },      // ex. Bonamoussadi → Akwa
  heureDepart: String,
  vehicule: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicule' }
}))