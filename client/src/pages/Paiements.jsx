import { useEffect, useState } from 'react'
import api from '../api'
import TablePaiements from '../components/TablePaiements'

const moisCourant = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
const message = (err) => err.response?.data?.message || 'Impossible de joindre le serveur'

// Admin section: generate, filter and record payments
export default function Paiements() {
  const [mois, setMois] = useState(moisCourant)
  const [statut, setStatut] = useState('')
  const [liste, setListe] = useState([])
  const [info, setInfo] = useState('')
  const [erreur, setErreur] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let annule = false
    api.get('/paiements', { params: { mois: mois || undefined, statut: statut || undefined } })
      .then(({ data }) => { if (!annule) setListe(data) })
      .catch((err) => { if (!annule) setErreur(message(err)) })
    return () => { annule = true }
  }, [mois, statut, version])

  const agir = async (requete, texte) => {
    setErreur('')
    setInfo('')
    try {
      const { data } = await requete()
      setInfo(texte(data))
      setVersion((v) => v + 1)
    } catch (err) { setErreur(message(err)) }
  }

  const generer = () => agir(
    () => api.post('/paiements/generer', { mois }),
    (d) => `${d.crees} paiement(s) créé(s), ${d.dejaExistants} déjà existant(s)`)

  const retards = () => agir(
    () => api.post('/paiements/marquer-retards'),
    (d) => `${d.marquesEnRetard} paiement(s) marqué(s) en retard`)

  const payer = (id, modePaiement) => agir(
    () => api.put(`/paiements/${id}/payer`, { modePaiement }),
    () => 'Paiement enregistré')

  const somme = (l) => l.reduce((t, p) => t + p.montant, 0).toLocaleString('fr-FR')

  return (
    <section>
      <h2>Paiements</h2>
      <div className="barre">
        <label>Mois <input type="month" value={mois} onChange={(e) => setMois(e.target.value)} /></label>
        <label>Statut{' '}
          <select value={statut} onChange={(e) => setStatut(e.target.value)}>
            <option value="">Tous</option>
            <option value="en_attente">En attente</option>
            <option value="en_retard">En retard</option>
            <option value="paye">Payé</option>
          </select>
        </label>
        <button className="btn" onClick={generer} disabled={!mois}>Générer le mois</button>
        <button className="btn btn-clair" onClick={retards}>Marquer les retards</button>
      </div>

      {erreur && <div className="alerte">{erreur}</div>}
      {info && <p role="status">{info}</p>}

      <p>
        Encaissé : {somme(liste.filter((p) => p.statut === 'paye'))} FCFA.
        Reste à encaisser : {somme(liste.filter((p) => p.statut !== 'paye'))} FCFA.
      </p>
      <TablePaiements liste={liste} onPayer={payer} />
    </section>
  )
}
