const express = require('express')
const Vehicule = require('../models/Vehicule')
const Trajet = require('../models/Trajet')
const Abonnement = require('../models/Abonnement')
const { auth, roles } = require('../middleware/auth')
const erreur = require('../middleware/erreur')

const router = express.Router()
router.use(auth, roles('admin'))

const echapperRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const CHAMPS = ['immatriculation', 'marque', 'modele', 'capacite', 'etat', 'notes']

const extraire = (body) => {
  const d = {}
  for (const c of CHAMPS) if (body[c] !== undefined) d[c] = body[c]
  return d
}

// List (?q=recherche)
router.get('/', async (req, res) => {
  try {
    const filtre = {}
    if (req.query.q) {
      const re = new RegExp(echapperRegex(req.query.q.trim()), 'i')
      filtre.$or = [{ immatriculation: re }, { marque: re }, { modele: re }]
    }
    res.json(await Vehicule.find(filtre).sort({ immatriculation: 1 }))
  } catch (err) { erreur(res, err) }
})

router.post('/', async (req, res) => {
  try {
    res.status(201).json(await Vehicule.create(extraire(req.body)))
  } catch (err) { erreur(res, err) }
})

router.put('/:id', async (req, res) => {
  try {
    const v = await Vehicule.findById(req.params.id)
    if (!v) return res.status(404).json({ message: 'Véhicule introuvable' })

    const donnees = extraire(req.body)

    // Capacity cannot drop below the seats already taken on one of its routes
    if (donnees.capacite !== undefined) {
      const trajets = await Trajet.find({ vehicule: v._id }).select('_id')
      for (const t of trajets) {
        const occupes = await Abonnement.countDocuments({ trajet: t._id, statut: 'actif' })
        if (occupes > Number(donnees.capacite))
          return res.status(409).json({
            message: `Capacité trop faible : ${occupes} élèves sont déjà inscrits sur un trajet de ce véhicule`
          })
      }
    }

    v.set(donnees)
    await v.save()
    res.json(v)
  } catch (err) { erreur(res, err) }
})

router.delete('/:id', async (req, res) => {
  try {
    if (await Trajet.exists({ vehicule: req.params.id }))
      return res.status(409).json({ message: 'Ce véhicule est utilisé par un trajet' })
    const v = await Vehicule.findByIdAndDelete(req.params.id)
    if (!v) return res.status(404).json({ message: 'Véhicule introuvable' })
    res.json({ message: 'Véhicule supprimé' })
  } catch (err) { erreur(res, err) }
})

module.exports = router