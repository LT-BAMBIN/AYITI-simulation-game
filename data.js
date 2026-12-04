const G = {
  jour_total: 1,
  jours_restants: 1826,
  date_texte: "1er Octobre 2026",
  tresorerie: 15.0,
  controle: 30,
  legitimite: 15,
  soutien_int: 45,
  tension: 80,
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

  pop: { enfants: 3.7, jeunes: 2.3, adultes: 5.2, vieux: 0.6 },
  bud: { defense: 45.0, travaux: 85.0, education: 52.0, social: 48.0, agriculture: 35.0, justice: 18.0, diplomatie: 12.0, dette: 106.2 },
  caisses: { defense: 8.5, travaux: 7.0, education: 5.5, social: 5.0, agriculture: 4.5, justice: 2.5, diplomatie: 2.5 },

  fadh: {
    infanterie: 750, genie: 180, medical: 90, aviation: 45, marine: 55, civils: 80,
    blindes: 4, chars: 0, helicopt: 0, avions: 0, patrouilleurs: 1, munitions: 40,
    bases_liste: [
      { id: "qg_cdm", dept: "Ouest (Port-au-Prince)", nom: "Grand Quartier Général (Champ de Mars)", hommes: 280, cap: 400 },
      { id: "anacaona", dept: "Ouest (Léogâne)", nom: "Base Militaire Anacaona", hommes: 170, cap: 600 },
      { id: "acad_mil", dept: "Ouest (Frères / Croix-des-Bouquets)", nom: "Académie Militaire d'Haïti", hommes: 90, cap: 350 },
      { id: "vertieres", dept: "Nord (Cap-Haïtien)", nom: "Caserne Vertières & Garnison Nord", hommes: 140, cap: 300 },
      { id: "front_ne", dept: "Nord-Est (Ouanaminthe / Fort-Liberté)", nom: "Poste Frontalier Militaire Nord-Est", hommes: 110, cap: 250 },
      { id: "garn_art", dept: "Artibonite / Centre (Gonaïves / Hinche)", nom: "Garnison Centre-Artibonite", hommes: 160, cap: 350 },
      { id: "garn_sud", dept: "Grand Sud (Les Cayes / Jacmel / Jérémie)", nom: "Garnison Régionale Sud", hommes: 150, cap: 350 },
      { id: "hop_mil", dept: "Ouest (Port-au-Prince)", nom: "Hôpital Militaire & Infirmerie Centrale", hommes: 100, cap: 200 }
    ],
    dep: { ouest: 450, arti: 90, nord: 140, nordest: 110, nordouest: 50, centre: 70, sud: 80, grandanse: 35, nippes: 35, sudest: 40, gonave: 0, tortue: 0, vache: 0, cayemites: 0, navasse: 0 }
  },

  pnh: {
    reguliers: 6200, elite: 1150, polifront: 650, gardecotes: 220, civils: 980,
    blindes: 16, pickups: 115, drones: 8, helicopt: 0, vedettes: 3, munitions: 45,
    prisons: 17, cap_prisons: 4350, detenus: 11200,
    batiments_liste: [
      { id: "dgpnh", dept: "Ouest (Clercine / Tabarre)", nom: "Direction Générale PNH (DGPNH)", hommes: 950, cap: 1300 },
      { id: "acad_pnh", dept: "Ouest (Route de Frères)", nom: "Académie Nationale de Police (ENP)", hommes: 850, cap: 1200 },
      { id: "swat_utag", dept: "Ouest (Port-au-Prince)", nom: "Base Unités Spéciales (SWAT / UTAG / BRI)", hommes: 780, cap: 1100 },
      { id: "boid_fn", dept: "Ouest (Fort National)", nom: "Base BOID (Intervention & Maintien Ordre)", hommes: 420, cap: 650 },
      { id: "comm_pap", dept: "Ouest (PaP / Delmas / Pétion-Ville)", nom: "Commissariats PaP, Delmas & Pétion-Ville", hommes: 1250, cap: 1800 },
      { id: "comm_car", dept: "Ouest (Carrefour / CDB / Léogâne)", nom: "Commissariats Carrefour, CDB & Léogâne", hommes: 680, cap: 1100 },
      { id: "polifront_base", dept: "Frontières (Ouanaminthe / Malpasse / Belladère)", nom: "Bases PoliFront (Police Frontalière)", hommes: 650, cap: 900 },
      { id: "gardecotes_base", dept: "Côtes (Bizoton / Cap-Haïtien / Les Cayes)", nom: "Bases Garde-Côtes Haïtiennes (Killick)", hommes: 220, cap: 400 },
      { id: "comm_nord", dept: "Nord & Nord-Est (Cap-Haïtien / Fort-Liberté)", nom: "Commissariats Cap-Haïtien & Fort-Liberté", hommes: 1150, cap: 1600 },
      { id: "comm_art", dept: "Artibonite & Centre (Gonaïves / Saint-Marc / Hinche)", nom: "Commissariats Gonaïves, Saint-Marc & Hinche", hommes: 1100, cap: 1600 },
      { id: "comm_sud", dept: "Grand Sud (Cayes / Jacmel / Jérémie / Miragoâne)", nom: "Commissariats Cayes, Jacmel, Jérémie & Miragoâne", hommes: 1085, cap: 1600 },
      { id: "postes_iles", dept: "Îles (La Gonâve, La Tortue, Île-à-Vache)", nom: "Postes Policiers Insulaires", hommes: 65, cap: 250 }
    ],
    prisons_liste: [
      { id: "pen_nat", dept: "Ouest (Port-au-Prince)", nom: "Pénitencier National", detenus: 3650, cap: 800, etat: 25 },
      { id: "pris_cdb", dept: "Ouest (Croix-des-Bouquets)", nom: "Prison Civile de Croix-des-Bouquets", detenus: 1450, cap: 600, etat: 30 },
      { id: "pris_cab", dept: "Ouest (Cabaret)", nom: "Prison des Femmes de Cabaret", detenus: 420, cap: 250, etat: 55 },
      { id: "pris_cap", dept: "Nord (Cap-Haïtien)", nom: "Prison Civile du Cap-Haïtien", detenus: 1120, cap: 450, etat: 40 },
      { id: "pris_gon", dept: "Artibonite (Gonaïves / Saint-Marc)", nom: "Prisons Civiles Gonaïves & Saint-Marc", detenus: 1180, cap: 550, etat: 42 },
      { id: "pris_cay", dept: "Sud (Les Cayes)", nom: "Prison Civile des Cayes", detenus: 890, cap: 400, etat: 48 },
      { id: "pris_jac", dept: "Sud-Est (Jacmel)", nom: "Prison Civile de Jacmel", detenus: 640, cap: 300, etat: 50 },
      { id: "pris_jer", dept: "Grand'Anse / Nippes (Jérémie / Miragoâne)", nom: "Prisons de Jérémie & Miragoâne", detenus: 780, cap: 420, etat: 45 },
      { id: "pris_hin", dept: "Centre / Nord-Est / Nord-Ouest", nom: "Prisons Hinche, Fort-Liberté & Port-de-Paix", detenus: 1070, cap: 580, etat: 46 }
    ],
    dep: { ouest: 3800, arti: 1050, nord: 900, nordest: 500, nordouest: 400, centre: 600, sud: 650, grandanse: 350, nippes: 320, sudest: 420, gonave: 35, tortue: 18, vache: 12, cayemites: 0, navasse: 0 }
  },
  agr: { autosuffisance: 44, insecurite_alim: 5.4, etat_friche: 420000, etat_cult: 85000, priv_friche: 380000, priv_cult: 490000, irriguees: 95000, foret: 2.1 },
  edu: { scol: 58, ecoles_etat: 1850, lycees_etat: 240, arrieres_prof: 9, cantine: 18, enfants_hors: 0.65, subvention_priv: 12 },
  soc: { couverture: 15, lits: 4200, medecins: 1450, centres_sante: 310, deplaces: 1.04, camps: 115 },
  dip: { usa: 55, canada: 62, taiwan: 78, tw: 78, rd: 25, chine: 32, mmas: 1000, dons_cumules: 0 },
  jus: { etat_droit: 22, detention_prev: 82, cspj_valide: false, parl_actif: false, loi_antigang: false },

  banques: {
    fx: 131, reserves_usd: 480.0, infra_brh: 65,
    privees: [
      { nom: "Sogebank", liquidite: 78, credit_pme: 14.5 },
      { nom: "Unibank", liquidite: 82, credit_pme: 18.2 },
      { nom: "BNC (État)", liquidite: 68, credit_pme: 11.0 },
      { nom: "Capital Bank", liquidite: 71, credit_pme: 6.4 }
    ]
  },

  brh_comptes: [
    { id: "tresor", lieu: "BRH (Port-au-Prince)", nom: "Compte Courant du Trésor Public (MEF)", devise: "Mds HTG", solde: 15.0, taux: 0 },
    { id: "reserves", lieu: "BRH (Port-au-Prince)", nom: "Réserves Internationales Nettes (Devises)", devise: "M USD", solde: 480.0, taux: 2.5 },
    { id: "urgence", lieu: "BRH (Port-au-Prince)", nom: "Fonds National d'Urgence & Cyclones", devise: "Mds HTG", solde: 3.5, taux: 1.0 },
    { id: "fed_ny", lieu: "Étranger (Fed New York)", nom: "Réserves Or & Bons du Trésor US (Fed NY)", devise: "M USD", solde: 185.0, taux: 3.8 },
    { id: "bid_wash", lieu: "Étranger (Washington)", nom: "Fonds de Garantie BID / Banque Mondiale", devise: "M USD", solde: 95.0, taux: 1.5 },
    { id: "dette_ext", lieu: "Étranger (FMI/PetroCaribe)", nom: "Encours Dette Extérieure Totale", devise: "M USD", solde: -1850.0, taux: -2.2 }
  ],

  politique_monetaire: {
    reseau: "SWIFT", dollar_interdit: false, gourde_imposee: true,
    transactions_int: [
      "Virement SWIFT : Paiement importations carburants (-28.0 Millions USD)",
      "Règlement BID : Décaissement tranche réhabilitation routière (+15.0 Millions USD)"
    ]
  },

  contrats_eco: [
    { id: "hope", type: "Ancien accord", nom: "Loi HOPE/HELP Textile (USA)", cout: 0.5, benefTrim: 2.4, duree: 730, joursRestants: 0, actif: false, av: "+2.4 Milliards HTG/trim (2 ans)", cons: "+4 Tension syndicale" },
    { id: "codevi", type: "Ancien accord", nom: "Zone Franche CODEVI (Ouanaminthe)", cout: 0.5, benefTrim: 1.8, duree: 1095, joursRestants: 0, actif: false, av: "+1.8 Milliards HTG/trim (3 ans)", cons: "Pression frontalière" },
    { id: "vetiver", type: "Nouveau contrat", nom: "Filière Huile Vétiver (Sud)", cout: 3.5, benefTrim: 1.9, duree: 730, joursRestants: 0, actif: false, av: "+1.9 Milliards HTG/trim (2 ans)", cons: "Coût 3.5 Milliards HTG" },
    { id: "cacao", type: "Nouveau contrat", nom: "Cacao & Café Bio (Grand'Anse/Nord)", cout: 3.0, benefTrim: 1.6, duree: 730, joursRestants: 0, actif: false, av: "+1.6 Milliards HTG/trim (2 ans)", cons: "Coût 3.0 Milliards HTG" },
    { id: "solaire", type: "Nouveau contrat", nom: "Parcs Solaires & Réseau EDH", cout: 5.0, benefTrim: 2.8, duree: 1460, joursRestants: 0, actif: false, av: "+2.8 Milliards HTG/trim (4 ans)", cons: "Coût 5.0 Milliards HTG" },
    { id: "port_cap", type: "Nouveau contrat", nom: "Terminal Conteneurs & Croisières (Cap/Île-à-Vache)", cout: 6.5, benefTrim: 3.5, duree: 1826, joursRestants: 0, actif: false, av: "+3.5 Milliards HTG/trim (5 ans)", cons: "Coût 6.5 Milliards HTG" }
  ],

  entreprises_etat: [
    { nom: "DGI (Direction Générale des Impôts)", secteur: "Fiscalité", capital: 8.0, croissance: 1.5, entreesTrim: 14.5, chargesTrim: 2.2, benefTrim: 12.3 },
    { nom: "AGD (Administration Générale des Douanes)", secteur: "Douanes", capital: 10.0, croissance: 1.2, entreesTrim: 16.8, chargesTrim: 2.8, benefTrim: 14.0 },
    { nom: "APN (Autorité Portuaire Nationale)", secteur: "Ports", capital: 12.0, croissance: 2.5, entreesTrim: 3.6, chargesTrim: 2.4, benefTrim: 1.2 },
    { nom: "AAN (Autorité Aéroportuaire Nationale)", secteur: "Aéroports", capital: 9.0, croissance: 0.8, entreesTrim: 2.4, chargesTrim: 1.9, benefTrim: 0.5 },
    { nom: "EDH (Électricité d'Haïti)", secteur: "Énergie", capital: 18.0, croissance: -1.8, entreesTrim: 2.1, chargesTrim: 3.9, benefTrim: -1.8 },
    { nom: "DINEPA (Eau Potable & Assainissement)", secteur: "Eau", capital: 7.5, croissance: -0.9, entreesTrim: 0.9, chargesTrim: 1.6, benefTrim: -0.7 },
    { nom: "BNC (Banque Nationale de Crédit)", secteur: "Banque", capital: 10.0, croissance: 3.0, entreesTrim: 3.2, chargesTrim: 2.3, benefTrim: 0.9 },
    { nom: "ONA (Office National d'Assurance-Vieillesse)", secteur: "Social", capital: 11.0, croissance: 1.1, entreesTrim: 2.8, chargesTrim: 2.4, benefTrim: 0.4 },
    { nom: "CONATEL (Télécommunications)", secteur: "Télécoms", capital: 6.5, croissance: 2.8, entreesTrim: 2.2, chargesTrim: 1.1, benefTrim: 1.1 },
    { nom: "BMPAD (Monétisation Aide au Développement)", secteur: "Carburants", capital: 14.0, croissance: -1.2, entreesTrim: 4.5, chargesTrim: 5.4, benefTrim: -0.9 }
  ],

  mines_haiti: [
    { id: "or_ne", nom: "Or (Morne Bossa, Nord-Est)", unite: "kg", stockSousSol: 18000, stockExtrait: 0, prixUsdUnite: 85000, coutHtgUnite: 0.004, dureeJours: 45, enCoursJours: 0, qteEnCours: 0 },
    { id: "baux_ni", nom: "Bauxite (Plateau Rochelois, Nippes)", unite: "tonnes", stockSousSol: 12000000, stockExtrait: 0, prixUsdUnite: 65, coutHtgUnite: 0.000003, dureeJours: 30, enCoursJours: 0, qteEnCours: 0 },
    { id: "marbre_su", nom: "Marbre (Camp-Perrin, Sud)", unite: "tonnes", stockSousSol: 25000000, stockExtrait: 0, prixUsdUnite: 140, coutHtgUnite: 0.000006, dureeJours: 30, enCoursJours: 0, qteEnCours: 0 }
  ],

  sieges_ministeres: [
    { id: "siege_mef", min: "Finances (MEF)", statut: "Propriété État", loyerTrim: 0, coutConst: 4.5, ouvriers: 450, etat: 55 },
    { id: "siege_mtptc", min: "Travaux Publics (MTPTC)", statut: "Location Privée", loyerTrim: 0.45, coutConst: 4.0, ouvriers: 400, etat: 45 },
    { id: "siege_menfp", min: "Éducation (MENFP)", statut: "Location Privée", loyerTrim: 0.55, coutConst: 4.2, ouvriers: 420, etat: 40 },
    { id: "siege_mspp", min: "Santé & Social (MSPP)", statut: "Location Privée", loyerTrim: 0.50, coutConst: 4.2, ouvriers: 420, etat: 42 },
    { id: "siege_marndr", min: "Agriculture (MARNDR — Damien)", statut: "Propriété État", loyerTrim: 0, coutConst: 3.8, ouvriers: 380, etat: 50 },
    { id: "siege_mae", min: "Affaires Étrangères (MAE)", statut: "Location Privée", loyerTrim: 0.40, coutConst: 3.6, ouvriers: 350, etat: 60 },
    { id: "siege_mjsp", min: "Justice (MJSP)", statut: "Location Privée", loyerTrim: 0.48, coutConst: 4.0, ouvriers: 400, etat: 35 }
  ],

  detachements_min: {
    finances: { fadh: 40, pnh: 120 }, travaux: { fadh: 60, pnh: 80 }, agriculture: { fadh: 20, pnh: 40 },
    education: { fadh: 0, pnh: 90 }, social: { fadh: 30, pnh: 110 }, diplomatie: { fadh: 20, pnh: 60 }, justice: { fadh: 30, pnh: 150 }
  },

  circulation: { indice: 34, rn1: 30, rn2: 35, rn3: 45, rn4: 50, pap: 22 },

  gestion_min: {
    travaux: { personnel: 3200, cap_personnel: 4500, salaire_moy: 0.006, log_nom: "Pick-ups & Camionnettes MTPTC", log_qte: 38, log_etat: 62, log_prix: 0.08, spe_nom: "Bulldozers, Niveleuses & Bennes", spe_qte: 32, spe_etat: 55, spe_prix: 0.45 },
    agriculture: { personnel: 2600, cap_personnel: 3800, salaire_moy: 0.005, log_nom: "Pick-ups 4x4 Logistiques MARNDR", log_qte: 32, log_etat: 60, log_prix: 0.08, spe_nom: "Tracteurs & Moissonneuses", spe_qte: 48, spe_etat: 52, spe_prix: 0.25 },
    education: { personnel: 24500, cap_personnel: 28000, salaire_moy: 0.004, log_nom: "Pick-ups Inspection & Camions Cantine", log_qte: 36, log_etat: 64, log_prix: 0.08, spe_nom: "Bus Scolaires Publics (Dignité)", spe_qte: 35, spe_etat: 58, spe_prix: 0.20 },
    sport: { personnel: 340, cap_personnel: 600, salaire_moy: 0.005, log_nom: "Pick-ups Logistiques MJSAC", log_qte: 6, log_etat: 65, log_prix: 0.08, spe_nom: "Minibus & Cars Sélections Nationales", spe_qte: 8, spe_etat: 60, spe_prix: 0.18 },
    social: { personnel: 6800, cap_personnel: 8500, salaire_moy: 0.005, log_nom: "Pick-ups Sanitaires & Camions PROMESS", log_qte: 38, log_etat: 66, log_prix: 0.08, spe_nom: "Ambulances Nationales (CAN)", spe_qte: 42, spe_etat: 54, spe_prix: 0.22 },
    diplomatie: { personnel: 680, cap_personnel: 950, salaire_moy: 0.008, log_nom: "Véhicules Logistiques & Courrier MAE", log_qte: 16, log_etat: 78, log_prix: 0.09, spe_nom: "Berlines Blindées & Représentation", spe_qte: 24, spe_etat: 80, spe_prix: 0.30 },
    justice: { personnel: 2150, cap_personnel: 3000, salaire_moy: 0.006, log_nom: "Pick-ups Parquet, ULCC & Greffes", log_qte: 22, log_etat: 62, log_prix: 0.08, spe_nom: "Fourgons Cellulaires & Escorte DAP", spe_qte: 16, spe_etat: 50, spe_prix: 0.28 }
  },

  corps_diplomatique: [
    { id: "dip_1", nom: "Amb. Jean-Robert Estimé", grade: "Ambassadeur Plénipotentiaire", comp: 85, posteId: "amb_usa" },
    { id: "dip_2", nom: "Amb. Marie-Claire Voltaire", grade: "Représentante Permanente ONU", comp: 88, posteId: "amb_can" },
    { id: "dip_3", nom: "Amb. Fritznel Dorval", grade: "Ambassadeur Extraordinaire", comp: 76, posteId: "amb_rd" },
    { id: "dip_4", nom: "Amb. Régine Augustin", grade: "Ambassadrice Europe / UE", comp: 82, posteId: "amb_fra" },
    { id: "dip_5", nom: "Amb. Patrick Saint-Hilaire", grade: "Ambassadeur Asie", comp: 80, posteId: "amb_tai" },
    { id: "dip_6", nom: "Amb. Nadia Charles", grade: "Ambassadrice Union Africaine", comp: 79, posteId: "amb_afs" },
    { id: "dip_7", nom: "Amb. Marc-Antoine Bazin", grade: "Diplomate de Carrière", comp: 84, posteId: null },
    { id: "dip_8", nom: "Amb. Danielle Léger", grade: "Consule Générale / Négociatrice", comp: 78, posteId: null },
    { id: "dip_9", nom: "Amb. Kévin Toussaint", grade: "Envoyé Spécial BRICS / Asie", comp: 81, posteId: null }
  ],

  ambassades_liste: [
    { id: "amb_usa", continent: "Amériques & Caraïbes", pays: "États-Unis (Washington D.C. & Consulats)", ouverte: true, relation: 58, coutOuv: 1.5, av: "+Dons USAID & accords commerciaux", cons: "Forte dépendance politique" },
    { id: "amb_can", continent: "Amériques & Caraïbes", pays: "Canada (Ottawa & Montréal)", ouverte: true, relation: 64, coutOuv: 1.4, av: "+Coopération sécurité & diaspora", cons: "Exigences gouvernance" },
    { id: "amb_rd", continent: "Amériques & Caraïbes", pays: "République Dominicaine (Santo Domingo)", ouverte: true, relation: 28, coutOuv: 1.2, av: "+Commerce frontalier & douanes", cons: "Tensions migratoires & canal" },
    { id: "amb_cub", continent: "Amériques & Caraïbes", pays: "Cuba & Bahamas (La Havane / Nassau)", ouverte: true, relation: 68, coutOuv: 1.1, av: "+Brigades médicales & pêche", cons: "Pression diplomatique US" },
    { id: "amb_bre", continent: "Amériques & Caraïbes", pays: "Brésil, Chili & Mexique (Brasília / Santiago)", ouverte: true, relation: 62, coutOuv: 1.3, av: "+Bourses études & marché sud-américain", cons: "Coût fonctionnement" },
    { id: "amb_jam", continent: "Amériques & Caraïbes", pays: "Jamaïque, Panama & Colombie (Kingston / Panamá)", ouverte: false, relation: 55, coutOuv: 1.3, av: "+Hub maritime & commerce CARICOM", cons: "-1.3 Mds HTG ouverture" },
    { id: "amb_fra", continent: "Europe", pays: "France & Union Européenne (Paris / Bruxelles)", ouverte: true, relation: 60, coutOuv: 1.5, av: "+Fonds FED & projets eau/routes", cons: "Conditions budgétaires UE" },
    { id: "amb_vat", continent: "Europe", pays: "Saint-Siège & Suisse (Vatican / Genève)", ouverte: true, relation: 72, coutOuv: 1.3, av: "+Médiation sociale & agences ONU", cons: "Faible impact financier direct" },
    { id: "amb_all", continent: "Europe", pays: "Allemagne & Royaume-Uni (Berlin / Londres)", ouverte: false, relation: 45, coutOuv: 1.6, av: "+Investissements solaire & ports", cons: "-1.6 Mds HTG ouverture" },
    { id: "amb_esp", continent: "Europe", pays: "Espagne & Italie (Madrid / Rome)", ouverte: false, relation: 50, coutOuv: 1.4, av: "+Tourisme & coopération agricole FAO", cons: "-1.4 Mds HTG ouverture" },
    { id: "amb_tai", continent: "Asie & Moyen-Orient", pays: "Taïwan (Taipei)", ouverte: true, relation: 78, coutOuv: 1.2, av: "+Financement riziculture & électricité", cons: "Bloque relations officielles Pékin" },
    { id: "amb_jap", continent: "Asie & Moyen-Orient", pays: "Japon & Qatar (Tokyo / Doha)", ouverte: true, relation: 66, coutOuv: 1.4, av: "+Dons infrastructures & santé", cons: "Éloignement géographique" },
    { id: "amb_chn", continent: "Asie & Moyen-Orient", pays: "Chine & Inde (Pékin / New Delhi)", ouverte: false, relation: 35, coutOuv: 1.8, av: "+Accès BRICS & grands chantiers", cons: "-20% relation USA & Taïwan" },
    { id: "amb_eau", continent: "Asie & Moyen-Orient", pays: "Émirats Arabes Unis & Corée du Sud (Abu Dhabi / Séoul)", ouverte: false, relation: 48, coutOuv: 1.5, av: "+Investissements ports & industrie", cons: "-1.5 Mds HTG ouverture" },
    { id: "amb_afs", continent: "Afrique", pays: "Afrique du Sud & Bénin (Pretoria / Cotonou)", ouverte: true, relation: 70, coutOuv: 1.2, av: "+Leadership Union Africaine", cons: "Faibles échanges commerciaux" },
    { id: "amb_ken", continent: "Afrique", pays: "Kenya & Rwanda (Nairobi / Kigali)", ouverte: false, relation: 65, coutOuv: 1.3, av: "+Appui sécurité MMAS & police", cons: "-1.3 Mds HTG ouverture" },
    { id: "amb_mar", continent: "Afrique", pays: "Maroc & Sénégal (Rabat / Dakar)", ouverte: false, relation: 58, coutOuv: 1.2, av: "+Engrais phosphates & bourses", cons: "-1.2 Mds HTG ouverture" },
    { id: "amb_aus", continent: "Océanie", pays: "Australie & Nouvelle-Zélande (Canberra)", ouverte: false, relation: 50, coutOuv: 1.5, av: "+Coopération minière & climat", cons: "-1.5 Mds HTG ouverture" }
  ],

  organisations_int: [
    { id: "onu", nom: "ONU & Conseil de Sécurité (BINUH / MMAS)", relation: 55, av: "+Renforts policiers & légitimité", cons: "Rapports critiques droits humains" },
    { id: "oea", nom: "OEA & CARICOM (Intégration Régionale)", relation: 60, av: "+Médiation politique & libre-échange", cons: "Lenteur décisionnelle" },
    { id: "fmi_bm", nom: "FMI, Banque Mondiale & BID", relation: 50, av: "+Prêts concessionnels & appui budget", cons: "Austérité & contrôle dépenses" },
    { id: "brics_org", nom: "Nouvelle Banque de Développement (BRICS+)", relation: 32, av: "+Financements sans conditions politiques", cons: "Friction avec Washington" }
  ],

  appels_offres_dons: [
    { id: "ao_bid", bailleur: "BID (Banque Interaméricaine)", titre: "Don Réhabilitation Routes & Ponts Provinciaux", gainHtg: 3.5, req: "Contrôle ≥ 40%", pris: false, av: "+3.5 Mds HTG Trésor", cons: "Audit strict MTPTC" },
    { id: "ao_ue", bailleur: "Union Européenne (FED)", titre: "Appel d'offres Sécurité Alimentaire & Irrigation", gainHtg: 2.8, req: "Agriculture ≥ 45%", pris: false, av: "+2.8 Mds HTG Trésor", cons: "Normes environnementales" },
    { id: "ao_can", bailleur: "Affaires Mondiales Canada", titre: "Fonds d'Appui Académie PNH & Justice", gainHtg: 2.2, req: "État de droit ≥ 25%", pris: false, av: "+2.2 Mds HTG Trésor", cons: "Suivi droits humains" },
    { id: "ao_qatar", bailleur: "Fonds de Développement du Qatar", titre: "Don Hôpitaux & Énergie Solaire", gainHtg: 3.0, req: "Relation Asie/MO ≥ 60%", pris: false, av: "+3.0 Mds HTG Trésor", cons: "Coopération bilatérale" }
  ],

  recherche_edu: [
    { id: "rech_agro", nom: "Institut de Recherche Agronomique (FAMV / Damien)", niveau: 1, cout: 1.5, av: "+5% rendement agricole & semences", cons: "-1.5 Mds HTG & 25j recherche" },
    { id: "rech_sol", nom: "Laboratoire Énergie Solaire & Génie Parasismique (FDS)", niveau: 1, cout: 1.8, av: "-15% coût chantiers & énergie propre", cons: "-1.8 Mds HTG & 30j recherche" },
    { id: "rech_med", nom: "Centre Recherche Médecine Tropicale & Pharmacopée", niveau: 1, cout: 1.6, av: "+5% couverture santé & baisse épidémies", cons: "-1.6 Mds HTG & 25j recherche" }
  ],

  formations_jeunes: {
    centres_infp: 18, cap_jeunes: 12000, jeunes_formes: 4500,
    filieres: [
      { id: "form_btp", nom: "BTP, Maçonnerie, Électricité & Engins Lourds", inscrits: 1800, cout: 1.2, av: "+1 000 ouvriers qualifiés (accélère MTPTC)", cons: "Coût 1.2 Mds HTG" },
      { id: "form_agro", nom: "Agro-Industrie, Mécanique Agricole & Pêche", inscrits: 1500, cout: 1.0, av: "+1 000 techniciens agricoles (-0.5% chômage)", cons: "Coût 1.0 Mds HTG" },
      { id: "form_num", nom: "Informatique, Télécoms & Tourisme", inscrits: 1200, cout: 1.1, av: "+1 000 jeunes diplômés (-0.5% chômage)", cons: "Coût 1.1 Mds HTG" }
    ]
  },

  sports: {
    joueurs_actifs: 420, cap_centres: 800, niveau_grenadiers: 58,
    stades_liste: [
      { id: "stade_sc", dept: "Ouest (Port-au-Prince)", nom: "Stade Sylvio Cator (Stade National)", cap: 15000, etat: 30, cout: 2.8, ouvriers: 320 },
      { id: "parc_st", dept: "Ouest (Pétion-Ville)", nom: "Parc Sainte-Thérèse & Académie FIFA CDB", cap: 6000, etat: 55, cout: 1.8, ouvriers: 200 },
      { id: "parc_cap", dept: "Nord (Cap-Haïtien)", nom: "Parc Saint-Victor & Complexe Sportif du Nord", cap: 8000, etat: 45, cout: 2.2, ouvriers: 250 },
      { id: "parc_art", dept: "Artibonite (Saint-Marc / Gonaïves)", nom: "Parc Levelt & Parc Miguel Saint-Jean", cap: 7000, etat: 48, cout: 2.0, ouvriers: 220 },
      { id: "parc_sud", dept: "Sud / Grand'Anse (Les Cayes / Jérémie)", nom: "Parc Gabion & Centres Sportifs Grand Sud", cap: 5500, etat: 42, cout: 1.9, ouvriers: 210 }
    ]
  },

  entites_min: {
    travaux: [
      { id: "peligre", dept: "Centre (Mirebalais)", nom: "Centrale Hydroélectrique de Péligre (54 MW)", etat: 45, cout: 3.5 },
      { id: "varreux", dept: "Ouest (Cité Soleil)", nom: "Terminal Pétrolier & Centrale Varreux", etat: 30, cout: 4.0 },
      { id: "port_cap", dept: "Nord (Cap-Haïtien)", nom: "Port International & Aéroport du Cap-Haïtien", etat: 60, cout: 3.2 },
      { id: "port_laf", dept: "Ouest (Cabaret)", nom: "Port Lafito & Corridor RN1", etat: 55, cout: 3.8 }
    ],
    agriculture: [
      { id: "odva", dept: "Artibonite (Pont-Sondé)", nom: "ODVA — Vallée de l'Artibonite (Riziculture)", etat: 42, cout: 2.5 },
      { id: "culsac", dept: "Ouest (Croix-des-Bouquets)", nom: "Plaine du Cul-de-Sac & Rivière Grise", etat: 35, cout: 2.2 },
      { id: "torbeck", dept: "Sud (Les Cayes / Torbeck)", nom: "Plaine des Cayes & Canal d'Avezac", etat: 50, cout: 2.0 },
      { id: "maribahoux", dept: "Nord-Est (Ouanaminthe)", nom: "Plaine de Maribahoux & Canal Rivière Massacre", etat: 58, cout: 1.8 }
    ],
    education: [
      { id: "ueh", dept: "Ouest (Port-au-Prince)", nom: "Université d'État d'Haïti (UEH — 11 Facultés)", etat: 40, cout: 3.0 },
      { id: "upr", dept: "Nord / Artibonite / Sud", nom: "Universités Publiques en Région (UPR)", etat: 48, cout: 2.4 },
      { id: "lyc_tou", dept: "Ouest (Port-au-Prince)", nom: "Lycée Toussaint Louverture & Lycée Pétion", etat: 35, cout: 1.8 },
      { id: "ens", dept: "Ouest (Canapé-Vert)", nom: "École Normale Supérieure (Formation Maîtres)", etat: 45, cout: 1.5 }
    ],
    social: [
      { id: "hueh", dept: "Ouest (Port-au-Prince)", nom: "Hôpital de l'Université d'État d'Haïti (HUEH)", etat: 25, cout: 4.5 },
      { id: "hum", dept: "Centre (Mirebalais)", nom: "Hôpital Universitaire de Mirebalais (HUM)", etat: 75, cout: 2.5 },
      { id: "justin", dept: "Nord (Cap-Haïtien)", nom: "Hôpital Universitaire Justinien", etat: 55, cout: 2.8 },
      { id: "immac", dept: "Sud (Les Cayes)", nom: "Hôpital Immaculée Conception des Cayes", etat: 52, cout: 2.2 }
    ],
    justice: [
      { id: "cass", dept: "Ouest (Champ de Mars)", nom: "Cour de Cassation & Cour Supérieure des Comptes", etat: 30, cout: 1.8 },
      { id: "tpi_pap", dept: "Ouest (Bicentenaire)", nom: "Tribunal de Première Instance de Port-au-Prince", etat: 20, cout: 2.2 },
      { id: "cep", dept: "Ouest (Pétion-Ville)", nom: "Conseil Électoral Provisoire (CEP) & ONI", etat: 35, cout: 2.5 },
      { id: "ulcc_ucref", dept: "Ouest (Pacot / Delmas)", nom: "ULCC & UCREF (Brigades Anti-Corruption)", etat: 45, cout: 1.5 }
    ]
},
  flux_temps_reel:{
    depenses_cumul: 0,
    recettes_cumul: 0,
    journal: ["J1 : Ouverture de l'exercice fiscal 2026-2027 (Loi de Finances : 401.2 Milliards HTG)."]
  },
  files_attente_def: {
    recrutements: [],
    livraisons: [],
    deploiements: [],
    journal_ops: ["J1 : État d'urgence sécuritaire décrété sur l'Ouest et l'Artibonite."]
  },

  files_ministeres: {
    travaux: [],
    agriculture: [],
    education: [],
    social: [],
    diplomatie: [],
    justice: []
  },

  routes_construites: [],
  projets_iles: [],
  brh_journal: ["Ouverture de la session monétaire BRH (1 USD = 131 HTG)."],
  historique: ["<strong>J1 :</strong> Investiture présidentielle au Palais National (1er Octobre 2026)."]
};

