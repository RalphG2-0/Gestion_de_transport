import Layout from '../components/Layout'
import { useEffect, useState } from 'react'
import api from '../api'

export default function ChauffeurDashboard() {
  const [trajets, setTrajets] = useState([])
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    api.get('/trajets/mes-trajets')
      .then(({ data }) => setTrajets(data))
      .catch((err) => setErreur(err.response?.data?.message || 'Impossible de joindre le serveur'))
  }, [])

  return (
    <Layout titre="Espace chauffeur">
      {erreur && <div className="alerte">{erreur}</div>}
      {trajets.map((t) => (
        <section className="panneau" key={t._id}>
          <h2>{t.nom}</h2>
          <p>{t.heureDepart}{t.heureArrivee ? ` - ${t.heureArrivee}` : ''}</p>
          <p>{t.vehicule?.immatriculation} — {t.vehicule?.marque} {t.vehicule?.modele}</p>
          <h3>Élèves ({t.eleves?.length || 0})</h3>
          <ul>{t.eleves?.map((e) => <li key={e._id}>{e.prenom} {e.nom} — {e.classe}</li>)}</ul>
        </section>
      ))}
      {!erreur && !trajets.length && <p>Aucun trajet assigné.</p>}
    </Layout>
  )
}
