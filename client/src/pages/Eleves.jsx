import { useState } from 'react'
import { elevesFictifs } from '../data/elevesFictifs'

function Eleves() {
  const [eleves, setEleves] = useState(elevesFictifs)
  const [recherche, setRecherche] = useState('')
  const [formulaireOuvert, setFormulaireOuvert] = useState(false)
  const [nom, setNom] = useState('')
  const [classe, setClasse] = useState('')

  const elevesFiltres = eleves.filter((eleve) => {
    const texte = recherche.toLowerCase()
    return (
      eleve.nom.toLowerCase().includes(texte) ||
      (eleve.classe || '').toLowerCase().includes(texte) ||
      eleve.codeInscription.toLowerCase().includes(texte)
    )
  })

  const ajouterEleve = (e) => {
    e.preventDefault()
    if (!nom.trim()) return

    const nouvelEleve = {
      _id: Date.now().toString(),
      nom,
      classe,
      codeInscription: Math.random().toString(16).slice(2, 8).toUpperCase(),
      parent: null,
    }

    setEleves([...eleves, nouvelEleve])
    setNom('')
    setClasse('')
    setFormulaireOuvert(false)
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-blue-900 mb-4">Gestion des élèves</h1>

      <div className="flex gap-3 mb-4">
        <input
          type="text"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher un élève par nom, code ou classe..."
          className="flex-1 p-3 rounded-lg border border-slate-300 bg-white"
        />
        <button
          onClick={() => setFormulaireOuvert(!formulaireOuvert)}
          className="bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-700"
        >
          + Ajouter un élève
        </button>
      </div>

      {formulaireOuvert && (
        <form onSubmit={ajouterEleve} className="bg-white p-4 rounded-lg shadow mb-4 grid gap-3 md:grid-cols-3">
          <input
            type="text"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Nom de l'élève *"
            className="p-3 rounded-lg border border-slate-300"
          />
          <input
            type="text"
            value={classe}
            onChange={(e) => setClasse(e.target.value)}
            placeholder="Classe (ex : 6ème)"
            className="p-3 rounded-lg border border-slate-300"
          />
          <button type="submit" className="bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700">
            Enregistrer
          </button>
        </form>
      )}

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
          {elevesFiltres.map((eleve, index) => (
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

      <p className="mt-3 text-sm text-slate-600">
        Affichage de {elevesFiltres.length} sur {eleves.length} élèves
      </p>
    </div>
  )
}

export default Eleves