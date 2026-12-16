import { useEffect, useState } from 'react'
import api from '../api'

const vide = { nom: '', email: '', motDePasse: '' }
const message = (err) => err.response?.data?.message || 'Impossible de joindre le serveur'

export default function Chauffeurs() {
  const [liste, setListe] = useState([])
  const [champs, setChamps] = useState(vide)
  const [erreur, setErreur] = useState('')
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
    try {
      await api.post('/auth/utilisateurs', { ...champs, role: 'chauffeur' })
      setChamps(vide)
      setVersion((v) => v + 1)
    } catch (err) { setErreur(message(err)) }
  }

  return (
    <section>
      <h2>Chauffeurs</h2>
      {erreur && <div className="alerte">{erreur}</div>}
      <form className="formulaire" onSubmit={soumettre}>
        <label>Nom<input name="nom" value={champs.nom} onChange={changer} required /></label>
        <label>Email<input name="email" type="email" value={champs.email} onChange={changer} required /></label>
        <label>Mot de passe<input name="motDePasse" type="password" minLength="6" autoComplete="new-password" value={champs.motDePasse} onChange={changer} required /></label>
        <button className="btn" type="submit">Ajouter</button>
      </form>
      <div style={{ overflowX: 'auto' }}><table className="table">
        <thead><tr><th>Nom</th><th>Email</th></tr></thead>
        <tbody>{liste.map((c) => <tr key={c._id}><td>{c.nom}</td><td>{c.email}</td></tr>)}</tbody>
      </table></div>
    </section>
  )
}