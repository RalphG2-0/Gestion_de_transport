const express = require('express')
const Paiement = require('../models/Paiement')
const Abonnement = require('../models/Abonnement')
const Eleve = require('../models/Eleve')
const { auth, roles } = require('../middleware/auth')
const erreur = require('../middleware/erreur')

const router = express.Router()
router.use(auth)

const MOIS_OK = /^\d{4}-(0[1-9]|1[0-2])$/
const LIBELLES = { paye: 'Payé', en_attente: 'En attente', en_retard: 'En retard' }
const MODES = { especes: 'Espèces', mobile_money: 'Mobile Money', virement: 'Virement' }

// Protège le CSV : guillemets doublés + neutralisation des formules Excel (=, +, -, @)
const echapper = (v) => {
  let s = v === undefined || v === null ? '' : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
  return `"${s.replace(/"/g, '""')}"`
}

const peupler = (q) => q.populate({
  path: 'abonnement',
  populate: [
    { path: 'eleve', select: 'nom prenom classe' },
    { path: 'trajet', select: 'nom' }
  ]
})

// Admin: generate the payments of a month for every active subscription
router.post('/generer', roles('admin'), async (req, res) => {
  try {
    const { mois } = req.body                       // "2026-12"
    if (!MOIS_OK.test(mois || ''))
      return res.status(400).json({ message: 'Mois invalide (format AAAA-MM)' })

    const [annee, m] = mois.split('-').map(Number)
    const finDuMois = new Date(annee, m, 0, 23, 59, 59)

    const abos = await Abonnement.find({ statut: 'actif', dateDebut: { $lte: finDuMois } })
    const existants = await Paiement.find({
      mois, abonnement: { $in: abos.map(a => a._id) }
    }).select('abonnement')
    const dejaFaits = new Set(existants.map(p => String(p.abonnement)))

    const nouveaux = abos
      .filter(a => !dejaFaits.has(String(a._id)))
      .map(a => ({ abonnement: a._id, mois, montant: a.montantMensuel }))

    if (nouveaux.length) await Paiement.insertMany(nouveaux)
    res.status(201).json({ crees: nouveaux.length, dejaExistants: dejaFaits.size })
  } catch (err) { erreur(res, err) }
})

// Admin: unpaid payments of past months become "en_retard"
router.post('/marquer-retards', roles('admin'), async (req, res) => {
  try {
    const d = new Date()
    const moisCourant = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const r = await Paiement.updateMany(
      { statut: 'en_attente', mois: { $lt: moisCourant } },
      { statut: 'en_retard' }
    )
    res.json({ marquesEnRetard: r.modifiedCount })
  } catch (err) { erreur(res, err) }
})

// Admin: list payments (?mois=2026-12&statut=en_attente)
router.get('/', roles('admin'), async (req, res) => {
  try {
    const filtre = {}
    if (req.query.mois) filtre.mois = req.query.mois
    if (req.query.statut) filtre.statut = req.query.statut
    res.json(await peupler(Paiement.find(filtre).sort({ mois: -1 })))
  } catch (err) { erreur(res, err) }
})

// Parent: payments of my children
router.get('/mes-paiements', roles('parent'), async (req, res) => {
  try {
    const enfants = await Eleve.find({ parent: req.user.id }).select('_id')
    const abos = await Abonnement.find({ eleve: { $in: enfants.map(e => e._id) } }).select('_id')
    res.json(await peupler(
      Paiement.find({ abonnement: { $in: abos.map(a => a._id) } }).sort({ mois: -1 })
    ))
  } catch (err) { erreur(res, err) }
})

// Admin: record a payment received
router.put('/:id/payer', roles('admin'), async (req, res) => {
  try {
    const { modePaiement } = req.body
    if (!['especes', 'mobile_money', 'virement'].includes(modePaiement))
      return res.status(400).json({ message: 'Mode de paiement invalide' })

    const p = await Paiement.findById(req.params.id)
    if (!p) return res.status(404).json({ message: 'Paiement introuvable' })
    if (p.statut === 'paye')
      return res.status(409).json({ message: 'Déjà payé' })

    p.statut = 'paye'
    p.datePaiement = new Date()
    p.modePaiement = modePaiement
    await p.save()
    res.json(p)
  } catch (err) { erreur(res, err) }
})

// Admin : export CSV (?mois=2026-12&statut=paye)
router.get('/export', roles('admin'), async (req, res) => {
  try {
    const { mois, statut } = req.query
    if (mois && !MOIS_OK.test(mois))
      return res.status(400).json({ message: 'Mois invalide (format AAAA-MM)' })
    if (statut && !LIBELLES[statut])
      return res.status(400).json({ message: 'Statut invalide' })

    const filtre = {}
    if (mois) filtre.mois = mois
    if (statut) filtre.statut = statut
    const liste = await peupler(Paiement.find(filtre).sort({ mois: -1 }))

    const entetes = ['Mois', 'Élève', 'Classe', 'Trajet', 'Montant (FCFA)',
      'Statut', 'Date de paiement', 'Mode de paiement']
    const lignes = liste.map((p) => [
      p.mois,
      p.abonnement?.eleve?.nom,
      p.abonnement?.eleve?.classe,
      p.abonnement?.trajet?.nom,
      p.montant,
      LIBELLES[p.statut],
      p.datePaiement ? p.datePaiement.toISOString().slice(0, 10) : '',
      MODES[p.modePaiement] || ''
    ])

    const total = liste.reduce((s, p) => s + p.montant, 0)
    const encaisse = liste.filter((p) => p.statut === 'paye').reduce((s, p) => s + p.montant, 0)
    const synthese = [
      [],
      ['Total attendu', '', '', '', total],
      ['Total encaissé', '', '', '', encaisse],
      ['Reste à encaisser', '', '', '', total - encaisse]
    ]

    // BOM UTF-8 + séparateur ; pour que Excel (version française) lise bien les accents et les colonnes
    const csv = '\uFEFF' + [entetes, ...lignes, ...synthese]
      .map((l) => l.map(echapper).join(';'))
      .join('\r\n')

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="paiements-${mois || 'tous'}.csv"`)
    res.send(csv)
  } catch (err) { erreur(res, err) }
})

// Admin ou parent concerné : données du reçu d'un paiement réglé
router.get('/:id/recu', roles('admin', 'parent'), async (req, res) => {
  try {
    const p = await peupler(Paiement.findById(req.params.id))
    if (!p) return res.status(404).json({ message: 'Paiement introuvable' })
    if (p.statut !== 'paye')
      return res.status(409).json({ message: "Aucun reçu : ce paiement n'est pas encore réglé" })

    const eleve = await Eleve.findById(p.abonnement?.eleve?._id).populate('parent', 'nom')
    if (req.user.role === 'parent' && (!eleve || String(eleve.parent?._id) !== req.user.id))
      return res.status(403).json({ message: 'Accès refusé' })

    res.json({
      numero: 'REC-' + String(p._id).slice(-8).toUpperCase(),
      parent: eleve?.parent?.nom || '',
      eleve: p.abonnement?.eleve?.nom,
      classe: p.abonnement?.eleve?.classe,
      trajet: p.abonnement?.trajet?.nom,
      mois: p.mois,
      montant: p.montant,
      modePaiement: p.modePaiement,
      datePaiement: p.datePaiement
    })
  } catch (err) { erreur(res, err) }
})               

module.exports = router