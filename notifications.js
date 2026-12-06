const CATALOGUE_DEPECHES_DIP = [
  {
    id: "dip_usa_mmas",
    num: "DÉPÊCHE #01",
    emetteur: "Département d'État (États-Unis)",
    domaine: "Sécurité & MMAS",
    urgence: "Haute",
    titre: "Renforcement logistique de la Mission Multinationale (MMAS)",
    message: "Washington propose de déployer des blindés MRAP et d'augmenter le contingent de la MMAS à Port-au-Prince en échange d'un audit strict de l'utilisation des fonds sécuritaires.",
    offre: ["+350 effectifs MMAS", "+2.5 Mds HTG Caisse Défense", "+6% Soutien Int."],
    conditions: ["Audit financier trimestriel", "-3% Légitimité (perception d'ingérence)"],
    appliquer: (mult) => {
      G.dip.mmas = (G.dip.mmas || 1000) + Math.round(350 * mult);
      G.caisses.defense += Math.round(2.5 * mult * 10) / 10;
      G.soutien_int = Math.min(100, G.soutien_int + 6);
      G.legitimite = Math.max(0, G.legitimite - 3);
      const usa = (G.ambassades_liste || []).find(a => a.id === 'usa');
      if (usa) usa.relation = Math.min(100, usa.relation + 8);
    }
  },
  {
    id: "dip_ue_agri",
    num: "DÉPÊCHE #02",
    emetteur: "Délégation de l'Union Européenne",
    domaine: "Agriculture & Alimentation",
    urgence: "Moyenne",
    titre: "Plan d'urgence contre l'insécurité alimentaire dans l'Artibonite",
    message: "Bruxelles débloque une enveloppe non remboursable pour subventionner les coopératives rizicoles et les cantines scolaires.",
    offre: ["+3.2 Mds HTG Caisse Agriculture", "-0.4M Population en faim", "+4% Relation France/UE"],
    conditions: ["Baisse des droits de douane sur les intrants agricoles (-0.5 Mds Douanes)"],
    appliquer: (mult) => {
      G.caisses.agriculture += Math.round(3.2 * mult * 10) / 10;
      if (G.agr) G.agr.faim = Math.max(0, Math.round((G.agr.faim - 0.4 * mult) * 10) / 10);
      G.recettes_douanes = Math.max(0, (G.recettes_douanes || 3.1) - 0.5);
      const fra = (G.ambassades_liste || []).find(a => a.id === 'fra');
      if (fra) fra.relation = Math.min(100, fra.relation + 5);
    }
  },
  {
    id: "dip_can_pnh",
    num: "DÉPÊCHE #03",
    emetteur: "Affaires Mondiales Canada (Ottawa)",
    domaine: "Police Nationale & Justice",
    urgence: "Haute",
    titre: "Programme d'équipement tactique et de radiocommunication PNH",
    message: "Le Canada offre des véhicules de patrouille, des gilets pare-balles et un appui technique à la lutte contre la corruption.",
    offre: ["+1.8 Mds HTG Caisse Défense", "+10% État Parc Blindés/Véhicules", "-5% Corruption"],
    conditions: ["Publication des rapports de l'ULCC"],
    appliquer: (mult) => {
      G.caisses.defense += Math.round(1.8 * mult * 10) / 10;
      if (G.gestion_min?.defense) G.gestion_min.defense.spe_etat = Math.min(100, G.gestion_min.defense.spe_etat + 10);
      if (G.jus) G.jus.corruption_idx = Math.max(0, G.jus.corruption_idx - 5);
      const can = (G.ambassades_liste || []).find(a => a.id === 'can');
      if (can) can.relation = Math.min(100, can.relation + 8);
    }
  },
  {
    id: "dip_rd_frontiere",
    num: "DÉPÊCHE #04",
    emetteur: "Chancellerie Dominicaine (Santo Domingo)",
    domaine: "Commerce & Frontière",
    urgence: "Critique",
    titre: "Accord de réouverture des marchés binationaux et du transit douanier",
    message: "Santo Domingo propose de fluidifier le passage des marchandises à Ouanaminthe et Malpasse contre un contrôle conjoint des flux migratoires.",
    offre: ["+2.2 Mds HTG Recettes Douanes", "+12% Relation Rép. Dominicaine", "-4 Tension Nationale"],
    conditions: ["Déploiement de PoliFront à la frontière (-0.6 Mds Défense)"],
    appliquer: (mult) => {
      G.recettes_douanes = (G.recettes_douanes || 3.1) + Math.round(2.2 * mult * 10) / 10;
      G.caisses.defense = Math.max(0, G.caisses.defense - 0.6);
      G.tension = Math.max(0, G.tension - 4);
      const rd = (G.ambassades_liste || []).find(a => a.id === 'rd');
      if (rd) rd.relation = Math.min(100, rd.relation + 12);
    }
  },
  {
    id: "dip_twn_energie",
    num: "DÉPÊCHE #05",
    emetteur: "Ambassade de la République de Chine (Taïwan)",
    domaine: "Infrastructures & Énergie",
    urgence: "Moyenne",
    titre: "Don direct pour la réhabilitation du réseau électrique et des hôpitaux",
    message: "Taipei réaffirme sa solidarité avec la transition haïtienne et propose un financement direct pour les chantiers du MTPTC et la santé.",
    offre: ["+3.0 Mds HTG Caisse Travaux", "+1.5 Mds HTG Caisse Social", "+8% Relation Taïwan"],
    conditions: ["Maintien de la reconnaissance diplomatique de Taipei"],
    appliquer: (mult) => {
      G.caisses.travaux += Math.round(3.0 * mult * 10) / 10;
      G.caisses.social += Math.round(1.5 * mult * 10) / 10;
      G.dip.dons_cumules = (G.dip.dons_cumules || 0) + Math.round(4.5 * mult * 10) / 10;
      const tai = (G.ambassades_liste || []).find(a => a.id === 'tai');
      if (tai) tai.relation = Math.min(100, tai.relation + 8);
    }
  }
];

