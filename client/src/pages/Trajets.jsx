import { useEffect, useState } from 'react'
import api from '../api'

const vide = { depart: '', destination: '', arrets: '', heureDepart: '', heureArrivee: '', vehicule: '', chauffeur: '' }
const message = (err) => err.response?.data?.message || 'Impossible de joindre le serveur'

export default function Trajets() {
  const [liste, setListe] = useState([])
  const [vehicules, setVehicules] = useState([])
  const [chauffeurs, setChauffeurs] = useState([])
  const [champs, setChamps] = useState(vide)
  const [trajetModifie, setTrajetModifie] = useState(null)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    Promise.all([
      api.get('/trajets'),
      api.get('/vehicules'),
      api.get('/auth/utilisateurs', { params: { role: 'chauffeur' } })
    ]).then(([t, v, c]) => { setListe(t.data); setVehicules(v.data); setChauffeurs(c.data) })
      .catch((err) => setErreur(message(err)))
  }, [version])

  const changer = (e) => setChamps({ ...champs, [e.target.name]: e.target.value })
  const soumettre = async (e) => {
    e.preventDefault()
    setErreur('')
    setInfo('')
    try {
      if (trajetModifie) await api.put(`/trajets/${trajetModifie}`, champs)
      else await api.post('/trajets', champs)
      setChamps(vide)
      setTrajetModifie(null)
      setInfo(trajetModifie ? 'Trajet modifié.' : 'Trajet créé.')
      setVersion((v) => v + 1)
    } catch (err) { setErreur(message(err)) }
  }

  const modifier = (trajet) => {
    setTrajetModifie(trajet._id)
    setChamps({
      depart: trajet.depart || '',
      destination: trajet.destination || '',
      arrets: Array.isArray(trajet.arrets) ? trajet.arrets.join(', ') : '',
      heureDepart: trajet.heureDepart || '',
      heureArrivee: trajet.heureArrivee || '',
      vehicule: trajet.vehicule?._id || '',
      chauffeur: trajet.chauffeur?._id || ''
    })
    setErreur('')
    setInfo('')
  }

  const supprimer = async (trajet) => {
    if (!window.confirm(`Supprimer le trajet ${trajet.nom} ?`)) return
    setErreur('')
    setInfo('')
    try {
      await api.delete(`/trajets/${trajet._id}`)
      setInfo('Trajet supprimé.')
      setVersion((v) => v + 1)
    } catch (err) { setErreur(message(err)) }
  }

  const annuler = () => {
    setTrajetModifie(null)
    setChamps(vide)
  }

  return (
    <section>
      <h2>Trajets</h2>
      {erreur && <div className="alerte">{erreur}</div>}
      {info && <p role="status">{info}</p>}
      <form className="formulaire" onSubmit={soumettre}>
        <label>Départ<input name="depart" value={champs.depart} onChange={changer} required /></label>
        <label>Destination<input name="destination" value={champs.destination} onChange={changer} required /></label>
        <label>Arrêts (virgules)<input name="arrets" value={champs.arrets} onChange={changer} /></label>
        <label>Départ horaire<input name="heureDepart" type="time" value={champs.heureDepart} onChange={changer} required /></label>
        <label>Arrivée<input name="heureArrivee" type="time" value={champs.heureArrivee} onChange={changer} /></label>
        <label>Véhicule<select name="vehicule" value={champs.vehicule} onChange={changer} required><option value="">Choisir</option>{vehicules.map((v) => <option value={v._id} key={v._id}>{v.immatriculation}</option>)}</select></label>
        <label>Chauffeur<select name="chauffeur" value={champs.chauffeur} onChange={changer} required><option value="">Choisir</option>{chauffeurs.map((c) => <option value={c._id} key={c._id}>{c.nom}</option>)}</select></label>
        <button className="btn" type="submit">{trajetModifie ? 'Enregistrer les modifications' : 'Créer le trajet'}</button>
        {trajetModifie && <button className="btn btn-clair" type="button" onClick={annuler}>Annuler</button>}
      </form>
      <div style={{ overflowX: 'auto' }}><table className="table">
        <thead><tr><th>Trajet</th><th>Horaire</th><th>Véhicule</th><th>Chauffeur</th><th>Actions</th></tr></thead>
        <tbody>{liste.map((t) => <tr key={t._id}><td>{t.nom}</td><td>{t.heureDepart}{t.heureArrivee ? ` - ${t.heureArrivee}` : ''}</td><td>{t.vehicule?.immatriculation}</td><td>{t.chauffeur?.nom}</td>
          <td className="actions"><button className="btn-clair" onClick={() => modifier(t)}>Modifier</button><button className="btn-danger" onClick={() => supprimer(t)}>Supprimer</button></td>
        </tr>)}</tbody>
      </table></div>
    </section>
  )
}