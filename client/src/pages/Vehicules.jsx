import { useEffect, useState } from 'react'
import api from '../api'

const vide = { immatriculation: '', marque: '', modele: '', capacite: '', etat: 'disponible', notes: '' }
const message = (err) => err.response?.data?.message || 'Impossible de joindre le serveur'

export default function Vehicules() {
  const [liste, setListe] = useState([])
  const [champs, setChamps] = useState(vide)
  const [vehiculeModifie, setVehiculeModifie] = useState(null)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    api.get('/vehicules').then(({ data }) => setListe(data)).catch((err) => setErreur(message(err)))
  }, [version])

  const changer = (e) => setChamps({ ...champs, [e.target.name]: e.target.value })
  const soumettre = async (e) => {
    e.preventDefault()
    setErreur('')
    setInfo('')
    try {
      const donnees = { ...champs, capacite: Number(champs.capacite) }
      if (vehiculeModifie) await api.put(`/vehicules/${vehiculeModifie}`, donnees)
      else await api.post('/vehicules', donnees)
      setChamps(vide)
      setVehiculeModifie(null)
      setInfo(vehiculeModifie ? 'Véhicule modifié.' : 'Véhicule ajouté.')
      setVersion((v) => v + 1)
    } catch (err) { setErreur(message(err)) }
  }

  const modifier = (vehicule) => {
    setVehiculeModifie(vehicule._id)
    setChamps({
      immatriculation: vehicule.immatriculation || '',
      marque: vehicule.marque || '',
      modele: vehicule.modele || '',
      capacite: String(vehicule.capacite ?? ''),
      etat: vehicule.etat || 'disponible',
      notes: vehicule.notes || ''
    })
    setErreur('')
    setInfo('')
  }

  const supprimer = async (vehicule) => {
    if (!window.confirm(`Supprimer le véhicule ${vehicule.immatriculation} ?`)) return
    setErreur('')
    setInfo('')
    try {
      await api.delete(`/vehicules/${vehicule._id}`)
      setInfo('Véhicule supprimé.')
      setVersion((v) => v + 1)
    } catch (err) { setErreur(message(err)) }
  }

  const annuler = () => {
    setVehiculeModifie(null)
    setChamps(vide)
  }

  return (
    <section>
      <h2>Véhicules</h2>
      {erreur && <div className="alerte">{erreur}</div>}
      {info && <p role="status">{info}</p>}
      <form className="formulaire" onSubmit={soumettre}>
        <label>Immatriculation<input name="immatriculation" value={champs.immatriculation} onChange={changer} required /></label>
        <label>Marque<input name="marque" value={champs.marque} onChange={changer} required /></label>
        <label>Modèle<input name="modele" value={champs.modele} onChange={changer} required /></label>
        <label>Capacité<input name="capacite" type="number" min="1" value={champs.capacite} onChange={changer} required /></label>
        <label>État<select name="etat" value={champs.etat} onChange={changer}><option value="disponible">Disponible</option><option value="en_maintenance">En maintenance</option><option value="hors_service">Hors service</option></select></label>
        <label>Notes<input name="notes" value={champs.notes} onChange={changer} /></label>
        <button className="btn" type="submit">{vehiculeModifie ? 'Enregistrer les modifications' : 'Ajouter'}</button>
        {vehiculeModifie && <button className="btn btn-clair" type="button" onClick={annuler}>Annuler</button>}
      </form>
      <div style={{ overflowX: 'auto' }}><table className="table">
        <thead><tr><th>Immatriculation</th><th>Véhicule</th><th>Capacité</th><th>État</th><th>Actions</th></tr></thead>
        <tbody>{liste.map((v) => <tr key={v._id}><td>{v.immatriculation}</td><td>{v.marque} {v.modele}</td><td>{v.capacite}</td><td>{v.etat}</td>
          <td className="actions"><button className="btn-clair" onClick={() => modifier(v)}>Modifier</button><button className="btn-danger" onClick={() => supprimer(v)}>Supprimer</button></td>
        </tr>)}</tbody>
      </table></div>
    </section>
  )
}
