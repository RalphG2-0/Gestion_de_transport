import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth, accueilParRole } from '../AuthContext'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  if (user) return <Navigate to={accueilParRole(user.role)} replace />

  const soumettre = async (e) => {
    e.preventDefault()
    setErreur('')
    setChargement(true)
    try {
      const u = await login(email, motDePasse)
      navigate(accueilParRole(u.role))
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
        <p className="sous-titre">Connexion</p>

        {erreur && <div className="alerte">{erreur}</div>}

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Mot de passe</label>
        <input type="password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} required />

        <button className="btn" disabled={chargement}>
          {chargement ? 'Connexion...' : 'Se connecter'}
        </button>

        <p className="lien">
          Parent, première visite ? <Link to="/inscription">Créer mon compte</Link>
        </p>
      </form>
    </div>
  )
}
