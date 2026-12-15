import { useState } from "react";
import "./Trajets.css";
const MENU = ["Tableau de bord", "Élèves", "Parents", "Trajets", "Véhicules", "Chauffeurs", "Paiements", "Rapports", "Paramètres", "Déconnexion"];
const VEHICULES = ["Bus 1", "Bus 2", "Bus 3"];
const CHAUFFEURS = ["M. Mbango", "M. Tchinda", "M. Obama", "M. Nguim", "M. Kentack"];
const FORM_VIDE = { depart: "", destination: "", arrets: "", heureDepart: "", heureArrivee: "", vehicule: "", chauffeur: "" };
const PAR_PAGE = 5;  // nbre de trajets affichés par pages
const TRAJETS_INITIAUX = [
  { id: 1, depart: "Bonamoussadi", destination: "Établissement", arrets: "Carrefour, Marché", heureDepart: "07:00", heureArrivee: "", vehicule: "Bus 1", chauffeur: "M. Mbango", eleves: ["Alice Ndongo", "Brice Fotso", "Carine Tamo"] },
  { id: 2, depart: "Bépanda", destination: "Établissement", arrets: "Rond-point, Pharmacie", heureDepart: "07:10", heureArrivee: "", vehicule: "Bus 2", chauffeur: "M. Tchinda", eleves: ["David Essomba", "Estelle Manga"] },
  { id: 3, depart: "Akwa", destination: "Établissement", arrets: "Boulevard, Poste", heureDepart: "07:20", heureArrivee: "", vehicule: "Bus 3", chauffeur: "M. Obama", eleves: ["Franck Kamga"] },
  { id: 4, depart: "Logbessou", destination: "Établissement", arrets: "Carrefour, Eglise", heureDepart: "07:15", heureArrivee: "", vehicule: "Bus 1", chauffeur: "M. Nguim", eleves: ["Gaëlle Njoya", "Hervé Biyick"] },
  { id: 5, depart: "Makepe", destination: "Établissement", arrets: "Marché, Stade", heureDepart: "07:25", heureArrivee: "", vehicule: "Bus 2", chauffeur: "M. Kentack", eleves: [] },
];
const formater = (h) => (h ? h.replace(":", "h") : "-"); // remplace ':' par 'h'
export default function Trajets() {        // creation et exportation de mon composant
  // Declaration des etats initiaux
  const [trajets, setTrajets] = useState(TRAJETS_INITIAUX); // Valeur initiale de trajets est Trajets initiaux
  const [vue, setVue] = useState("liste");      // ma vue initiale est liste(affichage du tableau)
  const [recherche, setRecherche] = useState("");
  const [terme, setTerme] = useState("");     // le terme a recherché est null initialement
  const [form, setForm] = useState(FORM_VIDE);   // Formulaire vide initialement
  const [idEdition, setIdEdition] = useState(null); // null veut dire en mode ajout
  const [trajetChoisi, setTrajetChoisi] = useState(null); // id du trajet dont on on consulte le trajet
  const [page, setPage] = useState(1); // page est egal a 1 au debut
  const enEdition = idEdition !== null; // vrai en modification et faux en ajout
  const filtres = trajets.filter((t) => [t.depart, t.destination, t.vehicule, t.chauffeur].join(" ").toLowerCase().includes(terme.toLowerCase())); // garde les trajets qui contiennent le terme
  const nbPages = Math.max(1, Math.ceil(filtres.length / PAR_PAGE));  //nbre de pages neccessaires
  const pageCourante = Math.min(page, nbPages);  // evite de rester une page qui n'existe plus
  const debut = (pageCourante - 1) * PAR_PAGE;  //position de la premiere page dans la liste filtrée
  const visibles = filtres.slice(debut, debut + PAR_PAGE); // les trajets a afficher dans le tableau
  const trajetEleves = trajets.find((t) => t.id === trajetChoisi); //Retrouve le trajet dont on veut voir les eleves
  const lancerRecherche = (e) => {  // fonction appellé a l'envoi du formulaire de recherche
    e.preventDefault();  
    setTerme(recherche);
    setPage(1);
  };
  const ouvrirAjout = () => {  //fonction appelé quand on clic sur ajouter un trajet
    setForm(FORM_VIDE);
    setIdEdition(null);
    setVue("formulaire");
  };
  const ouvrirModif = (t) => {  // fonction appelé quand on clique sur modifier un trajet
    setForm({ ...t });
    setIdEdition(t.id);  // memorise le trajet modifié
    setVue("formulaire");  // vue bascule en 'formulaire'
  };
  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const enregistrer = (e) => {  // fonction appelé a la validation du formulaire
    e.preventDefault();
    if (!enEdition) setTrajets([...trajets, { ...form, id: Date.now(), eleves: [] }]); // En mode ajout
    else setTrajets(trajets.map((t) => (t.id === idEdition ? { ...t, ...form } : t))); // En mode modification
    setVue("liste");  // Bascule en 'liste'
  };
  const supprimer = (id) => {  // fonction appelée par le bouton supprimé
    if (window.confirm("Supprimer ce trajet ?")) setTrajets(trajets.filter((t) => t.id !== id));
  };
  const voirEleves = (t) => {  //fonction appelée par le bouton eleves
    setTrajetChoisi(t.id);
    setVue("eleves");
  };
  const titres = {  // titres de nos vues
    liste: ["Gestion des trajets", "Organisez facilement les parcours de transport scolaire."],
    formulaire: [enEdition ? "Modifier un trajet" : "Ajouter un trajet", "Enregistrez les informations du trajet de transport scolaire."],
    eleves: ["Élèves du trajet", "Liste des élèves inscrits à ce trajet."],
  };
  return (  // rendu de notre composant
    <div className="app">
      <aside className="menu">
        <div className="logo">Gestion du Transport Scolaire</div>
        {MENU.map((m) => (
          <div key={m} className={m === "Trajets" ? "item actif" : "item"}>{m}</div>
        ))}
      </aside>
      <main className="contenu">
        <header className="entete">Admin</header>
        <section className="banniere">
          <h1>{titres[vue][0]}</h1>
          <p>{titres[vue][1]}</p>
        </section>
        {vue === "liste" && (
          <>
            <form className="recherche" onSubmit={lancerRecherche}>
              <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher un trajet..." />
              <button type="submit">Rechercher</button>
            </form>
            <button className="bleu centre" onClick={ouvrirAjout}>+ Ajouter un trajet</button>
            <table>
              <thead>
                <tr><th>N°</th><th>Départ</th><th>Destination</th><th>Véhicule</th><th>Chauffeur</th><th>Heure départ</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {visibles.map((t, i) => (
                  <tr key={t.id}>
                    <td>{debut + i + 1}</td>
                    <td>{t.depart}</td><td>{t.destination}</td><td>{t.vehicule}</td><td>{t.chauffeur}</td>
                    <td>{formater(t.heureDepart)}</td>
                    <td>
                      <button className="bleu" onClick={() => voirEleves(t)}>Élèves</button>
                      <button className="bleu" onClick={() => ouvrirModif(t)}>Modifier</button>
                      <button className="rouge" onClick={() => supprimer(t.id)}>Supprimer</button>
                    </td>
                  </tr>
                ))}
                {visibles.length === 0 && (<tr><td colSpan="7">Aucun trajet trouvé.</td></tr>)}
              </tbody>
            </table>
            <div className="pied">
              <span>Affichage de {filtres.length === 0 ? 0 : debut + 1} à {debut + visibles.length} sur {filtres.length} trajets</span>
              <div>
                <button disabled={pageCourante === 1} onClick={() => setPage(pageCourante - 1)}>Précédent</button>
                {Array.from({ length: nbPages }, (_, n) => n + 1).map((n) => (
                  <button key={n} className={n === pageCourante ? "bleu" : ""} onClick={() => setPage(n)}>{n}</button>
                ))}
                <button disabled={pageCourante === nbPages} onClick={() => setPage(pageCourante + 1)}>Suivant</button>
              </div>
            </div>
          </>
        )}
        {vue === "eleves" && trajetEleves && (
          <div className="carte liste">
            <h2>{trajetEleves.depart} - {trajetEleves.destination} ({trajetEleves.eleves.length} élèves)</h2>
            {trajetEleves.eleves.length === 0 ? (
              <p>Aucun élève inscrit à ce trajet.</p>
            ) : (
              <ol>{trajetEleves.eleves.map((nom) => <li key={nom}>{nom}</li>)}</ol>
            )}
            <button className="bleu" onClick={() => setVue("liste")}>Retour à la liste</button>
          </div>
        )}
        {vue === "formulaire" && (
          <form className="carte" onSubmit={enregistrer}>
            <h2>{enEdition ? "Formulaire de modification de trajet" : "Formulaire d'ajout de trajet"}</h2>
            <label>Point de départ * <input name="depart" value={form.depart} onChange={changer} placeholder="Ex: Bonamoussadi" required /></label>
            <label>Destination * <input name="destination" value={form.destination} onChange={changer} placeholder="Ex: Établissement" required /></label>
            <label className="large">Liste des arrêts * <textarea name="arrets" value={form.arrets} onChange={changer} placeholder="Ex: Carrefour, Marché..." required /></label>
            <label>Heure de départ * <input type="time" name="heureDepart" value={form.heureDepart} onChange={changer} required /></label>
            <label>Heure d'arrivée (optionnel) <input type="time" name="heureArrivee" value={form.heureArrivee} onChange={changer} /></label>
            <label>Véhicule affecté * <select name="vehicule" value={form.vehicule} onChange={changer} required>
              <option value="">Sélectionner un véhicule</option>
              {VEHICULES.map((v) => <option key={v}>{v}</option>)}
            </select></label>
            <label>Chauffeur * <select name="chauffeur" value={form.chauffeur} onChange={changer} required>
              <option value="">Sélectionner un chauffeur</option>
              {CHAUFFEURS.map((c) => <option key={c}>{c}</option>)}
            </select></label>
            <div className="large">
              <button type="button" onClick={() => setForm(FORM_VIDE)}>Réinitialiser</button>
              <button type="submit" className="bleu">Enregistrer</button>
              <button type="button" onClick={() => setVue("liste")}>Annuler</button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
