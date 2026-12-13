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

    
}