function genererNotificationDiplomatique(sautJours = 7) {
  if (!G.notifs_dip_actives) G.notifs_dip_actives = [];
  if (!G.notifs_dip_traitees) G.notifs_dip_traitees = [];

  // 1. Décompter le temps restant des dépêches actives
  G.notifs_dip_actives.forEach(n => {
    n.joursRestants -= sautJours;
    if (n.joursRestants <= 0) {
      n.expiree = true;
      G.soutien_int = Math.max(0, G.soutien_int - 3);
      if (typeof msg === 'function') {
        msg(`⌛ <b>Dépêche expirée (${n.emetteur}) :</b> Faute de réponse à temps, la proposition « ${n.titre} » a été retirée (-3% Soutien Int.).`, true);
      }
    }
  });
  G.notifs_dip_actives = G.notifs_dip_actives.filter(n => !n.expiree);

  // 2. Calibrer la durée et la limite selon la difficulté
  const diff = G.difficulte || 'facile';
  const delaiExpiration = diff === 'facile' ? 60 : (diff === 'normal' ? 35 : 18);
  const maxActives = diff === 'facile' ? 2 : 3;

  if (G.notifs_dip_actives.length >= maxActives) return;

  // 3. Choisir une nouvelle dépêche non encore active
  const dispos = CATALOGUE_DEPECHES_DIP.filter(d => !G.notifs_dip_actives.some(a => a.id === d.id));
  if (dispos.length === 0) return;

  const modele = dispos[Math.floor(Math.random() * dispos.length)];
  const nouvelle = {
    id: modele.id,
    num: modele.num,
    emetteur: modele.emetteur,
    domaine: modele.domaine,
    urgence: modele.urgence,
    titre: modele.titre,
    message: modele.message,
    offre: modele.offre,
    conditions: modele.conditions,
    joursRestants: delaiExpiration
  };

  G.notifs_dip_actives.push(nouvelle);
  if (typeof msg === 'function') {
    msg(`📩 <b>Nouvelle dépêche diplomatique (${nouvelle.emetteur}) :</b> ${nouvelle.titre} (Expire dans ${delaiExpiration}j — Voir <i>Diplomatie</i>).`);
  }
}

function repondreNotifDip(id, choix) {
  const idx = (G.notifs_dip_actives || []).findIndex(n => n.id === id);
  if (idx === -1) return;
  const notif = G.notifs_dip_actives[idx];
  const modele = CATALOGUE_DEPECHES_DIP.find(d => d.id === id);
  const diff = G.difficulte || 'facile';
  const multAide = diff === 'facile' ? 1.0 : (diff === 'normal' ? 0.75 : 0.5);

  if (choix === 'accept') {
    if (modele && modele.appliquer) modele.appliquer(multAide);
    G.notifs_dip_actives.splice(idx, 1);
    if (typeof msg === 'function') msg(`✅ <b>Accord signé avec ${notif.emetteur} :</b> ${notif.titre} (Aides calibrées mode ${diff.toUpperCase()}).`);
  } else if (choix === 'refuse') {
    G.soutien_int = Math.max(0, G.soutien_int - 4);
    G.legitimite = Math.min(100, G.legitimite + 2);
    G.notifs_dip_actives.splice(idx, 1);
    if (typeof msg === 'function') msg(`❌ <b>Proposition rejetée (${notif.emetteur}) :</b> Souveraineté affirmée (+2% Légitimité, -4% Soutien Int.).`, true);
  } else if (choix === 'negocier') {
    if (G.caisses.diplomatie < 0.8) {
      if (typeof msg === 'function') msg(`❌ Caisse Diplomatie insuffisante (0.8 Mds HTG requis pour ouvrir des négociations).`, true);
      return;
    }
    G.caisses.diplomatie -= 0.8;
    if (modele && modele.appliquer) modele.appliquer(multAide * 1.25);
    G.soutien_int = Math.min(100, G.soutien_int + 3);
    G.notifs_dip_actives.splice(idx, 1);
    if (typeof msg === 'function') msg(`🤝 <b>Négociations réussies avec ${notif.emetteur} :</b> Conditions améliorées (+25% sur l'aide, +3% Soutien Int.).`);
  }

  if (typeof actualiser === 'function') actualiser();
}
