const express = require('express')
const crypto = require('crypto')
const Eleve = require('../models/Eleve')
const Abonnement = require('../models/Abonnement')
const { auth, roles } = require('../middleware/auth')
const erreur = require('../middleware/erreur')

const router = express.Router()

const genererCode = () => crypto.randomBytes(3).toString('hex').toUpperCase()
const echapperRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const CHAMPS = ['nom', 'prenom', 'dateNaissance', 'classe', 'nomParent',
  'telephoneParent', 'adresse', 'statut']

const extraire = (body) => {
  const d = {}
  for (const c of CHAMPS) if (body[c] !== undefined) d[c] = body[c]
  if (d.telephoneParent) d.telephoneParent = String(d.telephoneParent).replace(/[\s.-]/g, '')
  return d
}

// Admin: enroll a student, a code is generated
router.post('/', auth, roles('admin'), async (req, res) => {
  try {
    const donnees = extraire(req.body)
    for (let i = 0; i < 5; i++) {
      try {
        const eleve = await Eleve.create({ ...donnees, codeInscription: genererCode() })
        return res.status(201).json(eleve)
      } catch (err) {
        if (err.code !== 11000 || !err.keyPattern?.codeInscription) throw err
      }
    }
    res.status(500).json({ message: 'Impossible de générer un code' })
  } catch (err) { erreur(res, err) }
})

// Admin: list students (?q=recherche), with their active route
router.get('/', auth, roles('admin'), async (req, res) => {
  try {
    const filtre = {}
    if (req.query.q) {
      const re = new RegExp(echapperRegex(req.query.q.trim()), 'i')
      filtre.$or = [{ nom: re }, { prenom: re }, { classe: re }, { nomParent: re }]
    }
    const eleves = await Eleve.find(filtre).sort({ nom: 1 }).populate('parent', 'nom email')
    const abos = await Abonnement.find({ statut: 'actif', eleve: { $in: eleves.map(e => e._id) } })
      .populate('trajet', 'nom')
    const parEleve = new Map(abos.map(a => [String(a.eleve), a.trajet]))

    res.json(eleves.map(e => ({ ...e.toObject(), trajet: parEleve.get(String(e._id)) || null })))
  } catch (err) { erreur(res, err) }
})

// Admin: edit a student (the code and the parent link cannot be edited here)
router.put('/:id', auth, roles('admin'), async (req, res) => {
  try {
    const eleve = await Eleve.findById(req.params.id)
    if (!eleve) return res.status(404).json({ message: 'Élève introuvable' })
    eleve.set(extraire(req.body))
    await eleve.save()
    res.json(eleve)
  } catch (err) { erreur(res, err) }
})

// Admin: new code for a student not yet linked to a parent
router.put('/:id/regenerer-code', auth, roles('admin'), async (req, res) => {
  try {
    const eleve = await Eleve.findOneAndUpdate(
      { _id: req.params.id, parent: null },
      { codeInscription: genererCode() },
      { new: true }
    )
    if (!eleve)
      return res.status(404).json({ message: 'Élève introuvable ou déjà rattaché à un parent' })
    res.json(eleve)
  } catch (err) { erreur(res, err) }
})

// Admin: delete a student without subscriptions
router.delete('/:id', auth, roles('admin'), async (req, res) => {
  try {
    if (await Abonnement.exists({ eleve: req.params.id }))
      return res.status(409).json({ message: "Cet élève a des abonnements : passez-le plutôt en statut « inactif »" })
    const e = await Eleve.findByIdAndDelete(req.params.id)
    if (!e) return res.status(404).json({ message: 'Élève introuvable' })
    res.json({ message: 'Élève supprimé' })
  } catch (err) { erreur(res, err) }
})

// Parent: list my children
router.get('/mes-enfants', auth, roles('parent'), async (req, res) => {
  try {
    res.json(await Eleve.find({ parent: req.user.id }).select('-codeInscription'))
  } catch (err) { erreur(res, err) }
})

module.exports = router