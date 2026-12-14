const express = require('express')
const Abonnement = require('../models/Abonnement')
const Eleve = require('../models/Eleve')
const Trajet = require('../models/Trajet')
const { auth, roles } = require('../middleware/auth')
const erreur = require('../middleware/erreur')

const router = express.Router()
router.use(auth)

const peupler = (q) => q
  .populate('eleve', 'nom classe')
  .populate('trajet', 'nom heureDepart')

// Admin: subscribe a student to a route
router.post('/', roles('admin'), async (req, res) => {
  try {
    const { eleve, trajet, montantMensuel } = req.body
    if (!eleve || !trajet || !montantMensuel || montantMensuel <= 0)
      return res.status(400).json({ message: 'Élève, trajet et montant mensuel requis' })

    if (!(await Eleve.exists({ _id: eleve })))
      return res.status(404).json({ message: 'Élève introuvable' })

    const t = await Trajet.findById(trajet).populate('vehicule')
    if (!t) return res.status(404).json({ message: 'Trajet introuvable' })

    if (await Abonnement.exists({ eleve, statut: 'actif' }))
      return res.status(409).json({ message: 'Cet élève a déjà un abonnement actif' })

    // Vehicle capacity check
    if (t.vehicule && t.vehicule.etat !== 'disponible')
      return res.status(409).json({ message: "Le véhicule de ce trajet n'est pas disponible" })
    if (t.vehicule) {
      const occupes = await Abonnement.countDocuments({ trajet, statut: 'actif' })
      if (occupes >= t.vehicule.capacite)
        return res.status(409).json({ message: 'Véhicule complet sur ce trajet' })
    }

    res.status(201).json(await Abonnement.create({ eleve, trajet, montantMensuel }))
  } catch (err) { erreur(res, err) }
})

// Admin: list all subscriptions
router.get('/', roles('admin'), async (req, res) => {
  try {
    res.json(await peupler(Abonnement.find()))
  } catch (err) { erreur(res, err) }
})

// Parent: subscriptions of my children
router.get('/mes-abonnements', roles('parent'), async (req, res) => {
  try {
    const enfants = await Eleve.find({ parent: req.user.id }).select('_id')
    res.json(await peupler(Abonnement.find({ eleve: { $in: enfants.map(e => e._id) } })))
  } catch (err) { erreur(res, err) }
})

// Admin: suspend, reactivate or terminate
router.put('/:id/statut', roles('admin'), async (req, res) => {
  try {
    const { statut } = req.body
    if (!['actif', 'suspendu', 'resilie'].includes(statut))
      return res.status(400).json({ message: 'Statut invalide' })

    const abo = await Abonnement.findById(req.params.id)
    if (!abo) return res.status(404).json({ message: 'Abonnement introuvable' })

    if (statut === 'actif' && await Abonnement.exists({
      eleve: abo.eleve, statut: 'actif', _id: { $ne: abo._id }
    })) return res.status(409).json({ message: 'Cet élève a déjà un abonnement actif' })

    abo.statut = statut
    abo.dateFin = statut === 'resilie' ? new Date() : undefined
    await abo.save()
    res.json(abo)
  } catch (err) { erreur(res, err) }
})

module.exports = router