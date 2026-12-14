const menu = ['Tableau de bord', 'Élèves', 'Parents', 'Trajets', 'Véhicules', 'Chauffeurs', 'Paiements', 'Rapports', 'Paramètres']

function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="w-56 bg-blue-900 text-white p-4">
        <h2 className="text-lg font-bold text-yellow-400 mb-6">Gestion du Transport Scolaire</h2>
        <ul className="space-y-1">
          {menu.map((item) => (
            <li
              key={item}
              className={`px-3 py-2 rounded-lg cursor-pointer ${item === 'Élèves' ? 'bg-blue-600' : 'hover:bg-blue-800'}`}
            >
              {item}
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex-1">
        <header className="bg-blue-900 text-white p-4 flex justify-end">
          <span>Admin</span>
        </header>
        <main>{children}</main>
      </div>
    </div>
  )
}

export default Layout