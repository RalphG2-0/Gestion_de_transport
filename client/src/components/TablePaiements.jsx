const STATUTS = { en_attente: 'En attente', en_retard: 'En retard', paye: 'Payé' }
const MODES = { especes: 'Espèces', mobile_money: 'Mobile Money', virement: 'Virement' }

// With onPayer (admin), unpaid rows get a "record payment" menu
export default function TablePaiements({ liste, onPayer }) {
  if (!liste.length) return <p>Aucun paiement à afficher.</p>

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="table">
        <thead>
          <tr><th>Élève</th><th>Trajet</th><th>Mois</th><th>Montant</th><th>Statut</th><th>Règlement</th></tr>
        </thead>
        <tbody>
          {liste.map((p) => {
            const eleve = p.abonnement?.eleve
            return (
              <tr key={p._id}>
                <td>{eleve ? `${eleve.prenom} ${eleve.nom}` : '-'}</td>
                <td>{p.abonnement?.trajet?.nom || '-'}</td>
                <td>{p.mois}</td>
                <td>{p.montant.toLocaleString('fr-FR')} FCFA</td>
                <td>{STATUTS[p.statut]}</td>
                <td>
                  {p.statut === 'paye' && `${MODES[p.modePaiement]}, le ${new Date(p.datePaiement).toLocaleDateString('fr-FR')}`}
                  {p.statut !== 'paye' && onPayer && (
                    <select value="" aria-label="Enregistrer le paiement"
                      onChange={(e) => onPayer(p._id, e.target.value)}>
                      <option value="" disabled>Enregistrer...</option>
                      {Object.entries(MODES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
