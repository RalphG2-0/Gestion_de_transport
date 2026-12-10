const express = require('express')
const crypto = require('crypto')
const Eleve = require('../models/Eleve')
const { auth, roles } = require('../middleware/auth')
const erreur = require('../middleware/erreur')

const router = express.Router()

const genererCode = () => crypto.randomBytes(3).toString('hex').toUpperCase()

// Admin: enroll a student, a code is generated
router.post('/', auth, roles('admin'), async (req, res) => {
  try {
    const { nom, classe } = req.body
    if (!nom) return res.status(400).json({ message: 'Nom requis' })

    for (let i = 0; i < 5; i++) {
      try {
        const eleve = await Eleve.create({ nom, classe, codeInscription: genererCode() })
        return res.status(201).json(eleve)
      } catch (err) {
        if (err.code !== 11000) throw err   // 11000 = duplicate code, retry
      }
    }
    res.status(500).json({ message: 'Impossible de générer un code' })
  } catch (err) { erreur(res, err) }
})

// Admin: list all students
router.get('/', auth, roles('admin'), async (req, res) => {
  try {
    res.json(await Eleve.find().populate('parent', 'nom email'))
  } catch (err) { erreur(res, err) }
})

// Parent: list my children
router.get('/mes-enfants', auth, roles('parent'), async (req, res) => {
  try {
    res.json(await Eleve.find({ parent: req.user.id }).select('-codeInscription'))
  } catch (err) { erreur(res, err) }
})

module.exports = router