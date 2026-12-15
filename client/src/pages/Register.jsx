import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [champs, setChamps] = useState({
    nom: '', email: '', motDePasse: '', nomEnfant: '', codeEleve: ''
  })
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  const changer = (e) => setChamps({ ...champs, [e.target.name]: e.target.value })

  const soumettre = async (e) => {
    e.preventDefault()
    setErreur('')
    setChargement(true)
    try {
      await register(champs)
      navigate('/parent')
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de joindre le serveur')
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="page-auth">
      <form className="carte" onSubmit={soumettre}>
        <h1>🚌 Transport Scolaire</h1>
        <p className="sous-titre">Inscription parent</p>

        {erreur && <div className="alerte">{erreur}</div>}

        <label>Votre nom complet</label>
        <input name="nom" value={champs.nom} onChange={changer} required />

        <label>Email</label>
        <input name="email" type="email" value={champs.email} onChange={changer} required />

        <label>Mot de passe (6 caractères minimum)</label>
        <input name="motDePasse" type="password" minLength={6} value={champs.motDePasse} onChange={changer} required />

        <hr />
        <p className="aide">Ces informations vous ont été remises par l'école.</p>

        <label>Nom de l'enfant</label>
        <input name="nomEnfant" value={champs.nomEnfant} onChange={changer} required />

        <label>Code d'inscription</label>
        <input name="codeEleve" value={champs.codeEleve} onChange={changer} placeholder="ex. A3F9C1" required />

        <button className="btn" disabled={chargement}>
          {chargement ? 'Création...' : 'Créer mon compte'}
        </button>

        <p className="lien">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </form>
    </div>
  )
}