const DEPTS_INFO = {
  ou: { nom: "Ouest (Port-au-Prince / Croix-des-Bouquets)", pop: "4.25 Millions", popNum: 4.25, ctrl: 15, eco: 32, ecoles: 4820, hopitaux: 42, menace: "Épicentre de la crise (Viv Ansanm contrôle 85% de la capitale)" },
  ar: { nom: "Artibonite (Gonaïves / Saint-Marc)", pop: "1.85 Millions", popNum: 1.85, ctrl: 35, eco: 40, ecoles: 1950, hopitaux: 18, menace: "Grenier à riz menacé par les gangs (Savien / Kokorat San Ras)" },
  n:  { nom: "Nord (Cap-Haïtien)", pop: "1.15 Millions", popNum: 1.15, ctrl: 65, eco: 52, ecoles: 1420, hopitaux: 16, menace: "Poumon économique du Nord, pression migratoire interne" },
  ce: { nom: "Centre (Hinche / Mirebalais)", pop: "0.80 Millions", popNum: 0.80, ctrl: 45, eco: 35, ecoles: 980, hopitaux: 11, menace: "Axe stratégique vers la RD et barrage hydroélectrique de Péligre" },
  su: { nom: "Sud (Les Cayes)", pop: "0.83 Millions", popNum: 0.83, ctrl: 62, eco: 45, ecoles: 1120, hopitaux: 14, menace: "Zone agricole & portuaire en reconstruction post-séisme" },
  se: { nom: "Sud-Est (Jacmel)", pop: "0.68 Millions", popNum: 0.68, ctrl: 66, eco: 42, ecoles: 890, hopitaux: 9, menace: "Enclavement routier (RN4) & potentiel touristique" },
  no: { nom: "Nord-Ouest (Port-de-Paix)", pop: "0.78 Millions", popNum: 0.78, ctrl: 58, eco: 28, ecoles: 940, hopitaux: 8, menace: "Sécheresse chronique & routes dégradées" },
  ga: { nom: "Grand'Anse (Jérémie)", pop: "0.50 Millions", popNum: 0.50, ctrl: 64, eco: 34, ecoles: 680, hopitaux: 7, menace: "Isolement géographique & vulnérabilité cyclonique" },
  ne: { nom: "Nord-Est (Fort-Liberté / Ouanaminthe)", pop: "0.42 Millions", popNum: 0.42, ctrl: 60, eco: 48, ecoles: 560, hopitaux: 6, menace: "Frontière RD, canal sur la rivière Massacre & zone franche" },
  ni: { nom: "Nippes (Miragoâne)", pop: "0.37 Millions", popNum: 0.37, ctrl: 62, eco: 38, ecoles: 490, hopitaux: 6, menace: "Carrefour de la RN2 vers le Grand Sud & gisements de bauxite" },
  gonave:    { nom: "Île de la Gonâve (Anse-à-Galets / Pointe-à-Raquette)", pop: "92 000 hab.", popNum: 0.092, ctrl: 55, eco: 18, ecoles: 78, hopitaux: 3, menace: "Enclavement maritime, pénurie d'eau potable & déboisement" },
  tortue:    { nom: "Île de la Tortue (Nord-Ouest)", pop: "36 000 hab.", popNum: 0.036, ctrl: 60, eco: 22, ecoles: 38, hopitaux: 2, menace: "Trafic maritime, manque de port & d'électricité" },
  vache:     { nom: "Île-à-Vache (Sud)", pop: "14 500 hab.", popNum: 0.0145, ctrl: 70, eco: 30, ecoles: 17, hopitaux: 1, menace: "Pêche artisanale, érosion côtière & écotourisme" },
  cayemites: { nom: "Îles Cayemites (Grande & Petite Cayemite)", pop: "18 000 hab.", popNum: 0.018, ctrl: 65, eco: 20, ecoles: 12, hopitaux: 1, menace: "Absence de commissariat fixe, liaison uniquement par barque" },
  navasse:   { nom: "Île de la Navasse (Souveraineté Haïtienne)", pop: "0 hab. (Inhabitée)", popNum: 0.000, ctrl: 10, eco: 0, ecoles: 0, hopitaux: 0, menace: "Litige territorial : contrôlée de fait par l'US Coast Guard" }
};

