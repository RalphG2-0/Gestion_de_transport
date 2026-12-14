import React , {useState , useMemo} from 'react' ;

// Données initiales du Trajet

const initial_trajet = [
        {                   // informations du  premier trajet 
            id : 1 ,
            quartier_depart : 'Ange raphael' , 
            chauffeur : 'Jean-Paul Mbarga', 
            vehicule : 'Bus 1',
            heureDepart : '06:00',
            capaciteMax : 30 ,
            eleves :[          // informations des eleves du trajet 1
                        { id: 101, nom: 'Kamga', prenom: 'Pierre', classe:'6ème A', arret : 'Pk8',
                            telephoneParent: '677 12 34 56' 
                        } ,

                        { id: 102, nom: 'Ndongo', prenom: 'Lucas',classe: 'CM2', arret :'Lendi',
                            telephoneParent: '699 88 77 66' 
                        } ,

                        { id: 103, nom: 'Tchoumi', prenom: 'Sarah',classe: '4ème B', arret :'Yassa' ,
                            telephoneParent: '655 44 33 22' 
                        }
                    ]
            
        } ,

         {                   // informations du  deuxieme  trajet 
            id : 2 ,
            quartier_depart : 'Ndokoti' , 
            chauffeur : 'Martin', 
            vehicule : 'BUS 2',
            heureDepart : '06:15',
            capaciteMax : 25 ,
            eleves :[     //  informations des eleves du trajet 2
                        { id: 201, nom: 'Talla', prenom: 'André', classe:'3ème A', arret :'Ndokoti',
                            telephoneParent: '677 22 34 16' 
                        } ,

                        { id: 202, nom: 'Pokam', prenom: 'Derrick',classe: 'CM2', arret :'Nyalla' ,
                            telephoneParent: '692 88 74 66' 
                        } ,
                        
                        { id: 203, nom: 'Nono', prenom: 'Landry',classe: '2nd C', arret :'Cité Sic' ,
                            telephoneParent: '672 47 30 22' 
                        }
                    ]
            
        }

] // fin de l'initialisation des trajets
// creation et exportation de notre composant 
export default function TrajetPages () {

    // etats principaux de la page
         const [trajets, setTrajets] = useState(initial_trajet);
         const [recherche, setRecherche] = useState('');
         const [trajetSelectionneId, setTrajetSelectionneId] = useState(null);

    // etats pour le formulaire d'ajout / modification d'un trajet
        const [modeEdition, setModeEdition] = useState(false);
        const [formulaireTrajet, setFormulaireTrajet] = useState(
            {
                id: null,
                quartier_depart: '',
                chauffeur: '',
                vehicule: '',
                heureDepart: '06:00',
                capaciteMax: 30
            });
    // etat pour ajouter un eleve dans un trajet
        const [nouvelEleve , setNouvelEleve] = useState(
            {
                nom : '' , prenom : '' , classe : '' , telephoneParent : ''
            }
        ) ;
    // Filtrage optimisé des trajets selon la recherche
        const trajetFiltres = useMemo(() =>{
            const terme = recherche.toLowerCase().trim(); // mettre en miniscules et supprimer les espaces vides inutiles
            if (!terme) return trajets ; // si terme est vide retourner le trajet initial sans modifier
            return trajets.filter(
                (t) => 
                    t.quartier_depart.toLowerCase().includes(terme) || // verifie si le quartier de depart contient le texte recherché 
                    t.chauffeur.toLowerCase().includes(terme) ||
                    t.heureDepart.toLowerCase().includes(terme)
                
            );
        } , [trajets , recherche]);
    // recuperer l'objet trajet actuellement selectionné pour voir ses eleves
        const trajetConsulte = trajets.find( (t) => t.id === trajetSelectionneId) || null ;

    // gestion des changements dans le formulaire trajet
        const handleInputChange = (e) => {    //Fonction déclenchée à chaque frappe clavier dans un champ du formulaire trajet
            const { name, value } = e.target;  // extrait de l'attribut 'name' et la valeur saisie 'value'du champ HTML.
            setFormulaireTrajet((prev) => ({     //Met à jour l'état du formulaire en conservant les autres champs existants
                 ...prev ,                       //...prev, Copie toutes les propriétés précédentes de formulaireTrajet.

                [name]: name === 'capaciteMax' ? Number(value) :value})); 
        }; 
    // reinitialiser le formulaire trajet
        const reinitialiserFormulaire = () => {   // Fonction pour vider le formulaire et revenir en mode ajout.
            setModeEdition(false);   //Repasse le bouton et le titre du formulaire en mode 'Ajouter un trajet'.
            setFormulaireTrajet(
                { id: null, quartier_depart: '', chauffeur:'', vehicule: '', heureDepart: '06:00', capaciteMax:30 });
              //Réinitialise tous les champs aux valeurs par défaut.
        }; 
    //Soumission du formulaire (Ajout OU Modification)
        const handleSubmitTrajet = (e) => {
        e.preventDefault();
        if (!formulaireTrajet.quartier_depart.trim() || !formulaireTrajet.chauffeur.trim()) return;
        if (modeEdition) {
            setTrajets((prev) =>
            prev.map((t) => (t.id === formulaireTrajet.id ? { ...t, ...formulaireTrajet } : t)));
        } else {
            const nouveau = {
            ...formulaireTrajet,
            id: Date.now(),
            eleves: []};
            setTrajets((prev) => [nouveau, ...prev]);
        }
        reinitialiserFormulaire();
    };
    //  Pré-remplir le formulaire pour modifier un trajet existant
        const handleEditerTrajet = (trajet) => {
        setModeEdition(true);
        setFormulaireTrajet({
            id: trajet.id,
            quartier_depart: trajet.quartier_depart,
            chauffeur: trajet.chauffeur,
            vehicule: trajet.vehicule,
            heureDepart: trajet.heureDepart,
            capaciteMax: trajet.capaciteMax
        });
    };
    //Supprimer un trajet
        const handleSupprimerTrajet = (id) => {
            const confirmation = window.confirm('Voulez-vous vraiment supprimer ce trajet et désinscrire ses élèves ?');
            if (!confirmation) return;
            setTrajets((prev) => prev.filter((t) => t.id !== id));
            if (trajetSelectionneId === id) setTrajetSelectionneId(null);
            if (formulaireTrajet.id === id) reinitialiserFormulaire();
        };
    // Ajouter un élève au trajet actuellement consulté
        const handleAjouterEleve = (e) => {
            e.preventDefault();
            if (!trajetConsulte || !nouvelEleve.nom.trim() || !nouvelEleve.prenom.trim()) return;
            if (trajetConsulte.eleves.length >= trajetConsulte.capaciteMax) {
                alert('Capacité maximale du véhicule atteinte pour ce trajet !');
                return;
            }
            const eleveCree = { ...nouvelEleve, id: Date.now() };
            setTrajets((prev) =>
                prev.map((t) =>t.id === trajetConsulte.id ? { ...t, eleves: [...t.eleves, eleveCree] } : t)
            );
            setNouvelEleve({ nom: '', prenom: '', classe: '', arret: '', telephoneParent: '' });
        };
    //  Retirer un élève d'un trajet
        const handleRetirerEleve = (eleveId) => {
            if (!trajetConsulte) return;
            setTrajets((prev) =>
                prev.map((t) =>t.id === trajetConsulte.id? { ...t, eleves: t.eleves.filter((el) => el.id !== eleveId) }: t)
            );
        };
    //Rendu visuel de la page
        return(
            <div className="page-container">
                <header className="page-header">
                    <h1>Gestion des Trajets Scolaires</h1>
                    <p>Total : {trajets.length} trajet(s) actif(s)</p>
                </header>
                <section className='card-form'>
                    <h2>{modeEdition ? 'Modifier le trajet' : 'Ajouter un nouveau trajet'}</h2>
                    <form onSubmit={handleSubmitTrajet}>
                        <input name="quartier_depart" value={formulaireTrajet.quartier_depart} onChange={handleInputChange} 
                        placeholder="Quartier de depart (ex: PK17)" required /><br/>
                        <input name="chauffeur" value={formulaireTrajet.chauffeur} onChange={handleInputChange} 
                        placeholder="Nom du chauffeur" required /><br/>
                        <input name="vehicule" value={formulaireTrajet.vehicule} onChange={handleInputChange}
                        placeholder="Véhicule & Immatriculation" required /><br/>
                        <input type="time" name="heureDepart" value={formulaireTrajet.heureDepart} onChange={handleInputChange}
                        required /><br/>
                        <input type="number" name="capaciteMax" min="1" max="80" value={formulaireTrajet.capaciteMax}
                        onChange={handleInputChange} required /><br/>
                        <button type="submit">{modeEdition ? 'Enregistrer les modifications' : 'Ajouter le trajet'}</button>
                        {modeEdition && (<button type="button" onClick={reinitialiserFormulaire}>Annuler</button>)}
                    </form>
                </section>
                <section className="card-list">
                    <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)}
                        placeholder="Rechercher un trajet, chauffeur ou quartier..." />
                    <table>
                        <thead>
                            <tr><th>Trajet</th><th>Chauffeur</th><th>Départ</th><th>Véhicule</th><th>Élèves inscrits</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            {trajetFiltres.length === 0 ? (<tr><td colSpan="5">Aucun trajet trouvé.</td></tr>)
                            : (
                                    trajetFiltres.map((trajet) => (
                                    <tr key={trajet.id} className={trajet.id === trajetSelectionneId ? 'row-active' : ''}>
                                        <td><strong>{trajet.quartier_depart}</strong></td>
                                        <td>{trajet.chauffeur}</td>
                                        <td>{trajet.heureDepart}</td>
                                        <td>{trajet.vehicule}</td>
                                        <td>{trajet.eleves.length} / {trajet.capaciteMax}</td>
                                       
                                        <td>
                                            <button onClick={() => setTrajetSelectionneId(trajet.id)}>Voir la liste des eleves inscrits</button>
                                            <button onClick={() => handleEditerTrajet(trajet)}>Modifier</button>
                                            <button onClick={() => handleSupprimerTrajet(trajet.id)}>Supprimer</button>
                                        </td>
                                    </tr>))
                                )}
                        </tbody>
                    </table>
                </section>
                {trajetConsulte && (
                <section className="card-students">
                    <div className="students-header">
                        <h3>Élèves inscrits : {trajetConsulte.nom} ({trajetConsulte.eleves.length}/{trajetConsulte.capaciteMax})</h3>
                        <button onClick={() => setTrajetSelectionneId(null)}>Fermer</button>
                    </div>
                    <form onSubmit={handleAjouterEleve} className="add-student-form">
                        <input placeholder="Nom" value={nouvelEleve.nom} onChange={(e) => setNouvelEleve({ ...nouvelEleve, nom:
                        e.target.value })} required />
                        <input placeholder="Prénom" value={nouvelEleve.prenom} onChange={(e) =>
                        setNouvelEleve({ ...nouvelEleve, prenom: e.target.value })} required />
                        <input placeholder="Classe" value={nouvelEleve.classe} onChange={(e) =>
                        setNouvelEleve({ ...nouvelEleve, classe: e.target.value })} required />
                        <input placeholder="Point d'arrêt" value={nouvelEleve.arret} onChange={(e) =>
                        setNouvelEleve({ ...nouvelEleve, arret: e.target.value })} required />
                        <input placeholder="Tél. Parent" value={nouvelEleve.telephoneParent} onChange={(e) =>
                        setNouvelEleve({ ...nouvelEleve, telephoneParent: e.target.value })} required />
                        <button type="submit">+ Inscrire l'élève</button>
                    </form>
                    {trajetConsulte.eleves.length === 0 ? (
                        <p>Aucun élève inscrit sur ce trajet pour le moment.</p>) : (
                            <table>
                                <thead><tr><th>Nom & Prénom</th><th>Classe</th><th>Arrêt</th><th>Tél. Parent</th><th>Action</th></tr></thead>
                                <tbody>
                                    {trajetConsulte.eleves.map((eleve) => (
                                    <tr key={eleve.id}>
                                        <td>{eleve.nom} {eleve.prenom}</td>
                                        <td>{eleve.classe}</td>
                                        <td>{eleve.arret}</td>
                                        <td>{eleve.telephoneParent}</td>
                                        <td><button onClick={() => handleRetirerEleve(eleve.id)}>Retirer</button></td>
                                    </tr>))}
                                </tbody>
                            </table>
                        )}
                </section> 
                )}       
            </div>
        );
}
