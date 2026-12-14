import { elevesFictifs } from '../data/elevesFictifs'

function Eleves() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-blue-900 mb-4">Gestion des élèves</h1>

      <table className="w-full bg-white rounded-lg shadow">
        <thead className="bg-blue-900 text-white">
          <tr>
            <th className="p-3 text-left">#</th>
            <th className="p-3 text-left">Nom</th>
            <th className="p-3 text-left">Classe</th>
            <th className="p-3 text-left">Code</th>
            <th className="p-3 text-left">Parent</th>
          </tr>
        </thead>
        <tbody>
          {elevesFictifs.map((eleve, index) => (
            <tr key={eleve._id} className="border-b">
              <td className="p-3">{index + 1}</td>
              <td className="p-3">{eleve.nom}</td>
<td className="p-3">{eleve.classe}</td>
<td className="p-3">{eleve.codeInscription}</td>
<td className="p-3">{eleve.parent ? eleve.parent.nom : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Eleves