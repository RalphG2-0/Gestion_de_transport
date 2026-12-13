import React , {useState , useMemo} from 'react' ;

// Données initiales du Trajet

const initial_trajet = [
        {                   // informations du  premier trajet 
            id : 1 ,
            quartier_depart : 'Ange raphael' , 
            chauffeur : 'Jean-Paul Mbarga', 
            vehicule : 'Bus Coaster - LT 452 AB',
            heureDepart : '06:00',
            capaciteMax : 30 ,
            eleves :[          // informations des eleves du trajet 1
                        { id: 101, nom: 'Kamga', prenom: 'Pierre', classe:'6ème A', 
                            telephoneParent: '677 12 34 56' 
                        } ,

                        { id: 102, nom: 'Ndongo', prenom: 'Lucas',classe: 'CM2', 
                            telephoneParent: '699 88 77 66' 
                        } ,

                        { id: 103, nom: 'Tchoumi', prenom: 'Sarah',classe: '4ème B', 
                            telephoneParent: '655 44 33 22' 
                        }
                    ]
            
        } ,

         {                   // informations du  deuxieme  trajet 
            id : 2 ,
            quartier_depart : 'Ndokoti' , 
            chauffeur : 'Martin', 
            vehicule : 'Minibus Hiace - LT 890 CD',
            heureDepart : '06:15',
            capaciteMax : 25 ,
            eleves :[     //  informations des eleves du trajet 2
                        { id: 201, nom: 'Talla', prenom: 'André', classe:'3ème A', 
                            telephoneParent: '677 22 34 16' 
                        } ,

                        { id: 202, nom: 'Pokam', prenom: 'Derrick',classe: 'CM2', 
                            telephoneParent: '692 88 74 66' 
                        } ,
                        
                        { id: 203, nom: 'Nono', prenom: 'Landry',classe: '2nd C', 
                            telephoneParent: '672 47 30 22' 
                        }
                    ]
            
        }

] // fin de l'initialisation des trajets
// creation et exportation de notre composant 
export default function trajetPages () {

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
}