const COORDS_DEPTS = {
  no: { x: 215, y: 68 }, n: { x: 325, y: 72 }, ne: { x: 405, y: 90 },
  ar: { x: 300, y: 145 }, ce: { x: 392, y: 175 }, ou: { x: 345, y: 235 },
  se: { x: 340, y: 298 }, ni: { x: 212, y: 274 }, ga: { x: 92, y: 272 }, su: { x: 145, y: 315 },
  gonave: { x: 242, y: 196 }, tortue: { x: 252, y: 23 }, vache: { x: 120, y: 348 },
  cayemites: { x: 145, y: 242 }, navasse: { x: 15, y: 235 }
};

const PROJETS_ROUTES = [
  { id: "r_no", nom: "Corridor Nord-Ouest (Gonaïves - Port-de-Paix)", dept: "no", cout: 2.5, pts: "282,165 215,68" },
  { id: "r_ga", nom: "Route Grand'Anse (Les Cayes - Jérémie)", dept: "ga", cout: 2.2, pts: "145,315 92,272" },
  { id: "r_ce", nom: "Transversale Centre-Est (Hinche - Ouanaminthe)", dept: "ce", cout: 2.8, pts: "392,175 405,90" }
];

const CRISES_TRIM = [
  {
    titre: "🚨 BILAN TRIMESTRIEL : BLOCUS CARBURANTS À VARREUX",
    texte: "Les groupes armés bloquent le terminal pétrolier de Varreux. Les transports et hôpitaux menacent de s'arrêter.",
    choix: [
      { t: "1. Opération conjointe FAd'H / PNH / MMAS", d: "-3.0 Milliards HTG Trésor, +5% Contrôle", fn: () => { G.tresorerie -= 3.0; G.controle += 5; G.tension -= 4; } },
      { t: "2. Importation d'urgence par le port du Cap-Haïtien", d: "-4.5 Milliards HTG Trésor, +4% Légitimité", fn: () => { G.tresorerie -= 4.5; G.legitimite += 4; } }
    ]
  },
  {
    titre: "🌊 ALERTE CYCLONIQUE DANS LE GRAND SUD",
    texte: "Une forte tempête frappe Les Cayes, Jérémie et l'Île-à-Vache.",
    choix: [
      { t: "1. Débloquer le Fonds National d'Urgence", d: "-3.5 Milliards HTG Trésor, +6% Légitimité", fn: () => { G.tresorerie -= 3.5; G.legitimite += 6; G.tension -= 5; } },
      { t: "2. Appel à l'aide internationale", d: "+4.0 Milliards HTG Trésor, +6% Soutien Int.", fn: () => { G.tresorerie += 4.0; G.soutien_int += 6; } }
    ]
  }
];
