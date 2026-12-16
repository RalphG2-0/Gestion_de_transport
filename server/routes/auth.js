const mongoose = require('mongoose')
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Utilisateur = require('../models/Utilisateur')
const Trajet = require('../models/Trajet')
const Eleve = require('../models/Eleve')
const { auth, roles } = require('../middleware/auth')
const erreur = require('../middleware/erreur')

const router = express.Router()

const creerToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })

const normaliser = (s) =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim()

// Finds an unclaimed student matching name + code
// "Jean Paul Mbarga" et "Mbarga Jean Paul" donnent la même clé
const cleNom = (s) => normaliser(s).split(' ').sort().join(' ')

const trouverEleveLibre = async (nomEnfant, codeEleve) => {
  const eleve = await Eleve.findOne({
    codeInscription: (codeEleve || '').trim().toUpperCase(),
    parent: null
  })
  if (!eleve || cleNom(`${eleve.prenom} ${eleve.nom}`) !== cleNom(nomEnfant)) return null
  return eleve
}

const MSG_ELEVE = "Informations de l'élève incorrectes ou déjà utilisées"

// Public, but only with the child's name + the code given by the school
router.post('/register', async (req, res) => {
  try {
    const { nom, email, motDePasse, nomEnfant, codeEleve } = req.body
    if (!nom || !email || !motDePasse || motDePasse.length < 6 || !nomEnfant || !codeEleve)
      return res.status(400).json({ message: 'Tous les champs sont requis (mot de passe : 6 caractères min)' })

    const eleve = await trouverEleveLibre(nomEnfant, codeEleve)
    if (!eleve) return res.status(400).json({ message: MSG_ELEVE })

    if (await Utilisateur.findOne({ email }))
      return res.status(409).json({ message: 'Cet email est déjà utilisé' })

    // Reserve the user id first, then claim the student atomically
    const userId = new mongoose.Types.ObjectId()
    const lie = await Eleve.findOneAndUpdate(
      { _id: eleve._id, parent: null },
      { parent: userId }
    )
    if (!lie) return res.status(400).json({ message: MSG_ELEVE })

    try {
      const hash = await bcrypt.hash(motDePasse, 10)
      const user = await Utilisateur.create({
        _id: userId, nom, email, motDePasse: hash, role: 'parent'
      })
      return res.status(201).json({
        token: creerToken(user),
        user: { id: user._id, nom: user.nom, email: user.email, role: user.role }
      })
    } catch (err) {
      // User creation failed: release the student so the code can be reused
      await Eleve.updateOne({ _id: eleve._id, parent: userId }, { parent: null })
      throw err
    }
  } catch (err) { erreur(res, err) }
})

// Public: login
router.post('/login', async (req, res) => {
  try {
    const { email, motDePasse } = req.body
    const user = await Utilisateur.findOne({ email })
    if (!user || !(await bcrypt.compare(motDePasse || '', user.motDePasse)))
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' })

    res.json({
      token: creerToken(user),
      user: { id: user._id, nom: user.nom, email: user.email, role: user.role }
    })
   } catch (err) {
    erreur(res, err)
  }
})

// Logged-in parent: add another child (same name + code check)
router.post('/lier-eleve', auth, roles('parent'), async (req, res) => {
  try {
    const eleve = await trouverEleveLibre(req.body.nomEnfant, req.body.codeEleve)
    if (!eleve) return res.status(400).json({ message: MSG_ELEVE })

    const lie = await Eleve.findOneAndUpdate({ _id: eleve._id, parent: null }, { parent: req.user.id })
    if (!lie) return res.status(400).json({ message: MSG_ELEVE })

    res.json({ message: 'Élève lié à votre compte', eleve: { id: eleve._id, nom: eleve.nom } })
    } catch (err) { erreur(res, err) }
})

// Admin only: create a driver or another admin
router.post('/utilisateurs', auth, roles('admin'), async (req, res) => {
  try {
    const { nom, email, motDePasse, role } = req.body
    if (!['chauffeur', 'admin'].includes(role))
      return res.status(400).json({ message: 'Rôle invalide (chauffeur ou admin)' })
    if (!nom || !email || !motDePasse || motDePasse.length < 6)
      return res.status(400).json({ message: 'Champs manquants' })
    if (await Utilisateur.findOne({ email }))
      return res.status(409).json({ message: 'Cet email est déjà utilisé' })

    const hash = await bcrypt.hash(motDePasse, 10)
    const user = await Utilisateur.create({ nom, email, motDePasse: hash, role })
    res.status(201).json({ id: user._id, nom: user.nom, email: user.email, role: user.role })
   } catch (err) { erreur(res, err) }
})

// Any logged-in user: who am I?
router.get('/me', auth, async (req, res) => {
  const user = await Utilisateur.findById(req.user.id).select('-motDePasse')
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' })
  res.json(user)
})
// Admin: liste des utilisateurs (?role=chauffeur)
router.get('/utilisateurs', auth, roles('admin'), async (req, res) => {
  try {
    const filtre = {}
    if (req.query.role) filtre.role = req.query.role
    res.json(await Utilisateur.find(filtre).select('-motDePasse'))
  } catch (err) { erreur(res, err) }
})

// Admin: edit a driver
router.put('/utilisateurs/:id', auth, roles('admin'), async (req, res) => {
  try {
    const user = await Utilisateur.findOne({ _id: req.params.id, role: 'chauffeur' })
    if (!user) return res.status(404).json({ message: 'Chauffeur introuvable' })

    const { nom, email, motDePasse } = req.body
    if (nom !== undefined) user.nom = nom
    if (email !== undefined) {
      if (await Utilisateur.exists({ email, _id: { $ne: user._id } }))
        return res.status(409).json({ message: 'Cet email est déjà utilisé' })
      user.email = email
    }
    if (motDePasse !== undefined && motDePasse !== '') {
      if (motDePasse.length < 6)
        return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' })
      user.motDePasse = await bcrypt.hash(motDePasse, 10)
    }

    await user.save()
    res.json({ id: user._id, nom: user.nom, email: user.email, role: user.role })
  } catch (err) { erreur(res, err) }
})

// Admin: delete a driver not assigned to a route
router.delete('/utilisateurs/:id', auth, roles('admin'), async (req, res) => {
  try {
    if (await Trajet.exists({ chauffeur: req.params.id }))
      return res.status(409).json({ message: 'Ce chauffeur est affecté à un trajet' })
    const user = await Utilisateur.findOneAndDelete({ _id: req.params.id, role: 'chauffeur' })
    if (!user) return res.status(404).json({ message: 'Chauffeur introuvable' })
    res.json({ message: 'Chauffeur supprimé' })
  } catch (err) { erreur(res, err) }
})
module.exports = router