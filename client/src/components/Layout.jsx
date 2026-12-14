import { useAuth } from '../AuthContext'

function Layout({ titre, children }) {
  const { user, logout } = useAuth()
  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="w-56 bg-blue-900 text-white p-4">
        <h2 className="text-lg font-bold text-yellow-400 mb-6">Gestion du Transport Scolaire</h2>
        <p className="px-3 py-2 rounded-lg bg-blue-800">{titre}</p>
      </aside>

      <div className="flex-1">
        <header className="entete">
          <strong>{titre}</strong>
          <div className="entete-droite">
            <span>{user?.nom}</span>
            <button className="btn-clair" onClick={logout}>Déconnexion</button>
          </div>
        </header>
        <main className="contenu">{children}</main>
      </div>
    </div>
  )
}

export default Layout