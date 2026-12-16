import { useEffect, useState } from 'react'
import api from '../api'

export default function Abonnements() {
  const [liste, setListe] = useState([])
  const [eleves, setEleves] = useState([])
  const [trajets, setTrajets] = useState([])
  const [champs, setChamps] = useState({ eleve: '', trajet: '', montantMensuel: '' })
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    Promise.all([api.get('/abonnements'), api.get('/eleves'), api.get('/trajets')])
      .then(([a, e, t]) => { setListe(a.data); setEleves(e.data); setTrajets(t.data) })
      .catch((err) => setErreur(err.response?.data?.message || 'Impossible de joindre le serveur'))
  }, [version])

  const changer = (e) => setChamps({ ...champs, [e.target.name]: e.target.value })
  const soumettre = async (e) => {
    e.preventDefault()
    setErreur('')
    setInfo('')
    try {
      await api.post('/abonnements', { ...champs, montantMensuel: Number(champs.montantMensuel) })
      setChamps({ eleve: '', trajet: '', montantMensuel: '' })
      setVersion((v) => v + 1)
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de créer l’abonnement')
    }
  }

  const changerStatut = async (abonnement, statut) => {
    setErreur('')
    setInfo('')
    try {
      await api.put(`/abonnements/${abonnement._id}/statut`, { statut })
      setInfo('Statut de l’abonnement modifié.')
      setVersion((v) => v + 1)
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de modifier le statut de l’abonnement')
    }
  }

  return (
    <section>
      <h2>Abonnements</h2>
      {erreur && <div className="alerte">{erreur}</div>}
      {info && <p role="status">{info}</p>}
      <form className="formulaire" onSubmit={soumettre}>
        <label>Élève<select name="eleve" value={champs.eleve} onChange={changer} required><option value="">Choisir</option>{eleves.map((e) => <option key={e._id} value={e._id}>{e.prenom} {e.nom}</option>)}</select></label>
        <label>Trajet<select name="trajet" value={champs.trajet} onChange={changer} required><option value="">Choisir</option>{trajets.map((t) => <option key={t._id} value={t._id}>{t.nom}</option>)}</select></label>
        <label>Montant mensuel<input name="montantMensuel" type="number" min="1" value={champs.montantMensuel} onChange={changer} required /></label>
        <button className="btn" type="submit">Créer l’abonnement</button>
      </form>
      <div style={{ overflowX: 'auto' }}><table className="table">
        <thead><tr><th>Élève</th><th>Trajet</th><th>Montant</th><th>Statut</th></tr></thead>
        <tbody>{liste.map((a) => <tr key={a._id}><td>{a.eleve?.prenom} {a.eleve?.nom}</td><td>{a.trajet?.nom}</td><td>{a.montantMensuel.toLocaleString('fr-FR')} FCFA</td>
          <td><select value={a.statut} aria-label={`Statut de l’abonnement de ${a.eleve?.prenom || ''} ${a.eleve?.nom || ''}`} onChange={(e) => changerStatut(a, e.target.value)}>
            <option value="actif">Actif</option><option value="suspendu">Suspendu</option><option value="resilie">Résilié</option>
          </select></td>
        </tr>)}</tbody>
      </table></div>
    </section>
  )
}
