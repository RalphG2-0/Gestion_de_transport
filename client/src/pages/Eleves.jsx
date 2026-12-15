import { useEffect, useState } from 'react'
import api from '../api'
import { useAuth } from '../AuthContext'

const vide = {
  nom: '', prenom: '', dateNaissance: '', classe: '',
  nomParent: '', telephoneParent: '', adresse: '', statut: 'inscrit'
}

export default function Eleves() {
  const { user } = useAuth()
  const admin = user?.role === 'admin'
  const [eleves, setEleves] = useState([])
  const [recherche, setRecherche] = useState('')
  const [formulaire, setFormulaire] = useState(false)
  const [champs, setChamps] = useState(vide)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    api.get(admin ? '/eleves' : '/eleves/mes-enfants', { params: admin ? { q: recherche || undefined } : undefined })
      .then(({ data }) => setEleves(data))
      .catch((err) => setErreur(err.response?.data?.message || 'Impossible de joindre le serveur'))
  }, [admin, recherche, version])

  const changer = (e) => setChamps({ ...champs, [e.target.name]: e.target.value })

  const ajouter = async (e) => {
    e.preventDefault()
    setErreur('')
    setInfo('')
    try {
      await api.post('/eleves', champs)
      setChamps(vide)
      setFormulaire(false)
      setInfo('Élève inscrit.')
      setVersion((v) => v + 1)
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible d’enregistrer l’élève')
    }
  }

  return (
    <section>
      <h2>{admin ? 'Gestion des élèves' : 'Mes enfants'}</h2>
      {admin && (
        <div className="barre">
          <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Nom, code ou classe" />
          <button className="btn" onClick={() => setFormulaire((v) => !v)}>+ Ajouter un élève</button>
        </div>
      )}
      {erreur && <div className="alerte">{erreur}</div>}
      {info && <p role="status">{info}</p>}
      {formulaire && (
        <form className="formulaire" onSubmit={ajouter}>
          {[
            ['nom', 'Nom'], ['prenom', 'Prénom'], ['dateNaissance', 'Date de naissance'],
            ['classe', 'Classe'], ['nomParent', 'Nom du parent'], ['telephoneParent', 'Téléphone'],
            ['adresse', 'Adresse']
          ].map(([name, label]) => (
            <label key={name}>{label}
              <input name={name} type={name === 'dateNaissance' ? 'date' : 'text'} value={champs[name]} onChange={changer} required={name !== 'adresse'} />
            </label>
          ))}
          <button className="btn" type="submit">Enregistrer</button>
        </form>
      )}
      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead><tr><th>Nom</th><th>Classe</th>{admin && <><th>Code</th><th>Parent</th><th>Statut</th></>}</tr></thead>
          <tbody>{eleves.map((e) => (
            <tr key={e._id}>
              <td>{e.prenom} {e.nom}</td><td>{e.classe}</td>
              {admin && <><td>{e.codeInscription}</td><td>{e.parent?.nom || 'Non lié'}</td><td>{e.statut}</td></>}
            </tr>
          ))}</tbody>
        </table>
      </div>
      {!eleves.length && <p>Aucun élève à afficher.</p>}
    </section>
  )
}
