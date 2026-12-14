const express = require('express')
const Trajet = require('../models/Trajet')
const Vehicule = require('../models/Vehicule')
const Utilisateur = require('../models/Utilisateur')
const Abonnement = require('../models/Abonnement')
const { auth, roles } = require('../middleware/auth')
const erreur = require('../middleware/erreur')

const router = express.Router()
router.use(auth)

const echapperRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const peupler = (q) => q
  .populate('vehicule', 'immatriculation marque modele capacite etat')
  .populate('chauffeur', 'nom email')

// "Carrefour, Marché" ou une ligne par arrêt -> tableau
const lireArrets = (a) =>
  (Array.isArray(a) ? a : String(a || '').split(/[\n,]/))
    .map((s) => String(s).trim()).filter(Boolean)

// Vérifie véhicule, chauffeur, horaires. Renvoie un message d'erreur ou null.
const verifier = async (d, idExclu) => {
  const v = await Vehicule.findById(d.vehicule)
  if (!v) return "Ce véhicule n'existe pas"
  if (v.etat !== 'disponible') return "Ce véhicule n'est pas disponible"

  const c = await Utilisateur.findById(d.chauffeur)
  if (!c || c.role !== 'chauffeur') return "Ce chauffeur n'existe pas"

  if (d.heureArrivee && d.heureArrivee <= d.heureDepart)
    return "L'heure d'arrivée doit être après l'heure de départ"

  const base = { heureDepart: d.heureDepart }
  if (idExclu) base._id = { $ne: idExclu }
  if (await Trajet.exists({ ...base, vehicule: d.vehicule }))
    return 'Ce véhicule a déjà un trajet à cette heure de départ'
  if (await Trajet.exists({ ...base, chauffeur: d.chauffeur }))
    return 'Ce chauffeur a déjà un trajet à cette heure de départ'
  return null
}

// Admin + parents: list routes (?q=recherche)
router.get('/', roles('admin', 'parent'), async (req, res) => {
  try {
    const filtre = {}
    if (req.query.q) {
      const re = new RegExp(echapperRegex(req.query.q.trim()), 'i')
      filtre.$or = [{ depart: re }, { destination: re }, { arrets: re }]
    }
    res.json(await peupler(Trajet.find(filtre).sort({ heureDepart: 1 })))
  } catch (err) { erreur(res, err) }
})

// Driver: my routes with the students on each one
router.get('/mes-trajets', roles('chauffeur'), async (req, res) => {
  try {
    const trajets = await peupler(Trajet.find({ chauffeur: req.user.id }).sort({ heureDepart: 1 }))
    const resultat = await Promise.all(trajets.map(async (t) => {
      const abos = await Abonnement.find({ trajet: t._id, statut: 'actif' })
        .populate('eleve', 'nom prenom classe')
      return { ...t.toObject(), eleves: abos.map(a => a.eleve) }
    }))
    res.json(resultat)
  } catch (err) { erreur(res, err) }
})

router.post('/', roles('admin'), async (req, res) => {
  try {
    const d = {
      depart: req.body.depart, destination: req.body.destination,
      arrets: lireArrets(req.body.arrets),
      heureDepart: req.body.heureDepart, heureArrivee: req.body.heureArrivee || undefined,
      vehicule: req.body.vehicule, chauffeur: req.body.chauffeur
    }
    if (!d.depart || !d.destination || !d.heureDepart || !d.vehicule || !d.chauffeur)
      return res.status(400).json({ message: 'Départ, destination, heure, véhicule et chauffeur requis' })

    const probleme = await verifier(d)
    if (probleme) return res.status(400).json({ message: probleme })

    res.status(201).json(await Trajet.create(d))
  } catch (err) { erreur(res, err) }
})

router.put('/:id', roles('admin'), async (req, res) => {
  try {
    const t = await Trajet.findById(req.params.id)
    if (!t) return res.status(404).json({ message: 'Trajet introuvable' })

    const d = {
      depart: req.body.depart ?? t.depart,
      destination: req.body.destination ?? t.destination,
      arrets: req.body.arrets !== undefined ? lireArrets(req.body.arrets) : t.arrets,
      heureDepart: req.body.heureDepart ?? t.heureDepart,
      heureArrivee: req.body.heureArrivee !== undefined
        ? (req.body.heureArrivee || undefined) : t.heureArrivee,
      vehicule: req.body.vehicule ?? String(t.vehicule),
      chauffeur: req.body.chauffeur ?? String(t.chauffeur)
    }

    const probleme = await verifier(d, t._id)
    if (probleme) return res.status(400).json({ message: probleme })

    // Fewer seats than students already subscribed: refuse the vehicle change
    const v = await Vehicule.findById(d.vehicule)
    const occupes = await Abonnement.countDocuments({ trajet: t._id, statut: 'actif' })
    if (occupes > v.capacite)
      return res.status(409).json({ message: `Ce véhicule est trop petit : ${occupes} élèves sont déjà inscrits` })

    t.set(d)
    await t.save()                      // save() régénère le champ "nom"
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