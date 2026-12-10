const express = require('express')
const Trajet = require('../models/Trajet')
const Vehicule = require('../models/Vehicule')
const Abonnement = require('../models/Abonnement')
const { auth, roles } = require('../middleware/auth')
const erreur = require('../middleware/erreur')

const router = express.Router()
router.use(auth)

// Admin + parents: list all routes
router.get('/', roles('admin', 'parent'), async (req, res) => {
  try {
    res.json(await Trajet.find().populate('vehicule', 'immatriculation capacite'))
  } catch (err) { erreur(res, err) }
})

// Driver: my routes with the students on each one
router.get('/mes-trajets', roles('chauffeur'), async (req, res) => {
  try {
    const vehicules = await Vehicule.find({ chauffeur: req.user.id }).select('_id')
    const trajets = await Trajet.find({ vehicule: { $in: vehicules.map(v => v._id) } })
      .populate('vehicule', 'immatriculation capacite')

    const resultat = await Promise.all(trajets.map(async (t) => {
      const abos = await Abonnement.find({ trajet: t._id, statut: 'actif' })
        .populate('eleve', 'nom classe')
      return { ...t.toObject(), eleves: abos.map(a => a.eleve) }
    }))
    res.json(resultat)
  } catch (err) { erreur(res, err) }
})

router.post('/', roles('admin'), async (req, res) => {
  try {
    const { nom, heureDepart, vehicule } = req.body
    if (!nom) return res.status(400).json({ message: 'Nom requis' })
    if (vehicule && !(await Vehicule.exists({ _id: vehicule })))
      return res.status(400).json({ message: "Ce véhicule n'existe pas" })

    res.status(201).json(await Trajet.create({ nom, heureDepart, vehicule }))
  } catch (err) { erreur(res, err) }
})

router.put('/:id', roles('admin'), async (req, res) => {
  try {
    const { nom, heureDepart, vehicule } = req.body
    if (vehicule && !(await Vehicule.exists({ _id: vehicule })))
      return res.status(400).json({ message: "Ce véhicule n'existe pas" })

    const t = await Trajet.findByIdAndUpdate(
      req.params.id,
      { nom, heureDepart, vehicule },
      { new: true, runValidators: true, omitUndefined: true }
    )
    if (!t) return res.status(404).json({ message: 'Trajet introuvable' })
    res.json(t)
  } catch (err) { erreur(res, err) }
})

router.delete('/:id', roles('admin'), async (req, res) => {
  try {
    if (await Abonnement.exists({ trajet: req.params.id, statut: 'actif' }))
      return res.status(409).json({ message: 'Des abonnements actifs utilisent ce trajet' })
    const t = await Trajet.findByIdAndDelete(req.params.id)
    if (!t) return res.status(404).json({ message: 'Trajet introuvable' })
    res.json({ message: 'Trajet supprimé' })
  } catch (err) { erreur(res, err) }
})

module.exports = router