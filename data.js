const G = {
  nom_profil: "Mandat Transition 1",
  difficulte: "facile",
  jour_total: 1,
  jours_restants: 1826,
  date_texte: "1er Octobre 2026",
  tresorerie: 15.0,
  controle: 30,
  legitimite: 15,
  soutien_int: 45,
  tension: 80,
  circulation: { indice: 34 },
  parc_etat: 40,
  taux_travail: 62.0,
  taux_chomage: 38.0,

  chantier_actif: "Aucun chantier",
  chantier_jours: 0,
  formation_active: "Aucune",
  formation_jours: 0,
  nb_chantiers_tp: 0,
  dernier_chantier_tp: "Aucun",
  nb_blindes: 20,
  etat_palais: 10,
  etat_port: 35,
  etat_aeroport: 45,
  etat_hopitaux: 25,
  etat_routes: 30,
  etat_electricite: 22,
  dette_ext: 2.8,
  dette_int: 1.9,
  inflation: 24.5,
  taux_change: 131,
  reserves_brh: 2.4,
  recettes_dgi: 4.2,
  recettes_douanes: 3.1,
  subvention_carb: 50,

  pop: { total: 11.80, enfants: 3.70, jeunes: 2.30, adultes: 5.20, vieux: 0.60 },
  bud: { defense: 45.0, travaux: 65.0, agriculture: 35.0, education: 55.0, social: 50.0, diplomatie: 20.0, justice: 25.0, dette: 106.2 },
  caisses: { defense: 8.5, travaux: 7.0, agriculture: 4.5, education: 5.5, social: 5.0, diplomatie: 2.5, justice: 2.5 },

  banques: { fx: 131, reserves_usd: 2400.0, inflation: 24.5 },
  politique_monetaire: {
    reseau: "SWIFT",
    dollar_interdit: false,
    transactions_int: ["J1 — Ouverture du registre officiel de la BRH"]
  },
  flux_temps_reel: {
    depenses_cumul: 0,
    recettes_cumul: 0,
    journal: ["J1 : 🟢 +15.0 Milliards HTG — Dotation initiale Trésor Public"]
  },
  brh_comptes: [
    { id: "tresor", lieu: "BRH (Port-au-Prince)", nom: "Compte Courant Trésor Public", devise: "Mds HTG", solde: 15.0, taux: 0.0 },
    { id: "reserves", lieu: "BRH / Fed NY", nom: "Réserves de Change en Devises", devise: "M USD", solde: 2400.0, taux: 2.5 },
    { id: "urgence", lieu: "BRH (Port-au-Prince)", nom: "Fonds Souverain & Urgence", devise: "Mds HTG", solde: 1.5, taux: 1.5 },
    { id: "dette_ext", lieu: "Bailleurs Int.", nom: "Encours Dette Extérieure", devise: "M USD", solde: -2800.0, taux: -3.5 }
  ],
  prets_actifs: [],

  mines_haiti: [
    { id: "or_nord", nom: "Gisement d'Or de Morne Bossa / Faille du Nord", unite: "kg", stockSousSol: 45000, stockExtrait: 250, prixUsdUnite: 82000, coutHtgUnite: 0.004, dureeJours: 45, enCoursJours: 0, qteEnCours: 0 },
    { id: "cuivre_ne", nom: "Cuivre & Argent de Douvray (Nord-Est)", unite: "tonnes", stockSousSol: 1200000, stockExtrait: 1500, prixUsdUnite: 9200, coutHtgUnite: 0.0005, dureeJours: 40, enCoursJours: 0, qteEnCours: 0 },
    { id: "bauxite_su", nom: "Bauxite & Calcaire de Miragoâne / Sud", unite: "tonnes", stockSousSol: 3500000, stockExtrait: 5000, prixUsdUnite: 65, coutHtgUnite: 0.00001, dureeJours: 30, enCoursJours: 0, qteEnCours: 0 }
  ],

  contrats_eco: [
    { id: "ct_textile", type: "Zone Franche", nom: "Relance Parc Industriel SONAPI & Caracol", cout: 3.5, benefTrim: 2.8, duree: 365, joursRestants: 0, actif: false, av: "+2.8 Mds/trim & emplois", cons: "Subvention énergétique" },
    { id: "ct_telecom", type: "Concession", nom: "Licence 5G & Fibre Optique Nationale", cout: 2.0, benefTrim: 1.9, duree: 540, joursRestants: 0, actif: false, av: "+1.9 Mds/trim & réseau", cons: "Contrôle régulateur CONATEL" },
    { id: "ct_port", type: "Partenariat", nom: "Terminal Conteneurs Port Lafiteau & Cap-Haïtien", cout: 4.5, benefTrim: 3.6, duree: 730, joursRestants: 0, actif: false, av: "+3.6 Mds/trim & douanes", cons: "Coût de sécurisation" }
  ],

  entreprises_etat: [
    { nom: "EDH (Électricité d'Haïti)", secteur: "Énergie", capital: 8.0, croissance: -1.5, entreesTrim: 2.1, chargesTrim: 2.6, benefTrim: -0.5 },
    { nom: "APN (Autorité Portuaire Nationale)", secteur: "Portuaire", capital: 6.5, croissance: 2.4, entreesTrim: 3.4, chargesTrim: 2.1, benefTrim: 1.3 },
    { nom: "AAN (Autorité Aéroportuaire Nationale)", secteur: "Aviation", capital: 5.0, croissance: 1.8, entreesTrim: 2.5, chargesTrim: 1.8, benefTrim: 0.7 }
  ],
  fadh: {
    infanterie: 1800, genie: 350, medical: 150, aviation: 80, marine: 120, civils: 80,
    blindes: 12, chars: 0, helicopt: 1, avions: 0, patrouilleurs: 1,
    moral: 55, munitions: 60, carburant: 50,
    dep: { ouest: 600, arti: 250, nord: 200, nordest: 80, nordouest: 70, centre: 120, sud: 150, grandanse: 80, nippes: 60, sudest: 90, gonave: 20, tortue: 30, vache: 10, cayemites: 5, navasse: 5 },
    bases_liste: [
      { id: "b_gg", dept: "Ouest", nom: "Grand Quartier Général (Champ-de-Mars)", hommes: 450, cap: 600 },
      { id: "b_cl", dept: "Ouest", nom: "Base Militaire de Clercine & Aviation", hommes: 380, cap: 500 },
      { id: "b_ca", dept: "Nord", nom: "Garnison Vertières (Cap-Haïtien)", hommes: 320, cap: 450 },
      { id: "b_bi", dept: "Ouest", nom: "Base Navale Amiral Killick (Bizoton)", hommes: 180, cap: 300 }
    ]
  },

  pnh: {
    reguliers: 7500, elite: 850, polifront: 650, gardecotes: 400, civils: 980,
    blindes: 18, pickups: 145, drones: 6, helicopt: 1, vedettes: 3,
    moral: 48, munitions: 45, carburant: 45,
    detenus: 11800, cap_prisons: 4200,
    dep: { ouest: 3200, arti: 900, nord: 850, nordest: 300, nordouest: 280, centre: 420, sud: 550, grandanse: 300, nippes: 250, sudest: 350, gonave: 80, tortue: 90, vache: 40, cayemites: 20, navasse: 10 },
    batiments_liste: [
      { id: "p_dg", dept: "Ouest", nom: "Direction Générale PNH (Clercine)", hommes: 1200, cap: 1500 },
      { id: "p_ac", dept: "Ouest", nom: "Académie Nationale de Police (Route de Frères)", hommes: 950, cap: 1200 },
      { id: "p_do", dept: "Ouest", nom: "Direction Départementale Ouest (DDO)", hommes: 1800, cap: 2000 },
      { id: "p_dn", dept: "Nord", nom: "Direction Départementale Nord (Cap-Haïtien)", hommes: 850, cap: 1000 }
    ],
    prisons_liste: [
      { id: "pr_pap", dept: "Ouest", nom: "Pénitencier National (Port-au-Prince)", detenus: 4200, cap: 1200, etat: 35 },
      { id: "pr_cb", dept: "Ouest", nom: "Prison Civile de Croix-des-Bouquets", detenus: 2100, cap: 800, etat: 40 },
      { id: "pr_cap", dept: "Nord", nom: "Prison Civile du Cap-Haïtien", detenus: 1900, cap: 750, etat: 45 },
      { id: "pr_gon", dept: "Artibonite", nom: "Prison Civile des Gonaïves", detenus: 1850, cap: 700, etat: 42 },
      { id: "pr_cay", dept: "Sud", nom: "Prison Civile des Cayes", detenus: 1750, cap: 750, etat: 50 }
    ]
  },

  files_attente_def: { recrutements: [], livraisons: [], deploiements: [], journal_ops: ["J1 : État-Major conjoint FAd'H/PNH activé."] },

  detachements_min: {
    finances: { fadh: 20, pnh: 60 }, travaux: { fadh: 30, pnh: 50 }, agriculture: { fadh: 15, pnh: 40 },
    education: { fadh: 10, pnh: 50 }, social: { fadh: 15, pnh: 60 }, diplomatie: { fadh: 25, pnh: 80 }, justice: { fadh: 30, pnh: 120 }
  },

  sieges_ministeres: [
    { id: "siege_mef", min: "Ministère de l'Économie et des Finances (MEF)", statut: "Propriété État", loyerTrim: 0, coutConst: 0, ouvriers: 0, etat: 75 },
    { id: "siege_mtptc", min: "Ministère des Travaux Publics (MTPTC)", statut: "Location Privée", loyerTrim: 0.35, coutConst: 3.2, ouvriers: 250, etat: 40 },
    { id: "siege_menfp", min: "Ministère de l'Éducation Nationale (MENFP)", statut: "Location Privée", loyerTrim: 0.45, coutConst: 3.8, ouvriers: 300, etat: 35 },
    { id: "siege_mspp", min: "Ministère de la Santé Publique (MSPP)", statut: "Location Privée", loyerTrim: 0.40, coutConst: 3.5, ouvriers: 280, etat: 38 },
    { id: "siege_mae", min: "Ministère des Affaires Étrangères (MAE)", statut: "Propriété État", loyerTrim: 0, coutConst: 0, ouvriers: 0, etat: 80 },
    { id: "siege_mjsp", min: "Ministère de la Justice (MJSP)", statut: "Location Privée", loyerTrim: 0.30, coutConst: 2.8, ouvriers: 220, etat: 42 }
  ],

  chantiers: [],
  formations_en_cours: [],
  routes_construites: [],
  projets_iles: [],
  crises_actives: [],
  notifs_dip_actives: [],
  notifs_dip_traitees: [],
  files_ministeres: { defense: [], travaux: [], agriculture: [], education: [], social: [], diplomatie: [], justice: [] },

  agr: {
    autosuffisance: 44, insecurite_alim: 5.40, foret: 2.5,
    etat_friche: 180000, etat_cult: 65000,
    priv_friche: 320000, priv_cult: 210000
  },

  edu: {
    scol: 58, enfants_hors: 0.65, cantine: 30,
    ecoles_etat: 1450, lycees_etat: 240, arrieres_prof: 6
  },

  recherche_edu: [
    { id: "rech_agro", nom: "Semences Résistantes & Agronomie (FAMV)", niveau: 1, cout: 1.5, av: "+5% Autosuffisance alim.", cons: "Délai 25j" },
    { id: "rech_sol", nom: "Énergie Solaire & Micro-Réseaux (FDS)", niveau: 1, cout: 1.8, av: "-0.5% Chômage & énergie", cons: "Coût équipement" },
    { id: "rech_med", nom: "Médecine Tropicale & Épidémiologie (FMP)", niveau: 1, cout: 1.6, av: "+5% Couverture santé", cons: "Budget labo" }
  ],

  formations_jeunes: {
    centres_infp: 18, jeunes_formes: 4500, cap_jeunes: 25000,
    filieres: [
      { id: "f_btp", nom: "Génie Civil, Maçonnerie & Électricité", inscrits: 1800, cout: 1.0, av: "+1 000 diplômés & -0.5% Chômage", cons: "Matériel atelier" },
      { id: "f_agr", nom: "Agro-industrie & Mécanique Agricole", inscrits: 1500, cout: 0.9, av: "+1 000 diplômés & productivité", cons: "Stages terrain" },
      { id: "f_num", nom: "Informatique, Télécoms & Gestion", inscrits: 1200, cout: 1.1, av: "+1 000 diplômés & services", cons: "Connexion internet" }
    ]
  },

  sports: {
    joueurs_actifs: 320, cap_centres: 600, niveau_grenadiers: 54,
    stades_liste: [
      { id: "st_sylvio", dept: "Ouest", nom: "Stade Sylvio Cator (Port-au-Prince)", cap: 15000, etat: 30, cout: 3.0, ouvriers: 300 },
      { id: "st_cap", dept: "Nord", nom: "Parc Saint-Victor (Cap-Haïtien)", cap: 10000, etat: 55, cout: 2.0, ouvriers: 200 },
      { id: "st_cayes", dept: "Sud", nom: "Parc Larco (Les Cayes)", cap: 8000, etat: 45, cout: 1.8, ouvriers: 180 }
    ]
  },

  soc: {
    couverture: 28, deplaces: 0.72, camps: 95,
    lits: 4200, medecins: 3800
  },

  dip: {
    usa: 55, taiwan: 75, canada: 62, rd: 35, chine: 30,
    mmas: 1000, dons_cumules: 0.0
  },

  jus: {
    etat_droit: 24, detention_prev: 82,
    cspj_valide: false, parl_actif: false
  },

  gestion_min: {
    defense:     { personnel: 1200, cap_personnel: 1800, salaire_moy: 0.002, log_nom: "Camions de troupe", log_qte: 45, log_etat: 50, log_prix: 0.12, spe_nom: "Blindés & Hélicos", spe_qte: 30, spe_etat: 48, spe_prix: 0.8 },
    travaux:     { personnel: 3000, cap_personnel: 4500, salaire_moy: 0.0015, log_nom: "Camions-bennes", log_qte: 60, log_etat: 55, log_prix: 0.10, spe_nom: "Bulldozers & Niveleuses", spe_qte: 35, spe_etat: 52, spe_prix: 0.35 },
    agriculture: { personnel: 1400, cap_personnel: 2200, salaire_moy: 0.0015, log_nom: "Pick-ups Agronomes", log_qte: 40, log_etat: 45, log_prix: 0.08, spe_nom: "Tracteurs & Moissonneuses", spe_qte: 85, spe_etat: 42, spe_prix: 0.18 },
    education:   { personnel: 18500, cap_personnel: 22000, salaire_moy: 0.0012, log_nom: "Véhicules Inspection", log_qte: 35, log_etat: 48, log_prix: 0.07, spe_nom: "Bus Scolaires", spe_qte: 50, spe_etat: 45, spe_prix: 0.15 },
    social:      { personnel: 6200, cap_personnel: 8000, salaire_moy: 0.0018, log_nom: "Camions Vivres MAST", log_qte: 30, log_etat: 46, log_prix: 0.09, spe_nom: "Ambulances & Cliniques", spe_qte: 42, spe_etat: 40, spe_prix: 0.16 },
    diplomatie:  { personnel: 650, cap_personnel: 1000, salaire_moy: 0.0025, log_nom: "Berlines Protocole", log_qte: 25, log_etat: 65, log_prix: 0.10, spe_nom: "Véhicules Blindés MAE", spe_qte: 12, spe_etat: 68, spe_prix: 0.45 },
    justice:     { personnel: 2400, cap_personnel: 3200, salaire_moy: 0.002, log_nom: "Véhicules Parquets", log_qte: 30, log_etat: 42, log_prix: 0.08, spe_nom: "Fourgons Cellulaires", spe_qte: 18, spe_etat: 38, spe_prix: 0.22 },
    sport:       { personnel: 450, cap_personnel: 800, salaire_moy: 0.0015, log_nom: "Minibus Équipes", log_qte: 15, log_etat: 50, log_prix: 0.08, spe_nom: "Bus Sélection Nationale", spe_qte: 6, spe_etat: 55, spe_prix: 0.20 }
  },

  entites_min: {
    travaux: [
      { id: "ent_edh", dept: "National", nom: "Centrale Hydroélectrique de Péligre (EDH)", etat: 48, cout: 3.5 },
      { id: "ent_dinepa", dept: "National", nom: "Réseau National Eau Potable (DINEPA)", etat: 42, cout: 2.8 }
    ],
    agriculture: [
      { id: "ent_odva", dept: "Artibonite", nom: "Organisme de Développement Vallée Artibonite (ODVA)", etat: 40, cout: 2.5 },
      { id: "ent_lev", dept: "Sud", nom: "Plaine des Cayes & Irrigation Avezac", etat: 46, cout: 2.0 }
    ],
    education: [
      { id: "ent_ueh", dept: "Ouest", nom: "Université d'État d'Haïti (UEH - 11 Facultés)", etat: 44, cout: 3.0 },
      { id: "ent_lyc", dept: "National", nom: "Lycée Alexandre Pétion & Lycée Philippe Guerrier", etat: 38, cout: 2.2 }
    ],
    social: [
      { id: "ent_hueh", dept: "Ouest", nom: "Hôpital de l'Université d'État d'Haïti (HUEH)", etat: 25, cout: 4.5 },
      { id: "ent_just", dept: "Nord", nom: "Hôpital Universitaire Justinien (Cap-Haïtien)", etat: 52, cout: 2.8 }
    ],
    justice: [
      { id: "ent_cass", dept: "Ouest", nom: "Cour de Cassation & Palais de Justice", etat: 30, cout: 3.2 },
      { id: "ent_ema", dept: "Ouest", nom: "École de la Magistrature (EMA)", etat: 55, cout: 1.5 }
    ]
  },

  ambassades_liste: [
    { id: "amb_usa", continent: "Amériques & Caraïbes", pays: "États-Unis (Washington)", ouverte: true, relation: 55, coutOuv: 0, av: "Soutien MMAS & TPS", cons: "Pression politique" },
    { id: "amb_can", continent: "Amériques & Caraïbes", pays: "Canada (Ottawa)", ouverte: true, relation: 62, coutOuv: 0, av: "Aide PNH & Développement", cons: "Exigences gouvernance" },
    { id: "amb_rd", continent: "Amériques & Caraïbes", pays: "Rép. Dominicaine (Santo Domingo)", ouverte: true, relation: 35, coutOuv: 0, av: "Commerce frontalier", cons: "Tensions Canal & Expulsions" },
    { id: "amb_bre", continent: "Amériques & Caraïbes", pays: "Brésil (Brasilia)", ouverte: false, relation: 45, coutOuv: 1.5, av: "Coopération agricole & génie", cons: "Coût d'ouverture" },
    { id: "amb_fra", continent: "Europe", pays: "France (Paris)", ouverte: true, relation: 58, coutOuv: 0, av: "Appui éducatif & culturel", cons: "Conditionnalité UE" },
    { id: "amb_esp", continent: "Europe", pays: "Espagne (Madrid)", ouverte: false, relation: 48, coutOuv: 1.4, av: "Fonds européens & tourisme", cons: "Frais diplomatiques" },
    { id: "amb_tai", continent: "Asie & Moyen-Orient", pays: "Taïwan (Taipei)", ouverte: true, relation: 75, coutOuv: 0, av: "Dons directs énergie & riz", cons: "Bloque Pékin" },
    { id: "amb_chn", continent: "Asie & Moyen-Orient", pays: "Chine (Pékin)", ouverte: false, relation: 30, coutOuv: 2.5, av: "Grands chantiers & prêts", cons: "Rupture avec Taïwan/USA" },
    { id: "amb_eau", continent: "Asie & Moyen-Orient", pays: "Émirats Arabes Unis (Abou Dabi)", ouverte: false, relation: 42, coutOuv: 2.0, av: "Investissements portuaires", cons: "Frais de mission" },
    { id: "amb_ken", continent: "Afrique", pays: "Kenya (Nairobi)", ouverte: true, relation: 70, coutOuv: 0, av: "Commandement MMAS", cons: "Logistique coûteuse" },
    { id: "amb_ben", continent: "Afrique", pays: "Bénin (Cotonou)", ouverte: false, relation: 55, coutOuv: 1.2, av: "Coopération culturelle & sécurité", cons: "Budget fonctionnement" },
    { id: "amb_aus", continent: "Océanie", pays: "Australie (Canberra)", ouverte: false, relation: 40, coutOuv: 1.6, av: "Fonds climat & résilience", cons: "Éloignement" }
  ],

  corps_diplomatique: [
    { id: "d1", nom: "Amb. Jean-Baptiste Moreau", grade: "Ministre Plénipotentiaire", comp: 85, posteId: "amb_usa" },
    { id: "d2", nom: "Amb. Claire Lafleur", grade: "Ambassadrice", comp: 82, posteId: "amb_fra" },
    { id: "d3", nom: "Amb. Marc-Antoine Désir", grade: "Ambassadeur", comp: 78, posteId: "amb_rd" },
    { id: "d4", nom: "Amb. Sophie Toussaint", grade: "Envoyée Spéciale", comp: 80, posteId: null },
    { id: "d5", nom: "Amb. Henri Christophe Jr.", grade: "Ambassadeur", comp: 76, posteId: null }
  ],

  organisations_int: [
    { id: "onu", nom: "ONU & Conseil de Sécurité", relation: 52, av: "Mandat MMAS & Aide humanitaire", cons: "Rapports critiques" },
    { id: "oea", nom: "OEA (Organisation des États Américains)", relation: 58, av: "Médiation politique & électorale", cons: "Ingérence institutionnelle" },
    { id: "fmi_bm", nom: "FMI & Banque Mondiale", relation: 48, av: "Appui budgétaire & prêts", cons: "Austérité & coupe subventions" },
    { id: "brics_org", nom: "Nouvelle Banque de Développement (BRICS)", relation: 35, av: "Financements sans conditions FMI", cons: "Tensions avec Washington" }
  ],

  appels_offres_dons: [
    { id: "ao_bid", bailleur: "BID", titre: "Fonds Urgence Infrastructures & Routes", req: "Contrôle >= 40%", gainHtg: 6.5, pris: false, av: "+6.5 Mds HTG Trésor", cons: "Audit strict MTPTC" },
    { id: "ao_ue", bailleur: "Union Européenne", titre: "Programme Sécurité Alimentaire & Cantines", req: "Autosuffisance >= 45%", gainHtg: 4.8, pris: false, av: "+4.8 Mds HTG Trésor", cons: "Réformes douanières" },
    { id: "ao_can", bailleur: "Canada", titre: "Fonds État de Droit & Réforme Judiciaire", req: "État de droit >= 25%", gainHtg: 3.5, pris: false, av: "+3.5 Mds HTG Trésor", cons: "Suivi CSPJ/ULCC" }
  ],

  historique: ["1er Octobre 2026 : Investiture au Palais National et installation du cabinet de transition."]
};

