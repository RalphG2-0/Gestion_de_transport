const express = require('express')
const Vehicule = require('../models/Vehicule')
const Trajet = require('../models/Trajet')
const Utilisateur = require('../models/Utilisateur')
const { auth, roles } = require('../middleware/auth')
const erreur = require('../middleware/erreur')

const router = express.Router()
router.use(auth, roles('admin'))

const verifierChauffeur = async (id) => {
  if (!id) return true
  const u = await Utilisateur.findById(id)
  return u && u.role === 'chauffeur'
}

router.get('/', async (req, res) => {
  try {
    res.json(await Vehicule.find().populate('chauffeur', 'nom email'))
  } catch (err) { erreur(res, err) }
})

router.post('/', async (req, res) => {
  try {
    const { immatriculation, capacite, chauffeur } = req.body
    if (!immatriculation || !capacite)
      return res.status(400).json({ message: 'Immatriculation et capacité requises' })
    if (!(await verifierChauffeur(chauffeur)))
      return res.status(400).json({ message: "Ce chauffeur n'existe pas" })

    res.status(201).json(await Vehicule.create({ immatriculation, capacite, chauffeur }))
  } catch (err) { erreur(res, err) }
})

router.put('/:id', async (req, res) => {
  try {
    const { immatriculation, capacite, chauffeur } = req.body
    if (!(await verifierChauffeur(chauffeur)))
      return res.status(400).json({ message: "Ce chauffeur n'existe pas" })

    const v = await Vehicule.findByIdAndUpdate(
      req.params.id,
      { immatriculation, capacite, chauffeur },
      { new: true, runValidators: true, omitUndefined: true }
    )
    if (!v) return res.status(404).json({ message: 'Véhicule introuvable' })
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