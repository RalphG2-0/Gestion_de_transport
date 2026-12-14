import { useEffect, useState } from 'react'
import api from '../api'

const vide = { immatriculation: '', marque: '', modele: '', capacite: '', etat: 'disponible', notes: '' }
const message = (err) => err.response?.data?.message || 'Impossible de joindre le serveur'

export default function Vehicules() {
  const [liste, setListe] = useState([])
  const [champs, setChamps] = useState(vide)
  const [erreur, setErreur] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    api.get('/vehicules').then(({ data }) => setListe(data)).catch((err) => setErreur(message(err)))
  }, [version])

  const changer = (e) => setChamps({ ...champs, [e.target.name]: e.target.value })
  const soumettre = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await api.post('/vehicules', { ...champs, capacite: Number(champs.capacite) })
      setChamps(vide)
      setVersion((v) => v + 1)
    } catch (err) { setErreur(message(err)) }
  }

  return (
    <section>
      <h2>Véhicules</h2>
      {erreur && <div className="alerte">{erreur}</div>}
      <form className="formulaire" onSubmit={soumettre}>
        <label>Immatriculation<input name="immatriculation" value={champs.immatriculation} onChange={changer} required /></label>
        <label>Marque<input name="marque" value={champs.marque} onChange={changer} required /></label>
        <label>Modèle<input name="modele" value={champs.modele} onChange={changer} required /></label>
        <label>Capacité<input name="capacite" type="number" min="1" value={champs.capacite} onChange={changer} required /></label>
        <label>État<select name="etat" value={champs.etat} onChange={changer}><option value="disponible">Disponible</option><option value="en_maintenance">En maintenance</option><option value="hors_service">Hors service</option></select></label>
        <label>Notes<input name="notes" value={champs.notes} onChange={changer} /></label>
        <button className="btn" type="submit">Ajouter</button>
      </form>
      <div style={{ overflowX: 'auto' }}><table className="table">
        <thead><tr><th>Immatriculation</th><th>Véhicule</th><th>Capacité</th><th>État</th></tr></thead>
        <tbody>{liste.map((v) => <tr key={v._id}><td>{v.immatriculation}</td><td>{v.marque} {v.modele}</td><td>{v.capacite}</td><td>{v.etat}</td></tr>)}</tbody>
      </table></div>
    </section>
  )
}