const DEPTS_INFO = {
  ou: { nom: "Ouest (Port-au-Prince)", pop: "4.20 Millions", popNum: 4.20, ctrl: 22, eco: 35, tension: 88, ecoles: 5200, hopitaux: 48, menace: "Hégémonie coalition Viv Ansanm & blocus axes" },
  ar: { nom: "Artibonite (Gonaïves)", pop: "1.80 Millions", popNum: 1.80, ctrl: 28, eco: 40, tension: 82, ecoles: 2100, hopitaux: 18, menace: "Gang Gran Grif & rançonnement agricole" },
  n:  { nom: "Nord (Cap-Haïtien)", pop: "1.10 Millions", popNum: 1.10, ctrl: 62, eco: 58, tension: 45, ecoles: 1850, hopitaux: 22, menace: "Contrebande portuaire & pression migratoire" },
  ne: { nom: "Nord-Est (Fort-Liberté)", pop: "0.42 Millions", popNum: 0.42, ctrl: 65, eco: 52, tension: 48, ecoles: 780, hopitaux: 9, menace: "Tensions frontalières Ouanaminthe & Canal" },
  no: { nom: "Nord-Ouest (Port-de-Paix)", pop: "0.78 Millions", popNum: 0.78, ctrl: 45, eco: 32, tension: 62, ecoles: 950, hopitaux: 10, menace: "Isolement routier & trafic maritime" },
  ce: { nom: "Centre (Hinche)", pop: "0.76 Millions", popNum: 0.76, ctrl: 38, eco: 44, tension: 72, ecoles: 1100, hopitaux: 12, menace: "Incursions armées depuis Mirebalais" },
  su: { nom: "Sud (Les Cayes)", pop: "0.82 Millions", popNum: 0.82, ctrl: 58, eco: 50, tension: 50, ecoles: 1350, hopitaux: 16, menace: "Vulnérabilité cyclonique & portuaire" },
  ga: { nom: "Grand'Anse (Jérémie)", pop: "0.49 Millions", popNum: 0.49, ctrl: 55, eco: 42, tension: 52, ecoles: 840, hopitaux: 9, menace: "Enclavement terrestre & déforestation" },
  ni: { nom: "Nippes (Miragoâne)", pop: "0.36 Millions", popNum: 0.36, ctrl: 52, eco: 46, tension: 54, ecoles: 690, hopitaux: 8, menace: "Ponts fragiles & transit Sud" },
  se: { nom: "Sud-Est (Jacmel)", pop: "0.66 Millions", popNum: 0.66, ctrl: 60, eco: 48, tension: 46, ecoles: 1020, hopitaux: 11, menace: "Route de l'Amitié dégradée" },
  gonave:    { nom: "Île de la Gonâve", pop: "110 000 hab.", popNum: 0.11, ctrl: 48, eco: 28, tension: 55, ecoles: 140, hopitaux: 2, menace: "Pénurie d'eau potable & isolement" },
  tortue:    { nom: "Île de la Tortue", pop: "40 000 hab.", popNum: 0.04, ctrl: 52, eco: 34, tension: 50, ecoles: 65, hopitaux: 1, menace: "Trafic maritime & manque de port" },
  vache:     { nom: "Île-à-Vache", pop: "20 000 hab.", popNum: 0.02, ctrl: 68, eco: 45, tension: 35, ecoles: 28, hopitaux: 1, menace: "Potentiel touristique inexploité" },
  cayemites: { nom: "Îles Cayemites", pop: "10 000 hab.", popNum: 0.01, ctrl: 50, eco: 30, tension: 45, ecoles: 18, hopitaux: 1, menace: "Absence de poste PNH & liaison" },
  navasse:   { nom: "Île de la Navasse", pop: "0 hab. (Inhabitée)", popNum: 0.00, ctrl: 15, eco: 10, tension: 65, ecoles: 0, hopitaux: 0, menace: "Litige souveraineté avec les États-Unis" }
};

const PROJETS_ROUTES = [
  { id: "r_no", dept: "no", nom: "Corridor Gonaïves — Port-de-Paix (RN5)", cout: 4.5 },
  { id: "r_ga", dept: "ga", nom: "Autoroute Les Cayes — Jérémie (RN7)", cout: 5.2 },
  { id: "r_ce", dept: "ce", nom: "Axe Hinche — Ouanaminthe (RN3)", cout: 4.0 }
];

const ETAT_INITIAL_G = JSON.parse(JSON.stringify(G));
const ETAT_INITIAL_DEPTS = JSON.parse(JSON.stringify(DEPTS_INFO));
