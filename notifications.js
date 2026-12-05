const BIBLIOTHEQUE_NOTIFS = [
  {
    id: "DIP-001", num: "#001", emetteur: "États-Unis", paysId: "amb_usa",
    domaine: "Sécurité nationale & Frontières", urgence: "Urgence élevée", delai: 30,
    titre: "Accord de surveillance des frontières terrestres et maritimes",
    message: "Le gouvernement américain propose un accord de coopération destiné à renforcer la surveillance des frontières terrestres et maritimes d'Haïti, avec des équipements de détection et une formation spécialisée.",
    offre: ["Financement de 2.2 Milliards HTG", "Équipements de détection & drones de surveillance", "Formation spécialisée PoliFront & Garde-Côtes"],
    conditions: ["Mécanisme conjoint d'évaluation pendant 5 ans", "Traçabilité stricte des équipements"],
    dev: {
      accept: { tresor: 2.2, ctrl: 4, rel: 10, dipKey: "usa", leg: 3, ten: 3, delaiEffet: 30, msg: "Accord frontalier signé avec Washington (+2.2 Mds HTG, +4% Contrôle, +10% USA)." },
      refuse: { rel: -5, dipKey: "usa", leg: 2, msg: "Proposition américaine déclinée (-5% USA, +2% Souveraineté perçue)." },
      negocier: { tresor: 2.0, ctrl: 3, rel: 6, dipKey: "usa", delaiEffet: 90, msg: "Négociations ouvertes : supervision réduite, déploiement reporté de 3 mois." }
    }
  },
  {
    id: "DIP-002", num: "#002", emetteur: "Canada", paysId: "amb_can",
    domaine: "Sécurité & Formation policière", urgence: "Urgence normale", delai: 45,
    titre: "Programme canadien de professionnalisation de la PNH",
    message: "Le gouvernement canadien propose un programme de formation, d'équipement et d'accompagnement institutionnel de la Police nationale d'Haïti (police communautaire et des frontières).",
    offre: ["Budget de 1.2 Milliards HTG", "Formation de 300 policiers et cadres PNH", "Assistance technique en gestion RH & enquêtes"],
    conditions: ["Sélection transparente des participants", "Respect strict des droits humains et rapports semestriels"],
    dev: {
      accept: { tresor: 1.2, ctrl: 3, pnhReg: 300, rel: 10, dipKey: "canada", leg: 4, delaiEffet: 45, msg: "Programme PNH-Canada lancé (+1.2 Mds HTG, +300 policiers formés, +10% Canada)." },
      refuse: { rel: -4, dipKey: "canada", msg: "Offre canadienne refusée (-4% Canada)." },
      negocier: { tresor: 1.2, ctrl: 3, pnhReg: 300, rel: 7, dipKey: "canada", delaiEffet: 90, msg: "Accord négocié : formations étendues aux commissariats de province (+90j)." }
    }
  },
  {
    id: "DIP-003", num: "#003", emetteur: "Brésil", paysId: "amb_bre",
    domaine: "Coopération régionale & Protection civile", urgence: "Urgence normale", delai: 60,
    titre: "Formation d'officiers à la gestion de crise et protection civile",
    message: "Le gouvernement brésilien propose d'accueillir des officiers haïtiens dans des centres de formation à la gestion de crise et d'établir trois centres régionaux de protection civile.",
    offre: ["Financement de 0.9 Milliards HTG", "Formation de 250 agents de protection civile", "Fourniture de matériel de secours"],
    conditions: ["Désignation d'une institution haïtienne responsable", "Accès équitable aux régions"],
    dev: {
      accept: { tresor: 0.9, rel: 9, leg: 5, ten: -3, delaiEffet: 40, msg: "Coopération Brésil-Haïti signée (+0.9 Mds HTG, +5% Légitimité, -3 Tension)." },
      refuse: { rel: -3, msg: "Offre brésilienne déclinée (-3% Brésil)." },
      negocier: { tresor: 0.9, rel: 6, leg: 6, delaiEffet: 90, msg: "Accord négocié incluant les universités haïtiennes dans la formation (+90j)." }
    }
  },
  {
    id: "DIP-005", num: "#005", emetteur: "ONU", paysId: "onu", isOrg: true,
    domaine: "Sécurité nationale & Coordination", urgence: "Urgence élevée", delai: 30,
    titre: "Soutien logistique et technique aux forces de sécurité",
    message: "Les Nations Unies proposent un appui logistique et technique pour améliorer la coordination entre les autorités haïtiennes et les partenaires internationaux (MMAS).",
    offre: ["Financement de 2.4 Milliards HTG", "Véhicules de transport & équipements radio", "Renfort coordination sécuritaire"],
    conditions: ["Plan national d'utilisation des équipements", "Respect des normes internationales des droits humains"],
    dev: {
      accept: { tresor: 2.4, ctrl: 4, rel: 10, leg: 3, delaiEffet: 30, msg: "Appui logistique ONU validé (+2.4 Mds HTG, +4% Contrôle, +10% ONU)." },
      refuse: { rel: -5, leg: 2, msg: "Appui ONU décliné (-5% ONU, +2% Souveraineté)." },
      negocier: { tresor: 2.2, ctrl: 3, rel: 6, delaiEffet: 90, msg: "Négociation ONU : supervision allégée, livraison dans 90 jours." }
    }
  },
  {
    id: "DIP-011", num: "#011", emetteur: "Japon", paysId: "amb_jap",
    domaine: "Infrastructures & Ponts", urgence: "Urgence normale", delai: 45,
    titre: "Réhabilitation de ponts et routes secondaires résilients",
    message: "Le gouvernement japonais propose de financer la réhabilitation de ponts et de routes secondaires essentiels à l'accès aux services publics dans les départements.",
    offre: ["Don de 2.6 Milliards HTG (MTPTC)", "Normes parasismiques et anti-cycloniques", "Assistance d'ingénieurs japonais"],
    conditions: ["Procédures d'appels d'offres transparentes", "Garantie d'entretien par le MTPTC"],
    dev: {
      accept: { tp: 2.6, rel: 12, leg: 5, chom: -0.5, delaiEffet: 40, msg: "Don japonais débloqué (+2.6 Mds HTG caisse MTPTC, +5% Légitimité, -0.5% Chômage)." },
      refuse: { rel: -4, msg: "Don japonais décliné (-4% Japon)." },
      negocier: { tp: 2.4, rel: 8, leg: 4, delaiEffet: 80, msg: "Accord négocié privilégiant la main-d'œuvre locale des départements." }
    }
  },
  {
    id: "DIP-012", num: "#012", emetteur: "Union Européenne", paysId: "amb_fra",
    domaine: "Infrastructures & Eau Potable", urgence: "Urgence normale", delai: 45,
    titre: "Programme de réhabilitation des bâtiments publics et réseaux d'eau",
    message: "L'Union européenne propose un programme de réhabilitation de bâtiments publics, de routes et de réseaux d'eau (DINEPA) dans plusieurs communes haïtiennes.",
    offre: ["Don de 3.2 Milliards HTG", "Réhabilitation réseaux d'eau communaux", "Rénovation bâtiments administratifs"],
    conditions: ["Audits financiers indépendants", "Publication officielle des contrats attribués"],
    dev: {
      accept: { tresor: 3.2, rel: 10, leg: 5, delaiEffet: 35, msg: "Programme UE signé (+3.2 Mds HTG Trésor, +5% Légitimité)." },
      refuse: { rel: -5, msg: "Programme UE refusé (-5% UE)." },
      negocier: { tresor: 2.8, rel: 7, leg: 4, delaiEffet: 90, msg: "Programme UE négocié avec décaissement par tranches trimestrielles." }
    }
  },
  {
    id: "DIP-016", num: "#016", emetteur: "Émirats Arabes Unis", paysId: "amb_eau",
    domaine: "Commerce & Zones Logistiques", urgence: "Urgence normale", delai: 45,
    titre: "Développement d'une zone logistique portuaire",
    message: "Un consortium d'investisseurs émiratis propose de développer une zone logistique et commerciale près d'un axe portuaire haïtien.",
    offre: ["Investissement direct de 3.0 Milliards HTG", "Création d'emplois portuaires (-0.6% chômage)"],
    conditions: ["Cadre fiscal prévisible", "Concession portuaire de longue durée"],
    dev: {
      accept: { tresor: 3.0, chom: -0.6, rel: 12, ten: 3, delaiEffet: 45, msg: "Consortium émirati approuvé (+3.0 Mds HTG, -0.6% Chômage | +3 Tension syndicale)." },
      refuse: { rel: -4, msg: "Offre des Émirats déclinée." },
      negocier: { tresor: 2.5, chom: -0.5, rel: 8, delaiEffet: 90, msg: "Concession négociée avec clause de participation majoritaire de l'APN." }
    }
  },
  {
    id: "DIP-017", num: "#017", emetteur: "Chine (Consortium Solaire)", paysId: "amb_chn",
    domaine: "Énergie & Infrastructures Publiques", urgence: "Urgence normale", delai: 45,
    titre: "Installation de systèmes solaires avec stockage pour établissements publics",
    message: "Un consortium d'entreprises chinoises propose le financement et l'installation de parcs solaires avec batteries pour alimenter les hôpitaux et écoles publics.",
    offre: ["Financement de 3.4 Milliards HTG", "Énergie solaire pour hôpitaux et écoles", "Maintenance technique incluse"],
    conditions: ["Contrats commerciaux transparents", "Garantie de maintenance à long terme"],
    dev: {
      accept: { tp: 3.4, rel: 12, dipKey: "chine", usaDelta: -8, delaiEffet: 45, msg: "Parcs solaires chinois lancés (+3.4 Mds HTG MTPTC | -8% Relations USA)." },
      refuse: { rel: -5, dipKey: "chine", msg: "Offre solaire chinoise déclinée." },
      negocier: { tp: 2.8, rel: 8, dipKey: "chine", usaDelta: -3, delaiEffet: 90, msg: "Contrat solaire négocié via appel d'offres international ouvert." }
    }
  },
  {
    id: "DIP-018", num: "#018", emetteur: "Allemagne", paysId: "amb_all",
    domaine: "Économie & PME Haïtiennes", urgence: "Urgence normale", delai: 45,
    titre: "Programme d'appui aux PME et à la création d'emplois",
    message: "Le gouvernement allemand propose un programme d'appui aux petites et moyennes entreprises haïtiennes (gestion, formation et accès au crédit).",
    offre: ["Fonds PME de 1.8 Milliards HTG", "Assistance technique et création d'emplois locaux"],
    conditions: ["Transparence comptable des bénéficiaires", "Création vérifiable d'emplois locaux"],
    dev: {
      accept: { tresor: 1.8, chom: -0.8, rel: 11, delaiEffet: 35, msg: "Fonds PME allemand activé (+1.8 Mds HTG, -0.8% Chômage)." },
      refuse: { rel: -4, msg: "Programme allemand refusé." },
      negocier: { tresor: 1.6, chom: -0.7, rel: 8, delaiEffet: 75, msg: "Programme PME étendu aux artisans et coopératives agricoles." }
    }
  },
  {
    id: "DIP-020", num: "#020", emetteur: "Banque Mondiale", paysId: "fmi_bm", isOrg: true,
    domaine: "Emploi & Résilience Économique", urgence: "Urgence élevée", delai: 45,
    titre: "Projet d'appui à l'emploi et à la continuité des services publics",
    message: "Le Groupe de la Banque mondiale propose d'accompagner Haïti dans des projets favorisant l'emploi et la continuité des services publics.",
    offre: ["Don de 3.8 Milliards HTG", "Programmes d'emplois publics (-1.0% chômage)"],
    conditions: ["Procédures d'évaluation et de passation des marchés de la Banque mondiale"],
    dev: {
      accept: { tresor: 3.8, chom: -1.0, rel: 10, leg: 4, delaiEffet: 40, msg: "Don Banque mondiale débloqué (+3.8 Mds HTG, -1.0% Chômage, +4% Légitimité)." },
      refuse: { rel: -5, msg: "Financement Banque mondiale refusé." },
      negocier: { tresor: 3.4, chom: -0.8, rel: 7, delaiEffet: 90, msg: "Accord négocié avec décaissement accéléré pour les communes." }
    }
  },
  {
    id: "DIP-026", num: "#026", emetteur: "France", paysId: "amb_fra",
    domaine: "Éducation & Formation Technique Jeunes", urgence: "Urgence normale", delai: 45,
    titre: "Formation technique des jeunes (Numérique, Bâtiment & Industrie)",
    message: "Le gouvernement français propose d'augmenter les capacités de formation technique pour les jeunes Haïtiens dans les métiers du bâtiment et du numérique.",
    offre: ["Budget de 1.4 Milliards HTG (MENFP/INFP)", "Formation de 1 500 jeunes techniciens"],
    conditions: ["Programmes reconnus et critères transparents de sélection"],
    dev: {
      accept: { edu: 1.4, jeunesFormes: 1500, chom: -0.7, rel: 10, delaiEffet: 35, msg: "Partenariat INFP-France lancé (+1.4 Mds HTG Éducation, +1 500 jeunes diplômés)." },
      refuse: { rel: -4, msg: "Offre éducative française déclinée." },
      negocier: { edu: 1.4, jeunesFormes: 1500, chom: -0.7, rel: 7, delaiEffet: 70, msg: "Accord signé avec ouverture de centres de formation en région." }
    }
  },
  {
    id: "DIP-028", num: "#028", emetteur: "Canada", paysId: "amb_can",
    domaine: "Éducation & Scolarisation", urgence: "Urgence normale", delai: 45,
    titre: "Formation des enseignants et modernisation des écoles",
    message: "Le gouvernement canadien propose de soutenir la formation continue des enseignants et la modernisation d'établissements scolaires haïtiens.",
    offre: ["Don de 1.6 Milliards HTG (MENFP)", "Modernisation scolaire & accès des filles à l'école"],
    conditions: ["Continuité scolaire en période de crise", "Suivi pédagogique conjoint"],
    dev: {
      accept: { edu: 1.6, scol: 3, rel: 10, leg: 4, delaiEffet: 35, msg: "Programme scolaire Canada-Haïti validé (+1.6 Mds HTG Éducation, +3% Scolarisation)." },
      refuse: { rel: -4, msg: "Offre scolaire canadienne refusée." },
      negocier: { edu: 1.5, scol: 3, rel: 8, delaiEffet: 70, msg: "Programme négocié incluant la distribution de manuels scolaires gratuits." }
    }
  },
  {
    id: "DIP-031", num: "#031", emetteur: "UNICEF", paysId: "onu", isOrg: true,
    domaine: "Protection de l'Enfance & Déplacés", urgence: "Urgence élevée", delai: 30,
    titre: "Soutien nutritionnel et protection des familles déplacées",
    message: "L'UNICEF propose d'élargir un programme de soutien nutritionnel et de protection de l'enfance dans les communes accueillant des familles déplacées.",
    offre: ["Aide humanitaire de 1.5 Milliards HTG (MSPP/MAST)", "Prise en charge nutritionnelle de 100 000 déplacés"],
    conditions: ["Facilitation de l'accès humanitaire", "Mécanismes de protection de l'enfance"],
    dev: {
      accept: { soc: 1.5, depl: -0.10, leg: 5, ten: -4, rel: 10, delaiEffet: 20, msg: "Programme UNICEF lancé (+1.5 Mds HTG Social, -100 000 déplacés, -4 Tension)." },
      refuse: { rel: -5, ten: 4, msg: "Programme UNICEF décliné (+4 Tension sociale)." },
      negocier: { soc: 1.4, depl: -0.08, leg: 4, delaiEffet: 45, msg: "Accord signé avec coordination directe des mairies haïtiennes." }
    }
  },
  {
    id: "DIP-032", num: "#032", emetteur: "Cuba", paysId: "amb_cub",
    domaine: "Santé Publique & Brigades Médicales", urgence: "Urgence élevée", delai: 30,
    titre: "Envoi d'équipes médicales et spécialistes en santé communautaire",
    message: "Le gouvernement cubain propose l'envoi de brigades médicales et de spécialistes pour soutenir les hôpitaux et centres de santé sous pression.",
    offre: ["Déploiement de 250 médecins et spécialistes cubains", "Renforcement immédiat des hôpitaux départementaux"],
    conditions: ["Définition des modalités avec le MSPP", "Prise en charge logistique locale"],
    dev: {
      accept: { couv: 6, leg: 6, rel: 12, usaDelta: -4, delaiEffet: 20, msg: "Brigades médicales cubaines déployées (+6% Couverture santé, +6% Légitimité)." },
      refuse: { rel: -5, msg: "Offre médicale cubaine déclinée." },
      negocier: { couv: 5, leg: 5, rel: 9, delaiEffet: 45, msg: "Accord signé avec transfert de compétences aux internes de l'UEH." }
    }
  },
  {
    id: "DIP-033", num: "#033", emetteur: "OMS", paysId: "onu", isOrg: true,
    domaine: "Santé & Préparation aux Urgences", urgence: "Urgence normale", delai: 45,
    titre: "Surveillance épidémiologique et renforcement des laboratoires",
    message: "L'OMS propose une assistance technique pour renforcer les laboratoires nationaux et la prévention des épidémies (choléra, dengue).",
    offre: ["Don médical de 1.3 Milliards HTG (MSPP)", "Équipements de laboratoires & vaccins"],
    conditions: ["Désignation d'un point focal national", "Partage rapide des données sanitaires"],
    dev: {
      accept: { soc: 1.3, couv: 4, rel: 10, delaiEffet: 25, msg: "Partenariat OMS activé (+1.3 Mds HTG Social, +4% Couverture santé)." },
      refuse: { rel: -4, msg: "Assistance OMS déclinée." },
      negocier: { soc: 1.2, couv: 4, rel: 8, delaiEffet: 50, msg: "Protocole OMS validé sous supervision du Laboratoire National MSPP." }
    }
  },
  {
    id: "DIP-034", num: "#034", emetteur: "Qatar", paysId: "amb_jap",
    domaine: "Santé & Équipements Hospitaliers", urgence: "Urgence normale", delai: 45,
    titre: "Remise en état des centres de santé et équipements médicaux",
    message: "Un fonds humanitaire qatari propose de contribuer à la remise en état de centres de santé et à l'approvisionnement en équipements médicaux essentiels.",
    offre: ["Don de 2.5 Milliards HTG (MSPP)", "Équipements hospitaliers modernes"],
    conditions: ["Mécanisme indépendant de suivi des achats et de distribution"],
    dev: {
      accept: { soc: 2.5, couv: 5, leg: 5, rel: 12, delaiEffet: 35, msg: "Don humanitaire du Qatar débloqué (+2.5 Mds HTG Social, +5% Couverture santé)." },
      refuse: { rel: -4, msg: "Don du Qatar décliné." },
      negocier: { soc: 2.2, couv: 4, rel: 9, delaiEffet: 70, msg: "Accord signé avec livraison directe aux hôpitaux régionaux." }
    }
  },
  {
    id: "DIP-037", num: "#037", emetteur: "République Dominicaine", paysId: "amb_rd",
    domaine: "Commerce Frontalier & Douanes", urgence: "Urgence élevée", delai: 30,
    titre: "Mécanisme bilatéral de fluidification du commerce frontalier",
    message: "Le gouvernement dominicain propose la création d'un mécanisme bilatéral pour faciliter le commerce légal aux postes frontaliers et réduire les délais de contrôle.",
    offre: ["Hausse des recettes douanières (+2.0 Mds HTG)", "Apaisement des tensions à la frontière (-6 Tension)"],
    conditions: ["Coordination renforcée des services douaniers et sanitaires"],
    dev: {
      accept: { tresor: 2.0, rel: 14, dipKey: "rd", ten: -6, delaiEffet: 20, msg: "Accord frontalier avec Santo Domingo signé (+2.0 Mds HTG, +14% RD, -6 Tension)." },
      refuse: { rel: -8, dipKey: "rd", ten: 5, msg: "Dialogue frontalier rejeté (-8% RD, +5 Tension)." },
      negocier: { tresor: 1.8, rel: 10, dipKey: "rd", ten: -4, delaiEffet: 50, msg: "Accord commercial signé avec contrôle douanier renforcé à Ouanaminthe et Malpasse." }
    }
  },
  {
    id: "DIP-048", num: "#048", emetteur: "Union Européenne", paysId: "amb_fra",
    domaine: "Élections & Ordre Constitutionnel", urgence: "Urgence élevée", delai: 45,
    titre: "Assistance technique et logistique à la préparation des élections",
    message: "L'Union européenne propose une assistance à la préparation d'un processus électoral crédible, incluant un appui logistique au CEP et l'observation électorale.",
    offre: ["Financement CEP de 2.2 Milliards HTG (Justice/CEP)", "+8% Légitimité & Soutien international"],
    conditions: ["Garanties d'inclusion, de transparence et d'indépendance du CEP"],
    dev: {
      accept: { jusCaisse: 2.2, leg: 8, rel: 12, delaiEffet: 30, msg: "Appui électoral UE activé (+2.2 Mds HTG caisse Justice/CEP, +8% Légitimité)." },
      refuse: { rel: -6, msg: "Mission électorale UE déclinée (-6% UE)." },
      negocier: { jusCaisse: 2.0, leg: 7, rel: 9, delaiEffet: 60, msg: "Accord signé avec supervision électorale menée par les institutions haïtiennes." }
    }
  },
  {
    id: "DIP-050", num: "#050", emetteur: "OEA", paysId: "oea", isOrg: true,
    domaine: "Dialogue Politique & Transition", urgence: "Urgence normale", delai: 45,
    titre: "Mission d'accompagnement du dialogue politique national",
    message: "L'Organisation des États américains propose une mission d'assistance technique pour accompagner le dialogue politique et les préparatifs électoraux.",
    offre: ["Médiation régionale (-6 Tension politique)", "+6% Soutien international"],
    conditions: ["Mandat défini conjointement avec les autorités haïtiennes"],
    dev: {
      accept: { ten: -6, rel: 12, leg: 5, delaiEffet: 25, msg: "Mission OEA déployée (-6 Tension politique, +5% Légitimité)." },
      refuse: { rel: -5, msg: "Mission OEA refusée (-5% OEA)." },
      negocier: { ten: -5, rel: 9, leg: 5, delaiEffet: 45, msg: "Mandat OEA encadré dans le respect strict de la souveraineté nationale." }
    }
  },
  {
    id: "DIP-051", num: "#051", emetteur: "Corée du Sud", paysId: "amb_eau",
    domaine: "Numérisation & Administration Publique", urgence: "Urgence normale", delai: 45,
    titre: "Numérisation de l'état civil (ONI) et des paiements publics",
    message: "Le gouvernement sud-coréen propose de soutenir la numérisation des démarches d'état civil et des paiements publics avec formation locale et cybersécurité.",
    offre: ["Don technologique de 1.7 Milliards HTG", "Modernisation ONI & Lutte contre la fraude"],
    conditions: ["Formation locale et maîtrise nationale des données"],
    dev: {
      accept: { tresor: 1.7, jus: 5, rel: 12, delaiEffet: 35, msg: "Projet numérique Corée du Sud lancé (+1.7 Mds HTG, +5% État de droit)." },
      refuse: { rel: -4, msg: "Offre numérique sud-coréenne déclinée." },
      negocier: { tresor: 1.5, jus: 5, rel: 9, delaiEffet: 70, msg: "Accord signé avec transfert complet des codes sources à l'État haïtien." }
    }
  },
  {
    id: "DIP-057", num: "#057", emetteur: "Taïwan", paysId: "amb_tai",
    domaine: "Agriculture & Riziculture", urgence: "Urgence normale", delai: 45,
    titre: "Partenariat technique pour la production rizicole et l'irrigation",
    message: "Les autorités taïwanaises proposent un partenariat technique pour renforcer la production rizicole et moderniser les systèmes d'irrigation dans l'Artibonite.",
    offre: ["Financement de 2.1 Milliards HTG (MARNDR)", "+6% Autosuffisance alimentaire"],
    conditions: ["Formation des agriculteurs et suivi des rendements"],
    dev: {
      accept: { agrCaisse: 2.1, agr: 6, rel: 10, dipKey: "taiwan", leg: 4, delaiEffet: 35, msg: "Partenariat rizicole Taïwan signé (+2.1 Mds HTG Agriculture, +6% Autosuffisance)." },
      refuse: { rel: -6, dipKey: "taiwan", msg: "Partenariat taïwanais décliné (-6% Taïwan)." },
      negocier: { agrCaisse: 1.9, agr: 5, rel: 8, dipKey: "taiwan", delaiEffet: 65, msg: "Accord étendu aux plaines agricoles du Nord-Est et du Sud." }
    }
  },
  {
    id: "DIP-061", num: "#061", emetteur: "Panama", paysId: "amb_jam",
    domaine: "Ports, Douanes & Logistique", urgence: "Urgence normale", delai: 45,
    titre: "Assistance technique pour la gestion portuaire et douanière",
    message: "Le gouvernement panaméen propose une assistance technique pour améliorer la gestion portuaire (APN), la sécurité des cargaisons et la fluidité douanière.",
    offre: ["Modernisation portuaire (+1.8 Mds HTG Trésor)", "+4% Contrôle douanier"],
    conditions: ["Programme d'échanges entre les autorités portuaires"],
    dev: {
      accept: { tresor: 1.8, ctrl: 4, rel: 12, delaiEffet: 30, msg: "Coopération portuaire Panama-Haïti signée (+1.8 Mds HTG, +4% Contrôle)." },
      refuse: { rel: -4, msg: "Offre portuaire panaméenne refusée." },
      negocier: { tresor: 1.6, ctrl: 3, rel: 8, delaiEffet: 60, msg: "Accord signé avec formation des inspecteurs de l'AGD et de l'APN." }
    }
  },
  {
    id: "DIP-069", num: "#069", emetteur: "Chine", paysId: "amb_chn",
    domaine: "Coopération Économique Bilatérale", urgence: "Urgence élevée", delai: 45,
    titre: "Consultations bilatérales sur une coopération économique de long terme",
    message: "Le gouvernement chinois propose d'ouvrir des consultations bilatérales sur un programme majeur d'investissements et d'infrastructures en Haïti.",
    offre: ["Enveloppe d'investissement de 5.5 Milliards HTG", "Accès aux financements BRICS+"],
    conditions: ["Réexamen du cadre diplomatique bilatéral (Friction avec Washington & Taipei)"],
    dev: {
      accept: { tresor: 5.5, rel: 25, dipKey: "chine", usaDelta: -18, twDelta: -25, delaiEffet: 45, msg: "Accord majeur avec Pékin (+5.5 Mds HTG | -18% USA, -25% Taïwan)." },
      refuse: { rel: -8, dipKey: "chine", usaDelta: 5, msg: "Consultations avec Pékin déclinées (+5% Relations USA)." },
      negocier: { tresor: 3.0, rel: 12, dipKey: "chine", usaDelta: -6, delaiEffet: 90, msg: "Accord commercial strictement technique conclu sans rupture diplomatique." }
    }
  },
  {
    id: "DIP-071", num: "#071", emetteur: "FMI", paysId: "fmi_bm", isOrg: true,
    domaine: "Macroéconomie & Finances Publiques", urgence: "Urgence élevée", delai: 30,
    titre: "Programme d'appui macroéconomique et stabilisation de la Gourde",
    message: "Le Fonds monétaire international propose un programme de stabilité macroéconomique, de mobilisation des recettes et de soutien à la balance des paiements.",
    offre: ["Appui budgétaire de 4.2 Milliards HTG", "Stabilisation du taux de change BRH (-5 HTG)"],
    conditions: ["Accord sur les objectifs budgétaires et maîtrise des dépenses"],
    dev: {
      accept: { tresor: 4.2, fxDelta: -5, rel: 12, ten: 4, delaiEffet: 30, msg: "Accord FMI signé (+4.2 Mds HTG, Dollar -5 HTG | +4 Tension sociale)." },
      refuse: { rel: -6, leg: 3, msg: "Programme FMI rejeté (+3% Souveraineté populaire)." },
      negocier: { tresor: 3.6, fxDelta: -4, rel: 8, ten: 1, delaiEffet: 75, msg: "Accord FMI assoupli : protection des subventions sociales maintenue." }
    }
  },
  {
    id: "DIP-075", num: "#075", emetteur: "Nations Unies", paysId: "onu", isOrg: true,
    domaine: "Désarmement, Démantèlement & Réinsertion (DDR)", urgence: "Urgence élevée", delai: 45,
    titre: "Fonds fiduciaire pour le désarmement et la réinsertion communautaire",
    message: "Les Nations Unies proposent la création d'un fonds fiduciaire multi-partenaires destiné au financement durable des programmes de désarmement et de réinsertion.",
    offre: ["Fonds DDR de 3.0 Milliards HTG", "+6% Contrôle territorial & -8 Tension"],
    conditions: ["Gouvernance conjointe avec l'État haïtien", "Garanties de transparence"],
    dev: {
      accept: { tresor: 3.0, ctrl: 6, ten: -8, leg: 5, rel: 12, delaiEffet: 40, msg: "Fonds DDR de l'ONU lancé (+3.0 Mds HTG, +6% Contrôle, -8 Tension)." },
      refuse: { rel: -5, msg: "Fonds fiduciaire DDR décliné." },
      negocier: { tresor: 2.7, ctrl: 5, ten: -7, leg: 5, delaiEffet: 75, msg: "Fonds DDR placé sous la présidence directe de l'exécutif haïtien." }
    }
  }
];
