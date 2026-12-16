import { useEffect, useState } from 'react'
import api from '../api'

const vide = { nom: '', email: '', motDePasse: '' }
const message = (err) => err.response?.data?.message || 'Impossible de joindre le serveur'

export default function Chauffeurs() {
  const [liste, setListe] = useState([])
  const [champs, setChamps] = useState(vide)
  const [chauffeurModifie, setChauffeurModifie] = useState(null)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    api.get('/auth/utilisateurs', { params: { role: 'chauffeur' } })
      .then(({ data }) => setListe(data))
      .catch((err) => setErreur(message(err)))
  }, [version])

  const changer = (e) => setChamps({ ...champs, [e.target.name]: e.target.value })
  const soumettre = async (e) => {
    e.preventDefault()
    setErreur('')
    setInfo('')
    try {
      if (chauffeurModifie) {
        const donnees = { nom: champs.nom, email: champs.email }
        if (champs.motDePasse) donnees.motDePasse = champs.motDePasse
        await api.put(`/auth/utilisateurs/${chauffeurModifie}`, donnees)
      } else {
        await api.post('/auth/utilisateurs', { ...champs, role: 'chauffeur' })
      }
      setChamps(vide)
      setChauffeurModifie(null)
      setInfo(chauffeurModifie ? 'Chauffeur modifié.' : 'Chauffeur ajouté.')
      setVersion((v) => v + 1)
    } catch (err) { setErreur(message(err)) }
  }

  const modifier = (chauffeur) => {
    setChauffeurModifie(chauffeur._id)
    setChamps({ nom: chauffeur.nom, email: chauffeur.email, motDePasse: '' })
    setErreur('')
    setInfo('')
  }

  const supprimer = async (chauffeur) => {
    if (!window.confirm(`Supprimer le chauffeur ${chauffeur.nom} ?`)) return
    setErreur('')
    setInfo('')
    try {
      await api.delete(`/auth/utilisateurs/${chauffeur._id}`)
      setInfo('Chauffeur supprimé.')
      setVersion((v) => v + 1)
    } catch (err) { setErreur(message(err)) }
  }

  const annuler = () => {
    setChauffeurModifie(null)
    setChamps(vide)
  }

  return (
    <section>
      <h2>Chauffeurs</h2>
      {erreur && <div className="alerte">{erreur}</div>}
      {info && <p role="status">{info}</p>}
      <form className="formulaire" onSubmit={soumettre}>
        <label>Nom<input name="nom" value={champs.nom} onChange={changer} required /></label>
        <label>Email<input name="email" type="email" value={champs.email} onChange={changer} required /></label>
        <label>Mot de passe<input name="motDePasse" type="password" minLength="6" autoComplete="new-password" value={champs.motDePasse} onChange={changer} required={!chauffeurModifie} placeholder={chauffeurModifie ? 'Laisser vide pour conserver' : ''} /></label>
        <button className="btn" type="submit">{chauffeurModifie ? 'Enregistrer les modifications' : 'Ajouter'}</button>
        {chauffeurModifie && <button className="btn btn-clair" type="button" onClick={annuler}>Annuler</button>}
      </form>
      <div style={{ overflowX: 'auto' }}><table className="table">
        <thead><tr><th>Nom</th><th>Email</th><th>Actions</th></tr></thead>
        <tbody>{liste.map((c) => <tr key={c._id}><td>{c.nom}</td><td>{c.email}</td>
          <td className="actions"><button className="btn-clair" onClick={() => modifier(c)}>Modifier</button><button className="btn-danger" onClick={() => supprimer(c)}>Supprimer</button></td>
        </tr>)}</tbody>
      </table></div>
    </section>
  )
}