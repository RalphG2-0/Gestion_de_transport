import { useEffect, useState } from 'react'
import api from '../api'
import TablePaiements from '../components/TablePaiements'

// Parent section: payments of my children (read only)
export default function MesPaiements() {
  const [liste, setListe] = useState([])
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    api.get('/paiements/mes-paiements')
      .then(({ data }) => setListe(data))
      .catch((err) => setErreur(err.response?.data?.message || 'Impossible de joindre le serveur'))
  }, [])

  return (
    <section>
      <h2>Mes paiements</h2>
      {erreur ? <div className="alerte">{erreur}</div> : <TablePaiements liste={liste} />}
    </section>
  )
}
