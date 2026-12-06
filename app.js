let pageActuelle = 'accueil';
let sousOngletDef = 'fadh';
let sousOngletFin = 'brh';
let sousOngletTp = 'bat';
let sousOngletAgr = 'terres';
let sousOngletEdu = 'carte';
let sousOngletSoc = 'sante';
let sousOngletDip = 'allies';
let sousOngletJus = 'cspj';
let deptSelectionne = 'ou';
let indexCrise = 0;
let dernierTrimestreTraite = 0;

function msg(texte, erreur = false) {
  const el = document.getElementById('zone-msg');
  if (!el) return;
  el.style.display = 'block';
  el.style.borderLeftColor = erreur ? '#ef4444' : '#10b981';
  el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><span>${texte}</span><button style="padding:2px 7px;margin-left:10px;" onclick="this.parentElement.parentElement.style.display='none'">✖</button></div>`;
  if (!erreur && G.historique) {
    const propre = texte.replace(/<[^>]*>?/gm, '');
    G.historique.unshift(`<strong>J${G.jour_total} :</strong> ${propre}`);
    if (G.historique.length > 35) G.historique.pop();
  }
}

function enregistrerFlux(type, libelle, montant) {
  if (!G.flux_temps_reel) G.flux_temps_reel = { depenses_cumul: 0, recettes_cumul: 0, journal: [] };
  if (type === 'entree') G.flux_temps_reel.recettes_cumul = Math.round((G.flux_temps_reel.recettes_cumul + montant) * 10) / 10;
  else G.flux_temps_reel.depenses_cumul = Math.round((G.flux_temps_reel.depenses_cumul + montant) * 10) / 10;
  G.flux_temps_reel.journal.unshift(`J${G.jour_total} : ${type === 'entree' ? '🟢 +' : '🔴 -'}${montant.toFixed(1)} Milliards HTG — ${libelle}`);
  if (G.flux_temps_reel.journal.length > 25) G.flux_temps_reel.journal.pop();
}

function enregistrerTxBrh(libelle) {
  if (G.politique_monetaire && G.politique_monetaire.transactions_int) {
    G.politique_monetaire.transactions_int.unshift(`J${G.jour_total} — ${libelle}`);
    if (G.politique_monetaire.transactions_int.length > 25) G.politique_monetaire.transactions_int.pop();
  }
}

function ouvrirPage(page) {
  pageActuelle = page;
  document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('actif'));
  const tab = document.getElementById('tab-' + page);
  if (tab) tab.classList.add('actif');
  const zMsg = document.getElementById('zone-msg');
  if (zMsg) zMsg.style.display = 'none';
  actualiser();
}

const VOISINS_DEPTS = {
  ou: ['ar', 'ce', 'se', 'ni'], ar: ['ou', 'ce', 'n', 'no'], n: ['ar', 'ce', 'ne', 'no'],
  ne: ['n', 'ce'], no: ['ar', 'n'], ce: ['ou', 'ar', 'n', 'ne'],
  se: ['ou', 'ni'], ni: ['ou', 'se', 'su', 'ga'], ga: ['ni', 'su'], su: ['ni', 'ga']
};

function propagerTensionDept(code, delta) {
  const d = DEPTS_INFO[code];
  if (!d) return;
  d.tension = Math.max(0, Math.min(100, (d.tension || 60) + delta));
  (VOISINS_DEPTS[code] || []).forEach(v => {
    if (DEPTS_INFO[v]) {
      DEPTS_INFO[v].tension = Math.max(0, Math.min(100, (DEPTS_INFO[v].tension || 60) + Math.round(delta * 0.35)));
    }
  });
  const depts = Object.keys(DEPTS_INFO);
  G.tension = Math.round(depts.reduce((acc, k) => acc + (DEPTS_INFO[k].tension || 60), 0) / depts.length);
}
function avancerTemps(jours) {
  G.jour_total += jours;
  G.jours_restants = Math.max(0, G.jours_restants - jours);
  if (G.chantier_jours > 0) G.chantier_jours = Math.max(0, G.chantier_jours - jours);
  if (G.chantier_jours === 0) G.chantier_actif = "Aucun chantier";
  if (G.formation_jours > 0) G.formation_jours = Math.max(0, G.formation_jours - jours);
  if (G.formation_jours === 0) G.formation_active = "Aucune";

  const d = new Date(2026, 9, 1 + G.jour_total - 1);
  G.date_texte = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  // Démographie vivante (naissances, décès naturels & impact santé/insécurité)
  const tauxNatalite = 0.016 + ((G.soc?.couverture || 28) / 8000);
  const tauxMortalite = 0.007 + ((100 - (G.soc?.couverture || 28)) / 9000) + ((100 - G.controle) / 10000);
  const croissanceNette = tauxNatalite - tauxMortalite;
  Object.values(DEPTS_INFO).forEach(dep => {
    dep.popNum = Math.max(0, Math.round((dep.popNum * (1 + croissanceNette * (jours / 365))) * 10000) / 10000);
    dep.pop = dep.popNum < 0.2 ? (dep.popNum === 0 ? "0 hab. (Inhabitée)" : Math.round(dep.popNum * 1000000).toLocaleString('fr-FR') + " hab.") : dep.popNum.toFixed(2) + " Millions";
  });
  const totPopM = Object.values(DEPTS_INFO).reduce((a, d) => a + d.popNum, 0);
  G.pop.enfants = Math.round(totPopM * 0.31 * 100) / 100;
  G.pop.jeunes = Math.round(totPopM * 0.20 * 100) / 100;
  G.pop.adultes = Math.round(totPopM * 0.44 * 100) / 100;
  G.pop.vieux = Math.round(totPopM * 0.05 * 100) / 100;

  if (G.entreprises_etat) {
    G.entreprises_etat.forEach(ent => {
      const facteur = (G.controle >= 50 ? 0.06 : -0.04) + (G.banques.fx <= 130 ? 0.05 : -0.02);
      ent.croissance = Math.round((ent.croissance + facteur * (jours / 30)) * 10) / 10;
      ent.entreesTrim = Math.max(0.2, Math.round(((ent.entreesTrim || ent.capital * 0.3) * (1 + (ent.croissance / 100) * (jours / 90))) * 100) / 100);
      ent.chargesTrim = Math.round((ent.chargesTrim || ent.capital * 0.25) * 100) / 100;
      ent.benefTrim = Math.round((ent.entreesTrim - ent.chargesTrim) * 100) / 100;
    });
  }
  if (G.contrats_eco) {
    G.contrats_eco.forEach(ct => {
      if (ct.actif && ct.joursRestants > 0) {
        ct.joursRestants = Math.max(0, ct.joursRestants - jours);
        if (ct.joursRestants === 0) { ct.actif = false; msg(`⏳ Contrat arrivé à échéance : <strong>${ct.nom}</strong>.`); }
      }
    });
  }
  if (G.mines_haiti) {
    G.mines_haiti.forEach(m => {
      if (m.enCoursJours > 0) {
        m.enCoursJours = Math.max(0, m.enCoursJours - jours);
        if (m.enCoursJours === 0 && m.qteEnCours > 0) {
          m.stockExtrait += m.qteEnCours;
          const valMUsd = Math.round(((m.qteEnCours * m.prixUsdUnite) / 1000000) * 10) / 10;
          enregistrerTxBrh(`Réserve Brut BRH : +${m.qteEnCours.toLocaleString()} ${m.unite} (${m.nom}) — Valeur : ${valMUsd} Millions USD`);
          msg(`🏛 <b>RÉSERVE BRUT BRH :</b> +<b>${m.qteEnCours.toLocaleString()} ${m.unite}</b> de ${m.nom} stockés au coffre BRH (Valeur : <b>${valMUsd} Millions USD</b>) !`);
          m.qteEnCours = 0;
        }
      }
    });
  }
  avancerFilesEtEvenements(jours);
}
function avancerFilesEtEvenements(jours) {
  if (G.files_attente_def) {
    for (let i = G.files_attente_def.recrutements.length - 1; i >= 0; i--) {
      const r = G.files_attente_def.recrutements[i];
      r.jours -= jours;
      if (r.jours <= 0) { r.appliquer(); msg(`🎓 <b>PROMOTION DIPLÔMÉE :</b> ${r.libelle} ont terminé leur formation !`); G.files_attente_def.recrutements.splice(i, 1); }
    }
    for (let i = G.files_attente_def.livraisons.length - 1; i >= 0; i--) {
      const l = G.files_attente_def.livraisons[i];
      l.jours -= jours;
      if (l.jours <= 0) { l.appliquer(); msg(`🚢 <b>LIVRAISON ARSENAL REÇUE :</b> ${l.libelle} livrés et opérationnels !`); G.files_attente_def.livraisons.splice(i, 1); }
    }
    for (let i = G.files_attente_def.deploiements.length - 1; i >= 0; i--) {
      const dep = G.files_attente_def.deploiements[i];
      dep.jours -= jours;
      if (dep.jours <= 0) {
        if (dep.corps === 'fadh') G.fadh.dep[dep.k] += dep.qte; else G.pnh.dep[dep.k] += dep.qte;
        DEPTS_INFO[dep.code].ctrl = Math.min(100, DEPTS_INFO[dep.code].ctrl + Math.max(1, Math.round(dep.qte / 120)));
        G.controle = Math.round(Object.values(DEPTS_INFO).reduce((a, d) => a + d.ctrl, 0) / 15);
        msg(`📍 <b>UNITÉS ARRIVÉES SUR ZONE :</b> +<b>${dep.qte}</b> agents ${dep.corps.toUpperCase()} déployés dans <b>${DEPTS_INFO[dep.code].nom}</b> !`);
        G.files_attente_def.deploiements.splice(i, 1);
      }
    }
  }
  (G.formations_en_cours || []).forEach(f => {
    f.jRestants -= jours;
    if (f.jRestants <= 0 && !f.fini) {
      f.fini = true;
      if (f.appliquer) f.appliquer();
      msg(`🎓 <b>FORMATION ACHEVÉE :</b> +${f.qte} ${f.cible} opérationnels !`);
    }
  });
  G.formations_en_cours = (G.formations_en_cours || []).filter(f => !f.fini);

  (G.chantiers || []).forEach(c => {
    if (c.etat === 'en_cours') {
      c.jRestants -= jours;
      c.pct = Math.min(100, c.pct + Math.round((jours / (c.duree || 60)) * 100));
      if (c.jRestants <= 0) {
        c.jRestants = 0; c.etat = 'fini'; c.pct = c.mode === 'demolir' ? 0 : 100;
        if (G.tp && c.ouvriers) { G.tp.ouvriers_dispo += c.ouvriers; G.tp.ouvriers_chantier = Math.max(0, G.tp.ouvriers_chantier - c.ouvriers); c.ouvriers = 0; }
        if (c.appliquer) c.appliquer();
        msg(`🏗 <b>CHANTIER ACHEVÉ :</b> ${c.nom} (${c.mode === 'demolir' ? 'Démolition terminée' : 'Livré à 100%'}) !`);
      }
    }
  });

  if (G.gestion_min) {
    const usure = Math.max(1, Math.round(jours / 12));
    Object.values(G.gestion_min).forEach(gm => {
      gm.log_etat = Math.max(10, gm.log_etat - usure);
      gm.spe_etat = Math.max(10, gm.spe_etat - usure);
    });
  }
  if (G.pnh.prisons_liste && jours >= 7) {
    const condamnations = Math.round((jours / 7) * (8 + Math.round(G.controle / 12)));
    const liberations = Math.round((jours / 7) * (5 + Math.round(G.jus.etat_droit / 10)));
    G.pnh.prisons_liste[0].detenus = Math.max(0, G.pnh.prisons_liste[0].detenus + condamnations - liberations);
    G.pnh.detenus = G.pnh.prisons_liste.reduce((a, p) => a + p.detenus, 0);
  }
  if (G.circulation) {
    const etatEngins = G.gestion_min?.travaux?.spe_etat || 55;
    G.circulation.indice = Math.min(100, Math.max(15, Math.round((G.controle * 0.55) + (etatEngins * 0.25) + (G.nb_chantiers_tp * 1.5))));
  }
  if (G.files_ministeres) {
    Object.keys(G.files_ministeres).forEach(min => {
      const liste = G.files_ministeres[min];
      for (let i = liste.length - 1; i >= 0; i--) {
        liste[i].jours -= jours;
        if (liste[i].jours <= 0) { liste[i].appliquer(); msg(`✅ <b>ACHÈVEMENT (${min.toUpperCase()}) :</b> ${liste[i].libelle} terminé et opérationnel !`); liste.splice(i, 1); }
      }
    });
  }
  if (typeof genererNotificationDiplomatique === 'function') genererNotificationDiplomatique(jours);
  gererCrisesPersistantes(jours);

  const trimActuel = Math.floor((G.jour_total - 1) / 90);
  actualiser();
  msg(`⏩ <strong>+${jours} jour(s) écoulé(s)</strong> — Nouvelle date : <b>${G.date_texte}</b> (Jour ${G.jour_total}/1826).`);
  if (typeof sauvegarderPartie === 'function') sauvegarderPartie(true);
  verifierFinDePartie();
  if (trimActuel > dernierTrimestreTraite) {
    dernierTrimestreTraite = trimActuel;
    ouvrirBilanTrimestrielBureau(trimActuel);
  }
}
const CATALOGUE_CRISES_NAT = [
  { id: "cr_vie", type: "mecontent", min: "Social & Finances", titre: "🔥 MANIFESTATION CONTRE LA VIE CHÈRE & CARBURANTS", desc: "Les syndicats bloquent Port-au-Prince et Les Cayes contre l'inflation.", opt1: { t: "1. Subventionner les produits de base (-1.5 Mds Trésor ➡ -8 Tension, +4% Légitimité)", fn: () => { G.tresorerie = Math.max(0, G.tresorerie - 1.5); G.tension = Math.max(0, G.tension - 8); G.legitimite = Math.min(100, G.legitimite + 4); } }, opt2: { t: "2. Déployer la PNH pour dégager les axes (-0.5 Mds Défense ➡ +5 Tension, -4% Légitimité)", fn: () => { G.caisses.defense = Math.max(0, G.caisses.defense - 0.5); G.tension = Math.min(100, G.tension + 5); G.legitimite = Math.max(0, G.legitimite - 4); } }, exp: () => { G.tension = Math.min(100, G.tension + 10); G.legitimite = Math.max(0, G.legitimite - 6); } },
  { id: "cr_douane", type: "mecontent", min: "Défense & Douanes", titre: "⚠️ ATTAQUE D'UN CONVOI DOUANIER SUR LA RN1", desc: "Des hommes armés interceptent les camions entre le Nord et Port-au-Prince.", opt1: { t: "1. Envoyer unités d'élite FAd'H/PNH (-10 Munitions, -0.6 Mds Défense ➡ +3% Contrôle)", fn: () => { G.fadh.munitions = Math.max(0, G.fadh.munitions - 10); G.caisses.defense = Math.max(0, G.caisses.defense - 0.6); G.controle = Math.min(100, G.controle + 3); } }, opt2: { t: "2. Suspendre le transit RN1 (-1.5 Mds Trésor/Douanes, -2% Contrôle)", fn: () => { G.tresorerie = Math.max(0, G.tresorerie - 1.5); G.controle = Math.max(0, G.controle - 2); } }, exp: () => { G.controle = Math.max(0, G.controle - 4); G.tresorerie = Math.max(0, G.tresorerie - 2.0); } },
  { id: "cr_joie", type: "content", min: "Social & Palais National", titre: "🎉 MANIFESTATION DE SOUTIEN POPULAIRE AU CHAMP-DE-MARS", desc: "Des milliers de citoyens défilent pacifiquement pour saluer le retour de la sécurité.", opt1: { t: "1. Discours d'unité au Palais National (+6% Légitimité, -5 Tension)", fn: () => { G.legitimite = Math.min(100, G.legitimite + 6); G.tension = Math.max(0, G.tension - 5); } }, opt2: { t: "2. Distribuer kits scolaires et vivres (-0.8 Mds Social ➡ +8% Légitimité)", fn: () => { G.caisses.social = Math.max(0, G.caisses.social - 0.8); G.legitimite = Math.min(100, G.legitimite + 8); } }, exp: () => { G.legitimite = Math.min(100, G.legitimite + 1); } }
];

function gererCrisesPersistantes(jours) {
  if (!G.crises_actives) G.crises_actives = [];
  for (let i = G.crises_actives.length - 1; i >= 0; i--) {
    G.crises_actives[i].joursRestants -= jours;
    if (G.crises_actives[i].joursRestants <= 0) {
      const mod = CATALOGUE_CRISES_NAT.find(x => x.id === G.crises_actives[i].id);
      if (mod && mod.exp) mod.exp();
      msg(`⌛ <b>Crise non résolue à temps :</b> « ${G.crises_actives[i].titre} » a dégénéré !`, true);
      G.crises_actives.splice(i, 1);
    }
  }
  const diff = G.difficulte || 'facile';
  const freq = diff === 'difficile' ? 14 : (diff === 'normal' ? 24 : 38);
  const delai = diff === 'difficile' ? 14 : (diff === 'normal' ? 25 : 45);
  if (G.crises_actives.length < 2 && (G.jour_total % freq < jours || G.crises_actives.length === 0)) {
    const heureux = (G.legitimite >= 55 && G.tension <= 45);
    const dispos = CATALOGUE_CRISES_NAT.filter(c => !G.crises_actives.some(a => a.id === c.id) && (heureux ? true : c.type === 'mecontent'));
    if (dispos.length > 0) {
      const m = dispos[Math.floor(Math.random() * dispos.length)];
      G.crises_actives.push({ id: m.id, type: m.type, min: m.min, titre: m.titre, desc: m.desc, opt1Txt: m.opt1.t, opt2Txt: m.opt2.t, joursRestants: delai });
    }
  }
}

function resoudreCrise(idCrise, optNum) {
  const idx = (G.crises_actives || []).findIndex(c => c.id === idCrise);
  if (idx === -1) return;
  const mod = CATALOGUE_CRISES_NAT.find(x => x.id === idCrise);
  if (mod) { if (optNum === 1) mod.opt1.fn(); else mod.opt2.fn(); msg(`📌 <b>Crise traitée (${mod.min}) :</b> ${mod.titre}`); }
  G.crises_actives.splice(idx, 1);
  actualiser();
}
function ouvrirBilanTrimestrielBureau(numTrim) {
  const budAnnuel = Math.round(Object.values(G.bud).reduce((a, b) => a + b, 0) * 10) / 10;
  ['defense', 'travaux', 'agriculture', 'education', 'social', 'diplomatie', 'justice'].forEach(p => {
    G.caisses[p] = Math.round(((G.caisses[p] || 0) + ((G.bud[p] || 0) / 4)) * 10) / 10;
  });
  const perfMinist = Math.round((((G.agr.autosuffisance - 40) * 0.1) + ((G.controle - 35) * 0.1) + ((G.jus.etat_droit - 25) * 0.08)) * 10) / 10;
  const entreeDouanes = Math.round((65.7 * (G.controle / 100) + perfMinist) * 10) / 10;
  const entreeContrats = Math.round((G.contrats_eco || []).filter(c => c.actif).reduce((a, c) => a + c.benefTrim, 0) * 10) / 10;
  const entreeEntreprises = Math.round((G.entreprises_etat || []).reduce((a, e) => a + e.benefTrim, 0) * 10) / 10;
  const dons = G.politique_monetaire?.reseau === 'SWIFT' ? Math.round(22.45 * (G.soutien_int / 100) * 10) / 10 : 4.5;
  const coutPrets = (G.prets_actifs || []).reduce((a, pr) => a + ((pr.montant * pr.taux / 100) / 4), 0);
  const fixes = Math.round(((budAnnuel / 4) * 0.58 + coutPrets) * 10) / 10;
  const solde = Math.round((entreeDouanes + entreeContrats + entreeEntreprises + dons - fixes) * 10) / 10;
  G.tresorerie = Math.round((G.tresorerie + solde) * 10) / 10;
  enregistrerFlux(solde >= 0 ? 'entree' : 'sortie', `Bilan Trimestre ${numTrim} MEF`, Math.abs(solde));
  document.getElementById('zone-modale').innerHTML = `<div class="modal-overlay"><div class="modal-box" style="border-color:#d4af37;"><div style="color:#d4af37;font-weight:bold;font-size:1.15em;margin-bottom:10px;">📊 BILAN OFFICIEL DU TRIMESTRE ${numTrim} (${G.date_texte})</div><div style="background:#0f172a;padding:12px;border-radius:6px;line-height:1.7;margin-bottom:15px;">• Résultat net Ministères (vers DGI/Douanes) : <b style="color:${perfMinist>=0?'#10b981':'#ef4444'};">${perfMinist>=0?'+':''}${perfMinist} Mds HTG</b><br>• Recettes DGI & Douanes (${G.controle}%) : <b style="color:#10b981;">+${entreeDouanes} Milliards HTG</b><br>• Contrats & Entités de l'État : <b style="color:#10b981;">+${(entreeContrats + entreeEntreprises).toFixed(1)} Milliards HTG</b><br>• Dons (${G.politique_monetaire?.reseau || 'SWIFT'}) : <b style="color:#10b981;">+${dons} Milliards HTG</b><br>• Charges Fixes, Salaires & Prêts : <b style="color:#ef4444;">-${fixes} Milliards HTG</b><hr style="border-color:#334155;">• Solde net : <b>${solde>=0?'+':''}${solde} Milliards HTG</b> | Trésor Dispo : <b style="color:#fbbf24;">${G.tresorerie} Milliards HTG</b></div><button class="btn-vert" onclick="document.getElementById('zone-modale').innerHTML='';actualiser();">✅ Signer le Rapport Trimestriel</button></div></div>`;
}

function actualiser() {
  if (!G.chantiers) G.chantiers = [];
  if (!G.formations_en_cours) G.formations_en_cours = [];
  if (!G.notifs_dip_actives) G.notifs_dip_actives = [];
  document.getElementById('hdr-date').innerText = G.date_texte || "1er Octobre 2026";
  document.getElementById('hdr-jour').innerText = G.jour_total || 1;
  const elProf = document.getElementById('hdr-profil-actif');
  if (elProf) elProf.innerText = `[👤 ${G.nom_profil || (typeof profilActuelNom !== 'undefined' ? profilActuelNom : 'Mandat 1')}]`;
  const budTotal = Object.values(G.bud).reduce((a, b) => a + b, 0).toFixed(1);
  document.getElementById('hdr-bud').innerText = budTotal + " Milliards HTG/an";
  const totPop = ((G.pop.enfants || 3.7) + (G.pop.jeunes || 2.3) + (G.pop.adultes || 5.2) + (G.pop.vieux || 0.6)).toFixed(2);
  document.getElementById('pop-tot').innerText = totPop;
  document.getElementById('pop-enf').innerText = (G.pop.enfants || 3.7).toFixed(2);
  document.getElementById('pop-jeu').innerText = (G.pop.jeunes || 2.3).toFixed(2);
  document.getElementById('pop-adu').innerText = (G.pop.adultes || 5.2).toFixed(2);
  document.getElementById('pop-ain').innerText = (G.pop.vieux || 0.6).toFixed(2);
  document.getElementById('emp-act').innerText = (G.taux_travail || 62.0).toFixed(1) + "%";
  document.getElementById('emp-cho').innerText = (G.taux_chomage || 38.0).toFixed(1) + "%";
  document.getElementById('m-tresor').innerText = (G.tresorerie || 15.0).toFixed(1) + " Milliards HTG";
  document.getElementById('m-controle').innerText = `Caisse: ${(G.caisses.defense || 0).toFixed(1)} Mds | ${G.controle || 30}%`;
  document.getElementById('m-tp').innerText = `Caisse: ${(G.caisses.travaux || 0).toFixed(1)} Mds | ${G.nb_chantiers_tp || 0}`;
  document.getElementById('m-agr').innerText = `Caisse: ${(G.caisses.agriculture || 0).toFixed(1)} Mds | ${G.agr?.autosuffisance || 44}%`;
  document.getElementById('m-edu').innerText = `Caisse: ${(G.caisses.education || 0).toFixed(1)} Mds | ${G.edu?.scol || 58}%`;
  document.getElementById('m-leg').innerText = `Caisse: ${(G.caisses.social || 0).toFixed(1)} Mds | ${G.legitimite || 15}%`;
  document.getElementById('m-dip').innerText = `Caisse: ${(G.caisses.diplomatie || 0).toFixed(1)} Mds | ${G.soutien_int || 45}%`;
  document.getElementById('m-ten').innerText = `Caisse: ${(G.caisses.justice || 0).toFixed(1)} Mds | ${G.tension || 80}/100`;
  const badgeDip = document.getElementById('badge-dip-notifs');
  if (badgeDip) badgeDip.innerText = G.notifs_dip_actives.length > 0 ? `(${G.notifs_dip_actives.length})` : '';
  const zone = document.getElementById('contenu-principal');
  if (pageActuelle === 'accueil') zone.innerHTML = renderAccueil();
  else if (pageActuelle === 'finances') zone.innerHTML = renderFinances();
  else if (pageActuelle === 'defense') zone.innerHTML = renderDefense();
  else if (pageActuelle === 'travaux') zone.innerHTML = renderTravaux();
  else if (pageActuelle === 'agriculture') zone.innerHTML = renderAgriculture();
  else if (pageActuelle === 'education') zone.innerHTML = renderEducation();
  else if (pageActuelle === 'social') zone.innerHTML = renderSocial();
  else if (pageActuelle === 'diplomatie') zone.innerHTML = renderDiplomatie();
  else if (pageActuelle === 'justice') zone.innerHTML = renderJustice();
  if (typeof appliquerFondEcran === 'function') appliquerFondEcran();
}

function renderAccueil() {
  const chantsTp = (G.files_ministeres?.travaux || []).map(x => `<span style="color:#38bdf8;">🏗 ${x.libelle}</span> (Reste <b>${x.jours}j</b>)`).join(' • ');
  const chantsEtat = (G.chantiers || []).filter(c => c.etat === 'en_cours').map(c => `<span style="color:#38bdf8;">🏗 ${c.nom}</span> (${c.pct}% | Reste <b>${c.jRestants}j</b> | Ouvriers : <b>${c.ouvriers}</b>)`).join(' • ');
  const txtChantiers = [chantsTp, chantsEtat].filter(Boolean).join(' • ') || `<span style="color:#94a3b8;">Aucun chantier en cours</span>`;

  const formsDef = [...(G.files_attente_def?.recrutements || []), ...(G.files_attente_def?.livraisons || [])].map(x => `<span style="color:#10b981;">🎓 ${x.libelle}</span> (Reste <b>${x.jours}j</b>)`).join(' • ');
  const formsMin = (G.formations_en_cours || []).map(f => `<span style="color:#10b981;">🎓 ${f.cible}</span> (+${f.qte} | Reste <b>${f.jRestants}j</b>)`).join(' • ');
  const txtForms = [formsDef, formsMin].filter(Boolean).join(' • ') || `<span style="color:#94a3b8;">Aucune formation en cours</span>`;

  const crisesHtml = (G.crises_actives || []).length > 0 ? `<div class="decision-card" style="margin-bottom:8px; border-left:4px solid #ef4444;">
    <div class="decision-titre" style="color:#fbbf24;">🚨 ALERTES, CRISES & MANIFESTATIONS EN COURS (${G.crises_actives.length}) — DIFFICULTÉ : ${(G.difficulte || 'facile').toUpperCase()}</div>
    ${G.crises_actives.map(c => `<div style="background:rgba(15,23,42,0.92); border:1px solid #334155; border-left:4px solid ${c.type==='content'?'#10b981':'#ef4444'}; border-radius:6px; padding:10px; margin-bottom:8px;">
      <div style="display:flex; justify-content:space-between; margin-bottom:4px;"><strong>${c.titre}</strong><span style="color:#ef4444; font-size:0.8em; font-weight:bold;">⏳ Expire dans ${c.joursRestants}j (${c.min})</span></div>
      <div style="font-size:0.85em; color:#cbd5e1; margin-bottom:8px;">${c.desc}</div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn-vert" style="flex:1; margin:0;" onclick="resoudreCrise('${c.id}', 1)">${c.opt1Txt}</button>
        <button class="btn-or" style="flex:1;" onclick="resoudreCrise('${c.id}', 2)">${c.opt2Txt}</button>
      </div>
    </div>`).join('')}
  </div>` : '';

  return `<div class="rapport-box" style="border-left-color:#d4af37;">
    <strong style="color:#d4af37;">📋 BRIEFING QUOTIDIEN DU CABINET MINISTÉRIEL</strong><br>
    • <strong>💰 Finances & BRH :</strong> Trésor : <b>${G.tresorerie.toFixed(1)} Mds HTG</b> | Taux BRH : <b>1 USD = ${G.banques.fx} HTG</b> (${G.politique_monetaire.reseau})<br>
    • <strong>🏗 Chantiers en cours :</strong> ${txtChantiers}<br>
    • <strong>🎓 Formations & Recrutements :</strong> ${txtForms}<br>
    • <strong>🌾 Agriculture & Éducation :</strong> ${G.agr.insecurite_alim.toFixed(1)}M en faim | ${G.edu.enfants_hors.toFixed(2)}M hors école | Circulation : <b>${G.circulation?.indice || 34}%</b>
  </div>
  ${crisesHtml}
  <div class="ligne-decisions">
    <div class="decision-card"><div class="decision-titre">🏛 ÉTAT DES BÂTIMENTS & MATÉRIELS</div>
      <div class="decision-desc">Palais : ${G.etat_palais}% | Port : ${G.etat_port}% | Aéroport : ${G.etat_aeroport}% | Hôpitaux : ${G.etat_hopitaux}% | Blindés : ${G.nb_blindes}</div>
      <button class="btn-vert" onclick="ouvrirPage('travaux')">🏗 Gérer les Chantiers & Infrastructures (MTPTC)</button></div>
    <div class="decision-card"><div class="decision-titre">🌐 NATIONS AMIES & HOSTILES</div>
      <div class="decision-desc">🤝 Alliés : USA (${G.dip.usa}%), Taïwan (${G.dip.taiwan}%), Canada (${G.dip.canada}%), MMAS (${G.dip.mmas}).<br>⚔ Tensions : Rép. Dom. (${G.dip.rd}%), Chine (${G.dip.chine}%).</div>
      <button class="btn-vert" onclick="ouvrirPage('diplomatie')">💬 Entrer aux Affaires Étrangères</button></div>
  </div>` + renderTerritoire();
}
function actionCaisseDirecte(min, sens) {
  const val = parseFloat(document.getElementById('in-caisse-' + min)?.value) || 0;
  if (val <= 0) return msg("⚠ Entrez un montant supérieur à 0.", true);
  if (sens === 'add') {
    if (G.tresorerie < val) return msg(`❌ Trésorerie disponible insuffisante (${G.tresorerie.toFixed(1)} Mds HTG dispo).`, true);
    G.tresorerie = Math.round((G.tresorerie - val) * 10) / 10;
    G.caisses[min] = Math.round((G.caisses[min] + val) * 10) / 10;
    enregistrerFlux('sortie', `Allocation caisse ${min.toUpperCase()}`, val);
    msg(`✅ <b>+${val.toFixed(1)} Milliards HTG</b> transférés vers la caisse <b>${min.toUpperCase()}</b>.`);
  } else {
    if (G.caisses[min] < val) return msg(`❌ Caisse ${min.toUpperCase()} insuffisante (${G.caisses[min].toFixed(1)} Mds HTG dispo).`, true);
    G.caisses[min] = Math.round((G.caisses[min] - val) * 10) / 10;
    G.tresorerie = Math.round((G.tresorerie + val) * 10) / 10;
    enregistrerFlux('entree', `Rapatriement caisse ${min.toUpperCase()}`, val);
    msg(`💱 <b>+${val.toFixed(1)} Milliards HTG</b> rapatriés de <b>${min.toUpperCase()}</b> vers le Trésor.`);
  }
  actualiser();
}

function modifierBudgetAnnuel(min, sens) {
  const val = parseFloat(document.getElementById('in-bud-' + min)?.value) || 0;
  if (val <= 0) return msg("⚠ Entrez un montant valide.", true);
  if (sens === 'add') {
    G.bud[min] = Math.round((G.bud[min] + val) * 10) / 10;
    G.legitimite = Math.min(100, G.legitimite + 2); G.tension = Math.max(0, G.tension - 2);
    msg(`📜 Budget annuel <b>${min.toUpperCase()}</b> augmenté de <b>+${val} Milliards HTG</b> (+2% Légitimité).`);
  } else {
    if (G.bud[min] - val < 5) return msg("❌ Minimum vital de 5 Milliards HTG requis.", true);
    G.bud[min] = Math.round((G.bud[min] - val) * 10) / 10;
    G.legitimite = Math.max(0, G.legitimite - 3); G.tension = Math.min(100, G.tension + 4);
    msg(`✂ Budget annuel <b>${min.toUpperCase()}</b> réduit de <b>-${val} Milliards HTG</b> (+4 Tension).`);
  }
  actualiser();
}

function majCalculBudgetPct() {
  const ids = ['defense', 'travaux', 'agriculture', 'education', 'social', 'diplomatie', 'justice', 'dette'];
  const budAnnuel = Object.values(G.bud).reduce((a, b) => a + b, 0);
  let totPct = 0;
  ids.forEach(id => {
    const p = parseFloat(document.getElementById('pct-bud-' + id)?.value || 0);
    totPct += p;
    const elMds = document.getElementById('live-mds-' + id);
    if (elMds) elMds.innerText = ((budAnnuel * p) / 100).toFixed(1) + ' Mds';
  });
  const elTotPct = document.getElementById('live-tot-pct');
  const elTotMds = document.getElementById('live-tot-mds');
  const btn = document.getElementById('btn-valider-pct');
  if (elTotPct) {
    elTotPct.innerText = totPct.toFixed(1) + '%';
    elTotPct.style.color = Math.abs(totPct - 100) <= 0.2 ? '#10b981' : '#ef4444';
  }
  if (elTotMds) elTotMds.innerText = ((budAnnuel * totPct) / 100).toFixed(1);
  if (btn) btn.disabled = Math.abs(totPct - 100) > 0.2;
}

function validerBudgetPct() {
  const ids = ['defense', 'travaux', 'agriculture', 'education', 'social', 'diplomatie', 'justice', 'dette'];
  const budAnnuel = Object.values(G.bud).reduce((a, b) => a + b, 0);
  ids.forEach(id => {
    const p = parseFloat(document.getElementById('pct-bud-' + id)?.value || 0);
    G.bud[id] = Math.round(((budAnnuel * p) / 100) * 10) / 10;
  });
  msg(`✅ <b>Répartition budgétaire par pourcentage appliquée !</b> Les dotations trimestrielles suivront ces taux.`);
  actualiser();
}
function contracterPretInt(id, montant, taux, bailleur) {
  if (id === 'fmi' && G.tension > 85) return msg(`❌ <b>FMI :</b> Tension trop élevée (${G.tension}/100 > 85).`, true);
  if (id === 'bid' && G.controle < 30) return msg(`❌ <b>BID :</b> Contrôle territorial insuffisant (${G.controle}% < 30%).`, true);
  if (id === 'chn' && G.dip.chine < 40) return msg(`❌ <b>EximBank Chine :</b> Relation avec Pékin insuffisante (${G.dip.chine}% < 40%).`, true);
  if (id === 'chn') G.dip.usa = Math.max(0, G.dip.usa - 15);
  G.tresorerie = Math.round((G.tresorerie + montant) * 10) / 10;
  if (G.brh_comptes && G.brh_comptes[0]) G.brh_comptes[0].solde = G.tresorerie;
  const dette = G.brh_comptes?.find(c => c.id === 'dette_ext');
  if (dette) dette.solde = Math.round((dette.solde - (montant * 1000 / G.banques.fx)) * 10) / 10;
  if (!G.prets_actifs) G.prets_actifs = [];
  G.prets_actifs.push({ bailleur, montant, taux });
  enregistrerFlux('entree', `Prêt international (${bailleur} à ${taux}%/an)`, montant);
  enregistrerTxBrh(`Prêt ${bailleur} : +${montant} Mds HTG (Intérêts : ${taux}%/an)`);
  msg(`💰 <b>Prêt international accordé (${bailleur}) :</b> +${montant} Mds HTG versés au Trésor (Taux réel : <b>${taux}%/an</b>).`);
  actualiser();
}

function convertirEntreComptes() {
  const srcId = document.getElementById('in-conv-src').value;
  const dstId = document.getElementById('in-conv-dst').value;
  const montant = parseFloat(document.getElementById('in-conv-val').value) || 0;
  if (srcId === dstId) return msg("⚠ Choisissez deux comptes différents.", true);
  if (montant <= 0) return msg("⚠ Saisissez un montant supérieur à 0.", true);
  const src = G.brh_comptes.find(c => c.id === srcId);
  const dst = G.brh_comptes.find(c => c.id === dstId);
  if (!src || !dst || src.solde < montant) return msg(`❌ Solde insuffisant sur ${src ? src.nom : ''}.`, true);
  const taux = G.banques.fx;
  let montantCredite = montant;
  if (src.devise === "M USD" && dst.devise === "Mds HTG") montantCredite = Math.round(((montant * taux) / 1000) * 100) / 100;
  else if (src.devise === "Mds HTG" && dst.devise === "M USD") montantCredite = Math.round(((montant * 1000) / taux) * 10) / 10;
  src.solde = Math.round((src.solde - montant) * 100) / 100;
  dst.solde = Math.round((dst.solde + montantCredite) * 100) / 100;
  if (src.id === 'tresor') G.tresorerie = src.solde;
  if (dst.id === 'tresor') G.tresorerie = dst.solde;
  if (src.id === 'reserves') G.banques.reserves_usd = src.solde;
  if (dst.id === 'reserves') G.banques.reserves_usd = dst.solde;
  enregistrerTxBrh(`Change BRH (1 USD = ${taux} HTG) : -${montant} ${src.devise} ➡ +${montantCredite} ${dst.devise}`);
  msg(`💱 Change effectué : <b>-${montant} ${src.devise}</b> ➡ <b>+${montantCredite} ${dst.devise}</b>.`);
  actualiser();
}

function injecterBrh(action) {
  if (action === 'usd_htg') {
    const mUsd = parseFloat(document.getElementById('in-brh-usd').value) || 0;
    const cUsd = G.brh_comptes.find(c => c.id === 'reserves');
    if (mUsd <= 0 || cUsd.solde < mUsd) return msg("❌ Montant USD invalide ou réserves insuffisantes.", true);
    cUsd.solde = Math.round((cUsd.solde - mUsd) * 10) / 10;
    G.banques.reserves_usd = cUsd.solde;
    G.banques.fx = Math.max(85, G.banques.fx - Math.max(1, Math.round(mUsd / 12)));
    enregistrerTxBrh(`Injection marché local : -${mUsd} Millions USD (1 USD = ${G.banques.fx} HTG)`);
    msg(`💵 BRH : <b>${mUsd} Millions USD</b> injectés ! La Gourde passe à <b>${G.banques.fx} HTG</b>.`);
  } else if (action === 'htg_tresor') {
    const mHtg = parseFloat(document.getElementById('in-brh-htg').value) || 0;
    if (mHtg <= 0 || mHtg > 40) return msg("❌ Saisissez entre 1 et 40 Milliards HTG.", true);
    G.tresorerie = Math.round((G.tresorerie + mHtg) * 10) / 10;
    G.banques.fx += Math.max(1, Math.round(mHtg / 5));
    G.tension = Math.min(100, G.tension + Math.round(mHtg / 4));
    enregistrerFlux('entree', `Avance monétaire BRH au Trésor`, mHtg);
    msg(`🏦 Avance BRH : <b>+${mHtg} Milliards HTG</b> crédités.`);
  } else if (action === 'creer_compte') {
    const nom = document.getElementById('in-new-compte-nom').value.trim();
    const lieu = document.getElementById('in-new-compte-lieu').value;
    const depot = parseFloat(document.getElementById('in-new-compte-depot').value) || 0;
    if (!nom || depot < 0 || G.tresorerie < depot) return msg("❌ Nom invalide ou trésorerie insuffisante.", true);
    G.tresorerie = Math.round((G.tresorerie - depot) * 10) / 10;
    G.brh_comptes.push({ id: 'cpt_' + Date.now(), lieu: lieu, nom: nom, devise: "Mds HTG", solde: depot, taux: 1.8 });
    enregistrerFlux('sortie', `Ouverture compte « ${nom} » (${lieu})`, depot);
    msg(`✅ Compte officiel ouvert : <strong>${nom}</strong> (${lieu}) avec <b>${depot} Milliards HTG</b>.`);
  }
  actualiser();
}

function basculerSouverainete(type) {
  if (type === 'dollar') {
    G.politique_monetaire.dollar_interdit = !G.politique_monetaire.dollar_interdit;
    if (G.politique_monetaire.dollar_interdit) {
      G.banques.fx = Math.max(85, G.banques.fx - 9); G.controle = Math.min(100, G.controle + 3);
      G.tension = Math.min(100, G.tension + 10); G.soutien_int = Math.max(0, G.soutien_int - 6);
      msg("🇭🇹 <b>DÉ-DOLLARISATION ACTIVÉE :</b> Gourde HTG imposée ! (Dollar -9 HTG, +3% Contrôle | +10 Tension, -6 Soutien Int.)");
    } else {
      G.banques.fx += 6; G.tension = Math.max(0, G.tension - 6); G.soutien_int = Math.min(100, G.soutien_int + 4);
      msg("💵 <b>LIBÉRALISATION DU DOLLAR :</b> Usage du USD autorisé localement (+6 HTG).");
    }
  } else if (type === 'reseau') {
    if (G.politique_monetaire.reseau === 'SWIFT') {
      if (G.dip.chine < 45) return msg("❌ Montez vos relations avec Pékin/BRICS à au moins 45% dans 🌍 Diplomatie.", true);
      G.politique_monetaire.reseau = 'BRICS'; G.tresorerie += 12.0; G.soutien_int = Math.max(0, G.soutien_int - 15); G.dip.usa = Math.max(0, G.dip.usa - 20);
      enregistrerTxBrh("Raccordement système BRICS : +12.0 Milliards HTG débloqués hors-FMI");
      msg("🌐 <b>BASCULEMENT RÉSEAU BRICS :</b> +12.0 Milliards HTG débloqués ! (-20% USA, -15 Soutien Occidental).");
    } else {
      G.politique_monetaire.reseau = 'SWIFT'; G.soutien_int = Math.min(100, G.soutien_int + 12); G.dip.usa = Math.min(100, G.dip.usa + 15);
      enregistrerTxBrh("Retour sur le réseau bancaire occidental SWIFT");
      msg("🏦 <b>RETOUR RÉSEAU SWIFT :</b> Accès aux dons occidentaux rétabli (+15% USA, +12 Soutien).");
    }
  }
  actualiser();
}

function signerContratEco(id) {
  const ct = G.contrats_eco.find(c => c.id === id);
  if (!ct || ct.actif) return;
  if (G.tresorerie < ct.cout) return msg(`❌ Trésorerie insuffisante (${ct.cout} Milliards HTG requis).`, true);
  G.tresorerie = Math.round((G.tresorerie - ct.cout) * 10) / 10;
  ct.actif = true; ct.joursRestants = ct.duree;
  enregistrerFlux('sortie', `Activation contrat : ${ct.nom} (${ct.duree}j)`, ct.cout);
  msg(`🤝 Contrat activé pour <b>${ct.duree} jours</b> : <strong>${ct.nom}</strong> (+${ct.benefTrim} Milliards HTG/trim).`);
  actualiser();
}

function creerEntrepriseEtat() {
  const nom = document.getElementById('in-ent-nom').value.trim();
  const sec = document.getElementById('in-ent-sec').value;
  const cap = parseFloat(document.getElementById('in-ent-cap').value) || 0;
  if (!nom || cap < 2) return msg("❌ Entrez un nom et un capital d'au moins 2 Milliards HTG.", true);
  if (G.tresorerie < cap) return msg(`❌ Trésorerie insuffisante (${cap} Milliards HTG requis).`, true);
  G.tresorerie = Math.round((G.tresorerie - cap) * 10) / 10;
  const benef = Math.round((cap * 0.35) * 10) / 10;
  G.entreprises_etat.push({ nom: nom, secteur: sec, capital: cap, croissance: 3.5, entreesTrim: cap * 0.4, chargesTrim: cap * 0.15, benefTrim: benef });
  G.taux_chomage = Math.max(0, Math.round((G.taux_chomage - 0.5) * 10) / 10);
  G.taux_travail = Math.min(100, Math.round((G.taux_travail + 0.5) * 10) / 10);
  enregistrerFlux('sortie', `Création Entreprise Publique : ${nom}`, cap);
  msg(`🏭 Entreprise d'État créée : <strong>${nom}</strong> (+${benef} Milliards HTG/trim) !`);
  actualiser();
}

function exploiterMine(id) {
  const m = G.mines_haiti.find(x => x.id === id);
  if (!m || m.enCoursJours > 0) return msg("⏳ Extraction déjà en cours sur ce gisement.", true);
  const qte = parseFloat(document.getElementById('in-mine-' + id)?.value) || 0;
  if (qte <= 0 || qte > m.stockSousSol) return msg(`❌ Quantité invalide (Sous-sol : ${m.stockSousSol.toLocaleString()} ${m.unite}).`, true);
  const coutHtg = Math.round((qte * m.coutHtgUnite) * 100) / 100;
  if (G.tresorerie < coutHtg) return msg(`❌ Trésorerie insuffisante (${coutHtg} Milliards HTG requis).`, true);
  G.tresorerie = Math.round((G.tresorerie - coutHtg) * 10) / 10;
  m.stockSousSol -= qte; m.enCoursJours = m.dureeJours; m.qteEnCours = qte;
  G.agr.foret = Math.max(0, G.agr.foret - 1); G.tension = Math.min(100, G.tension + 3);
  enregistrerFlux('sortie', `Extraction ${qte.toLocaleString()} ${m.unite} (${m.nom})`, coutHtg);
  msg(`⛏ Extraction lancée : <b>${qte.toLocaleString()} ${m.unite}</b> (-${coutHtg} Milliards HTG). Stock au coffre BRH dans <b>${m.dureeJours} jours</b>.`);
  actualiser();
}
function vendreRessourceMarche() {
  const id = document.getElementById('in-marche-res').value;
  const qte = parseFloat(document.getElementById('in-marche-qte').value) || 0;
  const cptId = document.getElementById('in-marche-cpt').value;
  const m = G.mines_haiti.find(x => x.id === id);
  const cpt = G.brh_comptes.find(c => c.id === cptId);
  if (!m || !cpt || qte <= 0 || qte > m.stockExtrait) return msg(`❌ Réserve Brut BRH insuffisante (${m ? m.stockExtrait.toLocaleString() : 0} ${m ? m.unite : ''} dispo).`, true);
  const valeurUsdM = Math.round(((qte * m.prixUsdUnite) / 1000000) * 100) / 100;
  m.stockExtrait -= qte;
  if (cpt.devise === "M USD") {
    cpt.solde = Math.round((cpt.solde + valeurUsdM) * 100) / 100;
    if (cpt.id === 'reserves') G.banques.reserves_usd = cpt.solde;
    msg(`🚢 <b>VENTE INTERNATIONALE :</b> +<b>${valeurUsdM} Millions USD</b> crédités sur <b>${cpt.nom}</b> !`);
  } else {
    const valeurHtgMds = Math.round(((valeurUsdM * G.banques.fx) / 1000) * 100) / 100;
    cpt.solde = Math.round((cpt.solde + valeurHtgMds) * 100) / 100;
    if (cpt.id === 'tresor') G.tresorerie = cpt.solde;
    enregistrerFlux('entree', `Vente exportation ${m.nom}`, valeurHtgMds);
    msg(`🚢 <b>VENTE & CONVERSION :</b> +<b>${valeurHtgMds} Milliards HTG</b> crédités sur <b>${cpt.nom}</b> !`);
  }
  actualiser();
}

function echangerRessourceMarche(typeTroc) {
  const id = document.getElementById('in-marche-res').value;
  const qte = parseFloat(document.getElementById('in-marche-qte').value) || 0;
  const m = G.mines_haiti.find(x => x.id === id);
  if (!m || qte <= 0 || qte > m.stockExtrait) return msg(`❌ Réserve Brut BRH insuffisante pour l'échange.`, true);
  const valeurUsdM = (qte * m.prixUsdUnite) / 1000000;
  if (valeurUsdM < 15) return msg("❌ La valeur du lot doit être d'au moins 15 Millions USD.", true);
  m.stockExtrait -= qte;
  if (typeTroc === 'dette') {
    const dette = G.brh_comptes.find(c => c.id === 'dette_ext');
    dette.solde = Math.min(0, Math.round((dette.solde + valeurUsdM * 1.15) * 10) / 10);
    enregistrerTxBrh(`Troc Dette vs Ressources (${m.nom}) : -${(valeurUsdM * 1.15).toFixed(1)} Millions USD de dette`);
    msg(`🤝 <b>ÉCHANGE DETTE :</b> Dette extérieure réduite de <b>${(valeurUsdM * 1.15).toFixed(1)} Millions USD</b> !`);
  } else if (typeTroc === 'defense') {
    const nbBlindes = Math.max(2, Math.floor(valeurUsdM / 8));
    G.fadh.blindes += nbBlindes; G.nb_blindes += nbBlindes;
    enregistrerTxBrh(`Troc Défense vs Ressources (${m.nom}) : +${nbBlindes} blindés FAd'H`);
    msg(`🛡️ <b>ÉCHANGE STRATÉGIQUE :</b> +<b>${nbBlindes} véhicules blindés</b> livrés aux FAd'H !`);
  }
  actualiser();
}

function renderFinances() {
  if (!['brh', 'flux', 'budget_pct', 'contrats'].includes(sousOngletFin)) sousOngletFin = 'brh';
  G.tension = Math.max(0, Math.min(100, G.tension));
  G.brh_comptes[0].solde = G.tresorerie;
  const budAnnuel = Math.round(Object.values(G.bud).reduce((a, b) => a + b, 0) * 10) / 10;
  const totalCaisses = Math.round(Object.values(G.caisses).reduce((a, b) => a + b, 0) * 10) / 10;
  const entreeDouanes = Math.round(65.7 * (G.controle / 100) * 10) / 10;
  const entreeContrats = Math.round(G.contrats_eco.filter(c => c.actif).reduce((a, c) => a + c.benefTrim, 0) * 10) / 10;
  const entreeEntreprises = Math.round(G.entreprises_etat.reduce((a, e) => a + e.benefTrim, 0) * 10) / 10;
  const entreeDons = G.politique_monetaire.reseau === 'SWIFT' ? Math.round(22.45 * (G.soutien_int / 100) * 10) / 10 : 4.5;
  const totalEntrees = Math.round((entreeDouanes + entreeContrats + entreeEntreprises + entreeDons) * 10) / 10;
  const chargesBud = Math.round((budAnnuel / 4) * 0.58 * 10) / 10;
  const beneficeNet = Math.round((totalEntrees - chargesBud) * 10) / 10;
  let navFin = `<div class="sous-onglets">
    <button class="${sousOngletFin==='brh'?'actif':''}" onclick="sousOngletFin='brh';actualiser()">🏛 BRH, COMPTES & SOUVERAINETÉ</button>
    <button class="${sousOngletFin==='budget_pct'?'actif':''}" onclick="sousOngletFin='budget_pct';actualiser()">📊 BUDGET PAR POURCENTAGE (%) & PRÊTS INT.</button>
    <button class="${sousOngletFin==='flux'?'actif':''}" onclick="sousOngletFin='flux';actualiser()">📈 ENTRÉES/SORTIES & CAISSES</button>
    <button class="${sousOngletFin==='contrats'?'actif':''}" onclick="sousOngletFin='contrats';actualiser()">⛏ MINES, ENTITÉS & CONTRATS</button>
  </div>`;
  if (sousOngletFin === 'brh') {
    const lignesComptes = G.brh_comptes.map(c => `<tr>
      <td><b>${c.nom}</b><br><small style="color:#60a5fa;">📍 ${c.lieu} (${c.taux >= 0 ? '+' : ''}${c.taux}%/an)</small></td>
      <td style="text-align:right;"><b style="color:${c.solde >= 0 ? '#10b981' : '#ef4444'};">${c.solde.toFixed(1)} ${c.devise === 'Mds HTG' ? 'Milliards HTG' : 'Millions USD'}</b></td>
    </tr>`).join('');
    const lignesBrutBrh = G.mines_haiti.map(m => {
      const valMUsd = Math.round(((m.stockExtrait * m.prixUsdUnite) / 1000000) * 100) / 100;
      return `<tr><td><b>🧱 ${m.nom}</b><br><small style="color:#94a3b8;">Cours : ${m.prixUsdUnite.toLocaleString()} USD/${m.unite}</small></td>
      <td style="text-align:right;"><b>${m.stockExtrait.toLocaleString()} ${m.unite}</b><br><small style="color:#fbbf24;">Valeur : ${valMUsd} Millions USD</small></td></tr>`;
    }).join('');
    const txInt = G.politique_monetaire.transactions_int.slice(0, 6).map(t => `<div>• ${t}</div>`).join('');
    return navFin + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#d4af37;">🏛 COMPTES OFFICIELS DE L'ÉTAT (BRH & ÉTRANGER)</div>
        <div class="decision-desc">Taux BRH : <b style="color:#fbbf24;">1 USD = ${G.banques.fx} HTG</b> | Réseau : <b style="color:#38bdf8;">${G.politique_monetaire.reseau}</b> | Dollar local : <b>${G.politique_monetaire.dollar_interdit ? '🚫 Interdit' : '💵 Autorisé'}</b></div>
        <table class="mini-tbl">${lignesComptes}</table>
        <div class="decision-titre" style="color:#fbbf24; margin-top:10px;">🧱 COFFRE-FORT : RÉSERVE BRUT DE LA BRH</div>
        <table class="mini-tbl">${lignesBrutBrh}</table>
        <div style="margin-top:10px; background:#0f172a; padding:8px; border-radius:6px;">
          <div style="font-size:0.8em; color:#60a5fa; font-weight:bold; margin-bottom:4px;">➕ OUVRIR UN COMPTE D'ÉTAT (BRH OU ÉTRANGER)</div>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <input type="text" id="in-new-compte-nom" placeholder="Nom du compte" style="flex:1; background:#1e293b; color:#fff; border:1px solid #475569; padding:4px;">
            <select id="in-new-compte-lieu" style="background:#1e293b; color:#fff; border:1px solid #475569; padding:4px;"><option>BRH (Port-au-Prince)</option><option>Étranger (Banque Suisse/BRI)</option></select>
            <input type="number" id="in-new-compte-depot" min="0" value="2" style="width:55px;">
            <button class="btn-or" onclick="injecterBrh('creer_compte')">Ouvrir</button>
          </div>
        </div>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#60a5fa;">🇭🇹 SOUVERAINETÉ MONÉTAIRE & CHANGE ENTRE COMPTES</div>
        <button class="btn-vert" onclick="basculerSouverainete('dollar')">${G.politique_monetaire.dollar_interdit ? '💵 Autoriser le Dollar US localement' : '🚫 Interdire le Dollar US & Imposer la Gourde HTG'}</button>
        <button class="btn-or" style="width:100%; margin-top:6px;" onclick="basculerSouverainete('reseau')">🌐 Basculer Réseau (${G.politique_monetaire.reseau === 'SWIFT' ? 'SWIFT ➡ BRICS' : 'BRICS ➡ SWIFT'})</button>
        <div style="margin-top:10px; background:#0f172a; padding:8px; border-radius:6px;">
          <div style="font-size:0.8em; color:#fbbf24; font-weight:bold; margin-bottom:6px;">💱 CHANGE EN TEMPS RÉEL (1 USD = ${G.banques.fx} HTG)</div>
          <select id="in-conv-src" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; padding:5px; margin-bottom:5px;">${G.brh_comptes.filter(c=>c.solde>0).map(c=>`<option value="${c.id}">De : ${c.nom} (${c.solde.toFixed(1)} ${c.devise})</option>`).join('')}</select>
          <select id="in-conv-dst" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; padding:5px; margin-bottom:5px;">${G.brh_comptes.filter(c=>c.id!=='dette_ext').map(c=>`<option value="${c.id}">Vers : ${c.nom} (${c.solde.toFixed(1)} ${c.devise})</option>`).join('')}</select>
          <div style="display:flex; gap:6px;"><input type="number" id="in-conv-val" min="0.5" step="0.5" value="10" style="flex:1;"><button class="btn-or" onclick="convertirEntreComptes()">💱 Convertir</button></div>
        </div>
        <table class="mini-tbl" style="margin-top:8px;">
          <tr><td>💵 Injecter USD sur marché (Millions USD) :</td><td style="text-align:right;"><input type="number" id="in-brh-usd" min="5" value="25"> <button onclick="injecterBrh('usd_htg')">Injecter</button></td></tr>
          <tr><td>🏦 Avance BRH Trésor (Milliards HTG) :</td><td style="text-align:right;"><input type="number" id="in-brh-htg" min="1" max="40" value="10"> <button onclick="injecterBrh('htg_tresor')">Créditer</button></td></tr>
        </table>
        <div style="margin-top:8px;"><div style="font-size:0.8em; color:#94a3b8; font-weight:bold;">🌍 GRAND LIVRE DES TRANSACTIONS BRH</div><div class="log-box" style="max-height:80px;">${txInt}</div></div>
      </div>
    </div>`;
  }
  else if (sousOngletFin === 'budget_pct') {
    const mins = [
      { id: 'defense', nom: '🛡 Défense & PNH' }, { id: 'travaux', nom: '🏗 Travaux Publics (MTPTC)' },
      { id: 'agriculture', nom: '🌾 Agriculture' }, { id: 'education', nom: '🎓 Éducation Nationale' },
      { id: 'social', nom: '🏥 Social & Santé' }, { id: 'diplomatie', nom: '🌍 Diplomatie (MAE)' },
      { id: 'justice', nom: '⚖ Justice & Lois' }, { id: 'dette', nom: '💳 Service de la Dette' }
    ];
    const lignesPct = mins.map(m => {
      const valAct = G.bud[m.id] || 0;
      const pctAct = budAnnuel > 0 ? Math.round((valAct / budAnnuel) * 1000) / 10 : 0;
      return `<tr><td><b>${m.nom}</b><br><small style="color:#94a3b8;">Actuel : ${valAct.toFixed(1)} Mds (${pctAct}%)</small></td>
        <td style="text-align:right;"><input type="number" id="pct-bud-${m.id}" min="0" max="100" step="0.5" value="${pctAct}" style="width:65px;" oninput="majCalculBudgetPct()"> %
        <span id="live-mds-${m.id}" style="display:inline-block; width:85px; color:#38bdf8; font-weight:bold;">${valAct.toFixed(1)} Mds</span></td></tr>`;
    }).join('');
    const offresPrets = [
      { id: 'fmi', bailleur: 'FMI (Facilité Élargie)', montant: 12.0, taux: 4.5, duree: '5 ans', cond: 'Tension <= 85' },
      { id: 'bid', bailleur: 'BID (Développement)', montant: 15.0, taux: 3.2, duree: '8 ans', cond: 'Contrôle >= 30%' },
      { id: 'bm',  bailleur: 'Banque Mondiale (IDA)', montant: 10.0, taux: 2.8, duree: '10 ans', cond: 'Aucune condition' },
      { id: 'chn', bailleur: 'EximBank Chine', montant: 20.0, taux: 5.8, duree: '6 ans', cond: 'Relation Chine >= 40% (-15% USA)' }
    ];
    const lignesPrets = offresPrets.map(p => `<tr><td><b>🏦 ${p.bailleur}</b> — Taux : <b style="color:#fbbf24;">${p.taux}%/an</b> (${p.duree})<br><small style="color:#94a3b8;">Condition : ${p.cond}</small></td>
      <td style="text-align:right;"><button class="btn-or" onclick="contracterPretInt('${p.id}', ${p.montant}, ${p.taux}, '${p.bailleur}')">📥 +${p.montant} Mds</button></td></tr>`).join('');
    const pretsEnCours = (G.prets_actifs || []).map(pr => `<div>• <b>${pr.bailleur}</b> : ${pr.montant.toFixed(1)} Mds à <b>${pr.taux}%</b> (-${((pr.montant * pr.taux / 100) / 4).toFixed(2)} Mds/trim)</div>`).join('') || '<div>Aucun emprunt contracté.</div>';

    return navFin + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#fbbf24;">📊 RÉPARTITION BUDGET PAR POURCENTAGE (%) — ENVELOPPE : ${budAnnuel} Mds/AN</div>
        <table class="mini-tbl">${lignesPct}</table>
        <div style="text-align:center; padding:6px; background:#0f172a; border-radius:6px; margin-top:6px;">Total alloué : <strong id="live-tot-pct" style="color:#10b981;">100.0%</strong> (<strong id="live-tot-mds">${budAnnuel}</strong> / ${budAnnuel} Mds HTG)</div>
        <button id="btn-valider-pct" class="btn-vert" onclick="validerBudgetPct()">✅ APPLIQUER CE BUDGET (%)</button>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#38bdf8;">🌍 PRÊTS INTERNATIONAUX À TAUX RÉELS</div>
        <table class="mini-tbl">${lignesPrets}</table>
        <div style="background:#0f172a; padding:8px; border-radius:6px; font-size:0.82em; margin-top:8px;"><strong>📋 Emprunts actifs :</strong>${pretsEnCours}</div>
      </div>
    </div>`;
  }
  else if (sousOngletFin === 'flux') {
    const noms = { defense: "🛡 Défense/PNH", travaux: "🏗 Travaux", education: "🎓 Éducation", social: "🏥 Social", agriculture: "🌾 Agriculture", justice: "⚖ Justice", diplomatie: "🌍 Diplomatie" };
    let lignesCaisses = Object.keys(noms).map(k => `<tr>
      <td><b>${noms[k]}</b><br><small style="color:#10b981;">Caisse : ${G.caisses[k].toFixed(1)} Mds HTG</small> | <small style="color:#60a5fa;">An : ${G.bud[k]} Mds HTG</small></td>
      <td style="text-align:right;"><input type="number" id="in-caisse-${k}" min="0.5" step="0.5" value="2" style="width:52px;"> <button onclick="actionCaisseDirecte('${k}','add')">+Caisse</button> <button onclick="actionCaisseDirecte('${k}','sub')">-Caisse</button></td>
      <td style="text-align:right;"><input type="number" id="in-bud-${k}" min="1" value="5" style="width:48px;"> <button onclick="modifierBudgetAnnuel('${k}','add')">+An</button> <button onclick="modifierBudgetAnnuel('${k}','sub')">-An</button></td>
    </tr>`).join('');
    const histoFlux = (G.flux_temps_reel?.journal || []).slice(0, 6).map(j => `<div>${j}</div>`).join('');
    return navFin + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#10b981;">📈 RÉSULTAT TRIMESTRIEL & FLUX TEMPS RÉEL</div>
        <table class="mini-tbl">
          <tr><td>• Recettes DGI & Douanes (${G.controle}%) :</td><td style="text-align:right; color:#10b981;"><b>+${entreeDouanes} Milliards HTG</b></td></tr>
          <tr><td>• Contrats & Entités de l'État :</td><td style="text-align:right; color:#10b981;"><b>+${(entreeContrats + entreeEntreprises).toFixed(1)} Milliards HTG</b></td></tr>
          <tr><td>• Dons Internationaux (${G.politique_monetaire.reseau}) :</td><td style="text-align:right; color:#10b981;"><b>+${entreeDons} Milliards HTG</b></td></tr>
          <tr><td>• Charges Fixes & Salaires (Budget ${budAnnuel} Mds HTG) :</td><td style="text-align:right; color:#ef4444;"><b>-${chargesBud} Milliards HTG</b></td></tr>
          <tr style="background:#0f172a;"><td style="font-weight:bold;">${beneficeNet >= 0 ? '✅ BÉNÉFICE NET :' : '⚠️ PERTE (DÉFICIT) :'}</td><td style="text-align:right; color:${beneficeNet >= 0 ? '#10b981' : '#ef4444'};"><b>${beneficeNet >= 0 ? '+' : ''}${beneficeNet} Milliards HTG</b></td></tr>
        </table>
        <div style="margin-top:8px;"><div style="font-size:0.8em; color:#94a3b8; font-weight:bold;">📒 MOUVEMENTS MINISTÉRIELS EN TEMPS RÉEL</div><div class="log-box" style="max-height:95px;">${histoFlux}</div></div>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#d4af37;">📂 SAISIE DIRECTE CAISSES (${totalCaisses.toFixed(1)} Mds HTG) & BUDGET ANNUEL</div>
        <div class="decision-desc">Trésor disponible : <b style="color:#fbbf24;">${G.tresorerie.toFixed(1)} Milliards HTG</b> — Écrivez le montant exact :</div>
        <table class="mini-tbl">${lignesCaisses}</table>
      </div>
    </div>`;
  } else {
    const blocMarcheInt = `<div style="background:#0f172a; padding:8px; border-radius:6px; margin-bottom:10px; border:1px solid #334155;">
      <div style="font-size:0.85em; color:#38bdf8; font-weight:bold; margin-bottom:5px;">🌍 MARCHÉ INTERNATIONAL : VENDRE OU ÉCHANGER VOS RÉSERVES BRUTES BRH</div>
      <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
        <select id="in-marche-res" style="background:#1e293b; color:#fff; border:1px solid #475569; padding:4px;">${G.mines_haiti.map(m=>`<option value="${m.id}">${m.nom} (Coffre BRH: ${m.stockExtrait.toLocaleString()} ${m.unite})</option>`).join('')}</select>
        <input type="number" id="in-marche-qte" min="1" value="100" style="width:70px;">
        <select id="in-marche-cpt" style="background:#1e293b; color:#fff; border:1px solid #475569; padding:4px;">${G.brh_comptes.filter(c=>c.id!=='dette_ext').map(c=>`<option value="${c.id}">Vers: ${c.nom}</option>`).join('')}</select>
        <button class="btn-vert" style="margin:0;width:auto;" onclick="vendreRessourceMarche()">💵 Vendre</button>
        <button class="btn-or" style="margin:0;" onclick="echangerRessourceMarche('dette')">📉 Troc Dette</button>
        <button style="margin:0;" onclick="echangerRessourceMarche('defense')">🛡 Troc Blindés</button>
      </div>
    </div>`;
    const lignesMines = G.mines_haiti.map(m => `<tr><td><b>⛏ ${m.nom}</b><br><small style="color:#94a3b8;">Sous-sol : <b style="color:#fbbf24;">${m.stockSousSol.toLocaleString()} ${m.unite}</b> | Coffre BRH : <b style="color:#38bdf8;">${m.stockExtrait.toLocaleString()} ${m.unite}</b></small><br><small style="color:#10b981;">Cours : ${m.prixUsdUnite.toLocaleString()} USD/${m.unite} | Durée : ${m.dureeJours}j</small></td><td style="text-align:right;">${m.enCoursJours > 0 ? `<span style="color:#fbbf24;font-weight:bold;">⏳ ${m.enCoursJours}j</span>` : `<input type="number" id="in-mine-${m.id}" min="1" max="${m.stockSousSol}" value="${m.unite==='kg'?200:100000}" style="width:75px;"><button class="btn-vert" style="margin:2px 0 0 0;width:auto;" onclick="exploiterMine('${m.id}')">Extraire</button>`}</td></tr>`).join('');
    const lignesContrats = G.contrats_eco.map(ct => `<tr><td><small style="color:#60a5fa;">[${ct.type} — ${ct.duree}j]</small> <b>${ct.nom}</b><br><small style="color:#10b981;">Avantage : ${ct.av}</small> | <small style="color:#f87171;">Conséquence : ${ct.cons}</small></td><td style="text-align:right;">${ct.actif ? `<span style="color:#10b981;font-weight:bold;">✅ Actif (${ct.joursRestants}j)</span>` : `<button class="btn-vert" style="margin:0;width:auto;" onclick="signerContratEco('${ct.id}')">Activer (${ct.cout} Mds HTG)</button>`}</td></tr>`).join('');
    const lignesEnt = G.entreprises_etat.map(e => `<tr><td>🏛 <b>${e.nom}</b> (${e.secteur})<br><small style="color:#10b981;">Entrées : +${(e.entreesTrim||0).toFixed(2)} Mds</small> | <small style="color:#f87171;">Charges : -${(e.chargesTrim||0).toFixed(2)} Mds</small> | <small style="color:#60a5fa;">Crois. : ${e.croissance>=0?'+':''}${e.croissance}%</small></td><td style="text-align:right; color:${e.benefTrim>=0?'#10b981':'#ef4444'};"><b>${e.benefTrim>=0?'+':''}${e.benefTrim.toFixed(2)} Milliards HTG/trim</b><br><small>${e.benefTrim>=0?'✅ Bénéfice':'⚠️ Perte'}</small></td></tr>`).join('');
    return navFin + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#fbbf24;">⛏ RESSOURCES MINIÈRES & MARCHÉ INTERNATIONAL</div>${blocMarcheInt}<table class="mini-tbl">${lignesMines}</table><div class="decision-titre" style="color:#10b981; margin-top:10px;">🤝 CONTRATS ÉCONOMIQUES (DURÉE RÉELLE)</div><table class="mini-tbl">${lignesContrats}</table></div>
      <div class="decision-card"><div class="decision-titre" style="color:#60a5fa;">🏛 ENTITÉS PUBLIQUES DE L'ÉTAT (TEMPS RÉEL)</div><table class="mini-tbl">${lignesEnt}</table>
        <div style="margin-top:10px; background:#0f172a; padding:8px; border-radius:6px;">
          <div style="font-size:0.8em; color:#10b981; font-weight:bold; margin-bottom:4px;">➕ CRÉER UNE NOUVELLE ENTREPRISE D'ÉTAT</div>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <input type="text" id="in-ent-nom" placeholder="Nom entreprise" style="flex:1; background:#1e293b; color:#fff; border:1px solid #475569; padding:4px;">
            <select id="in-ent-sec" style="background:#1e293b; color:#fff; border:1px solid #475569; padding:4px;"><option>Agro-Industrie</option><option>Transport</option><option>Télécoms</option></select>
            <input type="number" id="in-ent-cap" min="2" value="4" style="width:50px;">
            <button class="btn-vert" style="margin:0;width:auto;" onclick="creerEntrepriseEtat()">Créer</button>
          </div>
        </div>
      </div>
    </div>`;
  }
}
function couleurCtrl(ctrl) {
  if (ctrl < 35) return "#991b1b";
  if (ctrl < 60) return "#b45309";
  return "#15803d";
}
function choisirDept(code) { deptSelectionne = code; actualiser(); }
function majCalculDept() {
  const nbEco = parseInt(document.getElementById('in-dep-eco')?.value) || 0;
  const nbHop = parseInt(document.getElementById('in-dep-hop')?.value) || 0;
  const el = document.getElementById('live-dep-cout');
  if (el) el.innerText = ((nbEco * 0.5) + (nbHop * 1.5)).toFixed(2);
}
function validerActionsDept(code) {
  const mapCodes = { ou:'ouest', ar:'arti', n:'nord', ne:'nordest', no:'nordouest', ce:'centre', su:'sud', ga:'grandanse', ni:'nippes', se:'sudest', gonave:'gonave', tortue:'tortue', vache:'vache', cayemites:'cayemites', navasse:'navasse' };
  const k = mapCodes[code];
  const nbFadh = parseInt(document.getElementById('in-dep-fadh').value) || 0;
  const nbPnh = parseInt(document.getElementById('in-dep-pnh').value) || 0;
  const nbEco = parseInt(document.getElementById('in-dep-eco').value) || 0;
  const nbHop = parseInt(document.getElementById('in-dep-hop').value) || 0;
  const cout = Math.round(((nbEco * 0.5) + (nbHop * 1.5)) * 100) / 100;
  const totFadh = G.fadh.infanterie + G.fadh.genie + G.fadh.medical + G.fadh.aviation + G.fadh.marine + (G.fadh.civils || 0);
  const baseFadh = totFadh - Object.values(G.fadh.dep).reduce((a, b) => a + b, 0);
  const totPnh = G.pnh.reguliers + G.pnh.elite + G.pnh.polifront + G.pnh.gardecotes + (G.pnh.civils || 0);
  const basePnh = totPnh - Object.values(G.pnh.dep).reduce((a, b) => a + b, 0);
  if (nbFadh > baseFadh) return msg(`❌ Réserve FAd'H insuffisante (${baseFadh} dispo).`, true);
  if (nbPnh > basePnh) return msg(`❌ Réserve PNH insuffisante (${basePnh} dispo).`, true);
  if (cout > G.caisses.travaux) return msg(`❌ Caisse Travaux Publics insuffisante (${G.caisses.travaux.toFixed(1)} Mds HTG dispo).`, true);
  if (nbFadh + nbPnh + nbEco + nbHop === 0) return msg("⚠ Saisissez une quantité.", true);
  G.caisses.travaux = Math.round((G.caisses.travaux - cout) * 10) / 10;
  G.fadh.dep[k] += nbFadh; G.pnh.dep[k] += nbPnh;
  DEPTS_INFO[code].ecoles += nbEco; DEPTS_INFO[code].hopitaux += nbHop;
  G.edu.ecoles_etat += nbEco; G.soc.centres_sante += nbHop; G.nb_chantiers_tp += (nbEco + nbHop);
  if (cout > 0) enregistrerFlux('sortie', `Infrastructures ${DEPTS_INFO[code].nom}`, cout);
  if (nbEco + nbHop > 0) {
    G.dernier_chantier_tp = `${DEPTS_INFO[code].nom} (+${nbEco} Écoles, +${nbHop} Santé)`;
    DEPTS_INFO[code].eco = Math.min(100, DEPTS_INFO[code].eco + (nbEco * 2) + (nbHop * 3));
    propagerTensionDept(code, -(nbEco * 2 + nbHop * 3));
  }
  if (nbFadh + nbPnh > 0) {
    const gainCtrl = Math.max(1, Math.round((nbFadh + nbPnh) / 150));
    DEPTS_INFO[code].ctrl = Math.min(100, DEPTS_INFO[code].ctrl + gainCtrl);
    propagerTensionDept(code, -gainCtrl);
    G.controle = Math.round(Object.values(DEPTS_INFO).reduce((a, d) => a + d.ctrl, 0) / 15);
  }
  msg(`✅ Opérations validées dans <strong>${DEPTS_INFO[code].nom}</strong> (Tension locale : <b>${DEPTS_INFO[code].tension || 60}/100</b> | Coût MTPTC : -${cout.toFixed(2)} Mds HTG).`);
  actualiser();
}
function construireRouteCarte(id) {
  const pr = PROJETS_ROUTES.find(r => r.id === id);
  if (!pr || G.routes_construites.includes(id)) return;
  if (G.caisses.travaux < pr.cout) return msg(`❌ Caisse Travaux Publics insuffisante (${pr.cout} Mds HTG requis).`, true);
  G.caisses.travaux = Math.round((G.caisses.travaux - pr.cout) * 10) / 10;
  G.routes_construites.push(id);
  G.nb_chantiers_tp++; G.dernier_chantier_tp = pr.nom;
  DEPTS_INFO[pr.dept].eco = Math.min(100, DEPTS_INFO[pr.dept].eco + 15);
  propagerTensionDept(pr.dept, -5);
  G.taux_chomage = Math.max(0, Math.round((G.taux_chomage - 0.6) * 10) / 10);
  G.taux_travail = Math.min(100, Math.round((G.taux_travail + 0.6) * 10) / 10);
  enregistrerFlux('sortie', `Construction route : ${pr.nom}`, pr.cout);
  msg(`🛣 Route inaugurée et tracée sur la carte : <strong>${pr.nom}</strong> (-${pr.cout} Mds HTG) !`);
  actualiser();
}
function realiserProjetIle(codeIle, idProj) {
  if (!G.projets_iles) G.projets_iles = [];
  if (G.projets_iles.includes(idProj)) return msg("✅ Ce projet insulaire est déjà réalisé.", true);
  const catalogueIles = {
    gonave_eau:    { cout: 2.2, caisse: 'travaux', nom: "Usine de dessalement & Centrale solaire (La Gonâve)", fn: () => { DEPTS_INFO.gonave.eco += 25; G.legitimite += 5; propagerTensionDept('gonave', -6); } },
    gonave_ferry:  { cout: 1.8, caisse: 'travaux', nom: "Liaison Ferry rapide Anse-à-Galets / Port-au-Prince", fn: () => { DEPTS_INFO.gonave.eco += 20; G.taux_chomage = Math.max(0, G.taux_chomage - 0.3); } },
    tortue_port:   { cout: 2.0, caisse: 'travaux', nom: "Port de cabotage & Base Garde-Côtes (Île de la Tortue)", fn: () => { DEPTS_INFO.tortue.ctrl = Math.min(100, DEPTS_INFO.tortue.ctrl + 25); DEPTS_INFO.tortue.eco += 20; G.controle += 2; propagerTensionDept('tortue', -8); } },
    vache_tour:    { cout: 3.0, caisse: 'travaux', nom: "Complexe Écotouristique & Port Madame Bernard (Île-à-Vache)", fn: () => { DEPTS_INFO.vache.eco += 35; G.tresorerie += 1.5; G.soutien_int += 4; } },
    cayemites_pec: { cout: 1.4, caisse: 'travaux', nom: "Poste PNH, Liaison Pestel & Coopérative de pêche (Cayemites)", fn: () => { DEPTS_INFO.cayemites.ctrl = Math.min(100, DEPTS_INFO.cayemites.ctrl + 20); DEPTS_INFO.cayemites.eco += 25; G.pnh.dep.cayemites += 15; } },
    navasse_souv:  { cout: 1.5, caisse: 'diplomatie', nom: "Station scientifique & Patrouille Garde-Côtes (Île de la Navasse)", fn: () => { DEPTS_INFO.navasse.ctrl = 65; G.legitimite += 8; G.dip.usa = Math.max(0, G.dip.usa - 12); propagerTensionDept('navasse', +5); } }
  };
  const pr = catalogueIles[idProj];
  if (!pr || G.caisses[pr.caisse] < pr.cout) return msg(`❌ Caisse ${pr ? pr.caisse.toUpperCase() : ''} insuffisante (${pr ? pr.cout : 0} Mds HTG requis).`, true);
  G.caisses[pr.caisse] = Math.round((G.caisses[pr.caisse] - pr.cout) * 10) / 10;
  G.projets_iles.push(idProj); G.nb_chantiers_tp++; pr.fn();
  enregistrerFlux('sortie', pr.nom, pr.cout);
  msg(`🏝 <b>PROJET INSULAIRE RÉALISÉ :</b> ${pr.nom} (-${pr.cout} Milliards HTG) !`);
  actualiser();
}
function voirCoordsCarte(e) {
  const svg = document.getElementById('svg-carte-haiti');
  const txt = document.getElementById('info-coords-souris');
  if (!svg || !txt) return;
  const r = svg.getBoundingClientRect();
  txt.innerText = `📍 Position exacte : [${Math.round(((e.clientX - r.left) / r.width) * 640)}, ${Math.round(((e.clientY - r.top) / r.height) * 390)}]`;
}
function renderTerritoire() {
  const mapCodes = { ou:'ouest', ar:'arti', n:'nord', ne:'nordest', no:'nordouest', ce:'centre', su:'sud', ga:'grandanse', ni:'nippes', se:'sudest', gonave:'gonave', tortue:'tortue', vache:'vache', cayemites:'cayemites', navasse:'navasse' };
  const k = mapCodes[deptSelectionne], info = DEPTS_INFO[deptSelectionne];
  const totFadh = G.fadh.infanterie + G.fadh.genie + G.fadh.medical + G.fadh.aviation + G.fadh.marine + (G.fadh.civils || 0);
  const baseFadh = totFadh - Object.values(G.fadh.dep).reduce((a, b) => a + b, 0);
  const totPnh = G.pnh.reguliers + G.pnh.elite + G.pnh.polifront + G.pnh.gardecotes + (G.pnh.civils || 0);
  const basePnh = totPnh - Object.values(G.pnh.dep).reduce((a, b) => a + b, 0);
  const logsHtml = (G.historique || []).map(l => `<div>• ${l}</div>`).join('');
  let boutonsIleHtml = '';
  const faitIle = (id) => (G.projets_iles || []).includes(id);
  if (deptSelectionne === 'gonave') boutonsIleHtml = `<button class="btn-or" style="width:100%;margin-top:6px;" ${faitIle('gonave_eau')?'disabled':''} onclick="realiserProjetIle('gonave','gonave_eau')">💧 ${faitIle('gonave_eau')?'✅':'Construire :'} Dessalement d'eau & Solaire (2.2 Mds HTG MTPTC)</button><button class="btn-or" style="width:100%;margin-top:4px;" ${faitIle('gonave_ferry')?'disabled':''} onclick="realiserProjetIle('gonave','gonave_ferry')">⛴ ${faitIle('gonave_ferry')?'✅':'Lancer :'} Ferry rapide Anse-à-Galets (1.8 Mds HTG MTPTC)</button>`;
  else if (deptSelectionne === 'tortue') boutonsIleHtml = `<button class="btn-or" style="width:100%;margin-top:6px;" ${faitIle('tortue_port')?'disabled':''} onclick="realiserProjetIle('tortue','tortue_port')">⚓ ${faitIle('tortue_port')?'✅':'Construire :'} Port de cabotage & Base Garde-Côtes (2.0 Mds HTG MTPTC)</button>`;
  else if (deptSelectionne === 'vache') boutonsIleHtml = `<button class="btn-or" style="width:100%;margin-top:6px;" ${faitIle('vache_tour')?'disabled':''} onclick="realiserProjetIle('vache','vache_tour')">🌴 ${faitIle('vache_tour')?'✅':'Développer :'} Écotourisme & Port Madame Bernard (3.0 Mds HTG MTPTC)</button>`;
  else if (deptSelectionne === 'cayemites') boutonsIleHtml = `<button class="btn-or" style="width:100%;margin-top:6px;" ${faitIle('cayemites_pec')?'disabled':''} onclick="realiserProjetIle('cayemites','cayemites_pec')">🐟 ${faitIle('cayemites_pec')?'✅':'Créer :'} Poste PNH, Liaison Pestel & Pêche (1.4 Mds HTG MTPTC)</button>`;
  else if (deptSelectionne === 'navasse') boutonsIleHtml = `<button class="btn-or" style="width:100%;margin-top:6px;" ${faitIle('navasse_souv')?'disabled':''} onclick="realiserProjetIle('navasse','navasse_souv')">🇭🇹 ${faitIle('navasse_souv')?'✅':'Déployer :'} Station scientifique & Souveraineté (1.5 Mds Diplomatie | -12% USA)</button>`;
  const boutonsRoutes = PROJETS_ROUTES.map(pr => {
    const fait = G.routes_construites.includes(pr.id);
    return `<button class="btn-vert" ${fait ? 'disabled' : ''} onclick="construireRouteCarte('${pr.id}')">🛣 ${fait ? '✅ Inaugurée : ' : 'Construire : '} ${pr.nom} (${pr.cout} Milliards HTG)</button>`;
  }).join('');
  return `<div class="rapport-box" style="border-left-color:#d4af37;">
    <span><strong>🗺 CARTE GÉOGRAPHIQUE D'HAÏTI (10 DÉPARTEMENTS & 5 ÎLES)</strong> — Caisse MTPTC : <b style="color:#10b981;">${G.caisses.travaux.toFixed(1)} Milliards HTG</b> | Tension Nationale : <b style="color:#fbbf24;">${G.tension}/100</b></span>
  </div>
  <div class="ligne-decisions">
    <div class="decision-card"><div class="decision-titre">Géographie, Îles Cliquables, Routes & Infrastructures</div>
      <svg viewBox="0 0 640 390" style="width:100%; height:auto; background:#0369a1; border-radius:6px; border:1px solid #1e293b;">${typeof genererSvgHorsLigneGeoJson === 'function' ? genererSvgHorsLigneGeoJson() : ''}</svg>
      <div class="legende-carte"><span><b style="color:#15803d;">●</b> ≥60% Contrôle</span><span><b style="color:#b45309;">●</b> 35-59%</span><span><b style="color:#991b1b;">●</b> &lt;35%</span></div>
      <div style="margin-top:8px;">${boutonsRoutes}</div>
    </div>
    <div class="decision-card">
      <div><div class="decision-titre" style="color:#d4af37;">📍 ${info.nom} — Pop : <span style="color:#10b981;">${info.pop}</span></div>
        <div class="decision-desc">• Enjeu : ${info.menace}<br>• Contrôle : <b style="color:#60a5fa;">${info.ctrl}%</b> | Tension locale : <b style="color:#fbbf24;">${info.tension || 60}/100</b> | Éco : <b>${info.eco}%</b><br>• Garnisons : <b style="color:#10b981;">${G.fadh.dep[k]} FAd'H</b> | <b style="color:#60a5fa;">${G.pnh.dep[k]} PNH</b><br>• Bâtiments : <b>${info.ecoles}</b> écoles | <b>${info.hopitaux}</b> hôpitaux</div>
        <table class="mini-tbl">
          <tr><td>🪖 Déployer FAd'H (Base: ${baseFadh}) :</td><td style="text-align:right;"><input type="number" id="in-dep-fadh" min="0" value="0" oninput="majCalculDept()"></td></tr>
          <tr><td>🚓 Déployer PNH (Caserne: ${basePnh}) :</td><td style="text-align:right;"><input type="number" id="in-dep-pnh" min="0" value="0" oninput="majCalculDept()"></td></tr>
          <tr><td>🏫 Écoles Nat. (0.5 Milliards HTG/u) :</td><td style="text-align:right;"><input type="number" id="in-dep-eco" min="0" value="0" oninput="majCalculDept()"></td></tr>
          <tr><td>🏥 Centres Santé (1.5 Milliards HTG/u) :</td><td style="text-align:right;"><input type="number" id="in-dep-hop" min="0" value="0" oninput="majCalculDept()"></td></tr>
        </table></div>
      <div><div style="text-align:center; font-size:0.82em; color:#fbbf24; margin-top:4px;">Coût MTPTC : <strong id="live-dep-cout">0.00</strong> Milliards HTG</div>
        <button class="btn-vert" onclick="validerActionsDept('${deptSelectionne}')">✅ VALIDER DANS CE TERRITOIRE</button>${boutonsIleHtml}</div>
    </div>
  </div>
  <div class="decision-card"><div class="decision-titre" style="color:#94a3b8; font-size:0.9em;">📜 ARCHIVES DU PALAIS (JOURNAL HISTORIQUE)</div><div class="log-box">${logsHtml}</div></div>`;
}
function renderDefense() {
  const totFadh = G.fadh.infanterie + G.fadh.genie + G.fadh.medical + G.fadh.aviation + G.fadh.marine + (G.fadh.civils || 0);
  const depFadh = Object.values(G.fadh.dep).reduce((a, b) => a + b, 0);
  const baseFadh = Math.max(0, totFadh - depFadh);
  const totPnh = G.pnh.reguliers + G.pnh.elite + G.pnh.polifront + G.pnh.gardecotes + (G.pnh.civils || 0);
  const depPnh = Object.values(G.pnh.dep).reduce((a, b) => a + b, 0);
  const basePnh = Math.max(0, totPnh - depPnh);
  const deptsOptions = Object.keys(DEPTS_INFO).map(c => `<option value="${c}">${DEPTS_INFO[c].nom} (Ctrl: ${DEPTS_INFO[c].ctrl}% | Tension: ${DEPTS_INFO[c].tension || 60})</option>`).join('');
  const q = G.files_attente_def || { recrutements: [], livraisons: [], deploiements: [], journal_ops: [] };
  const enCoursHtml = [
    ...q.recrutements.map(r => `<span style="color:#10b981;">🎓 ${r.libelle} (${r.jours}j)</span>`),
    ...q.livraisons.map(l => `<span style="color:#fbbf24;">🚢 ${l.libelle} (${l.jours}j)</span>`),
    ...q.deploiements.map(d => `<span style="color:#38bdf8;">🚛 +${d.qte} ${d.corps.toUpperCase()} ➡ ${DEPTS_INFO[d.code].nom} (${d.jours}j)</span>`)
  ].join(' | ') || "Aucun mouvement en transit";
  let html = `<div class="rapport-box" style="border-left-color:#3b82f6;">
    <div><strong>🛡 DÉFENSE & SÉCURITÉ NATIONALE</strong> — Caisse Défense : <b style="color:#10b981;">${G.caisses.defense.toFixed(1)} Milliards HTG</b> | Caisse MTPTC : <b style="color:#fbbf24;">${G.caisses.travaux.toFixed(1)} Milliards HTG</b> | Contrôle : <b>${G.controle}%</b></div>
    <div style="font-size:0.82em; margin-top:5px; color:#cbd5e1;">⏱ <b>En cours (Temps réel) :</b> ${enCoursHtml}</div>
  </div>
  <div class="sous-onglets">
    <button class="${sousOngletDef==='fadh'?'actif':''}" onclick="sousOngletDef='fadh';actualiser()">🪖 FORCE ARMÉE D'HAÏTI (FAd'H — ${totFadh})</button>
    <button class="${sousOngletDef==='pnh'?'actif':''}" onclick="sousOngletDef='pnh';actualiser()">🚓 POLICE NATIONALE D'HAÏTI (PNH — ${totPnh})</button>
    <button class="${sousOngletDef==='op'?'actif':''}" onclick="sousOngletDef='op';actualiser()">⚔ OPÉRATIONS LOGISTIQUES, PRISONS & DÉTACHEMENTS</button>
  </div>`;
  if (sousOngletDef === 'fadh') {
    const lignesBases = (G.fadh.bases_liste || []).map(b => `<tr>
      <td><small style="color:#60a5fa;">📍 ${b.dept}</small><br><b>${b.nom}</b></td>
      <td style="text-align:right;"><b>${b.hommes}</b> / ${b.cap} pl.<br><button style="padding:2px 6px; font-size:0.75em;" onclick="agrandirBatiment('fadh','${b.id}')">+100 pl (1.2 Mds MTPTC | ${calculerDureeChantier(30,120)}j)</button></td>
    </tr>`).join('');
    html += `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#d4af37;">⭐ 1. ÉTAT-MAJOR FAd'H (FORMATION : 90 JOURS)</div>
        <div class="decision-desc">Arsenal réel : Blindés : <b>${G.fadh.blindes}</b> | Chars : <b>${G.fadh.chars}</b> | Hélicos : <b>${G.fadh.helicopt}</b> | Avions : <b>${G.fadh.avions||0}</b> | Patrouilleurs : <b>${G.fadh.patrouilleurs||1}</b> | Munitions : <b>${G.fadh.munitions}%</b></div>
        <table class="mini-tbl">
          <tr><td>• Infanterie / Terre (${G.fadh.infanterie}) — 0.008 Mds/u :</td><td style="text-align:right;"><input type="number" id="in-fa-inf" min="0" value="0" style="width:60px;" oninput="majCalcDef('fadh')"></td></tr>
          <tr><td>• Génie Militaire (${G.fadh.genie}) — 0.010 Mds/u :</td><td style="text-align:right;"><input type="number" id="in-fa-gen" min="0" value="0" style="width:60px;" oninput="majCalcDef('fadh')"></td></tr>
          <tr><td>• Corps Médical (${G.fadh.medical}) — 0.012 Mds/u :</td><td style="text-align:right;"><input type="number" id="in-fa-med" min="0" value="0" style="width:60px;" oninput="majCalcDef('fadh')"></td></tr>
          <tr><td>• Aviation (${G.fadh.aviation}) & Marine (${G.fadh.marine}) :</td><td style="text-align:right;">Av: <input type="number" id="in-fa-avi" min="0" value="0" style="width:42px;" oninput="majCalcDef('fadh')"> Mar: <input type="number" id="in-fa-mar" min="0" value="0" style="width:42px;" oninput="majCalcDef('fadh')"></td></tr>
          <tr><td>• Civils Admin (${G.fadh.civils||80}) — 0.005 Mds/u :</td><td style="text-align:right;"><input type="number" id="in-fa-civ" min="0" value="0" style="width:60px;" oninput="majCalcDef('fadh')"></td></tr>
        </table>
        <div style="text-align:center; color:#fbbf24; font-size:0.85em;">Coût : <b id="live-fa-cout">0.00</b> Milliards HTG (Délai : 90 jours)</div>
        <button class="btn-vert" onclick="validerDef('fadh')">🎓 LANCER LE RECRUTEMENT (90 JOURS)</button>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#60a5fa;">📍 2. DÉPLOIEMENT FAd'H (DÉLAI SELON MATÉRIEL : ${G.gestion_min?.defense?.log_etat || 50}%)</div>
        <div class="decision-desc">En réserve : <b>${baseFadh}</b> | Déployés : <b>${depFadh}</b> (Logistique : 0.2 Milliards HTG)</div>
        <select id="in-dep-fa-zone" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; padding:5px; margin:5px 0;">${deptsOptions}</select>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span>Soldats à déplacer (Max ${baseFadh}) :</span>
          <input type="number" id="in-dep-fa-qte" min="0" max="${baseFadh}" value="0" style="width:80px;">
        </div>
        <button class="btn-vert" onclick="deployerUnite('fadh')">🚛 ORDONNER LE DÉPLACEMENT (0.2 Mds HTG)</button>
        <div class="decision-titre" style="color:#fbbf24; margin-top:10px;">🎖 3. COMMANDE D'ARSENAL (LIVRAISON : 35 JOURS)</div>
        <table class="mini-tbl">
          <tr><td>🚙 Blindés (1.2 Mds/u) :</td><td><input type="number" id="in-fa-bl" min="0" value="0" oninput="majCalcDef('fadh_mat')"></td><td>🛡 Chars (4.5 Mds/u) :</td><td><input type="number" id="in-fa-ch" min="0" value="0" oninput="majCalcDef('fadh_mat')"></td></tr>
          <tr><td>🚁 Hélicos (3.8 Mds/u) :</td><td><input type="number" id="in-fa-he" min="0" value="0" oninput="majCalcDef('fadh_mat')"></td><td>🚢 Patrouil. (4.0 Mds/u) :</td><td><input type="number" id="in-fa-pat" min="0" value="0" oninput="majCalcDef('fadh_mat')"></td></tr>
          <tr><td>✈ Avions (6.5 Mds/u) :</td><td><input type="number" id="in-fa-avm" min="0" value="0" oninput="majCalcDef('fadh_mat')"></td><td>📦 Munitions +20% (1.5M) :</td><td><input type="number" id="in-fa-mun" min="0" value="0" oninput="majCalcDef('fadh_mat')"></td></tr>
        </table>
        <div style="text-align:center; color:#fbbf24; font-size:0.85em;">Coût : <b id="live-famat-cout">0.00</b> Milliards HTG (Livraison : 35j)</div>
        <button class="btn-vert" onclick="validerDef('fadh_mat')">🚢 COMMANDER L'ARSENAL</button>
      </div>
    </div>
    <div class="decision-card"><div class="decision-titre" style="color:#f43f5e;">🏗 4. BASES MILITAIRES, ACADÉMIE & CASERNES FAd'H (CHANTIERS MTPTC)</div>
      <table class="mini-tbl">${lignesBases}</table>
    </div>`;
  }
else if (sousOngletDef === 'pnh') {
    const lignesBatPnh = (G.pnh.batiments_liste || []).map(b => `<tr>
      <td><small style="color:#60a5fa;">📍 ${b.dept}</small><br><b>${b.nom}</b></td>
      <td style="text-align:right;"><b>${b.hommes}</b> / ${b.cap} pl.<br><button style="padding:2px 6px; font-size:0.75em;" onclick="agrandirBatiment('pnh','${b.id}')">+150 pl (1.5 Mds MTPTC | ${calculerDureeChantier(35,150)}j)</button></td>
    </tr>`).join('');
    const lignesPrisonsPnh = (G.pnh.prisons_liste || []).map(p => `<tr>
      <td><small style="color:#f43f5e;">📍 ${p.dept}</small><br><b>${p.nom}</b> (État : ${p.etat}%)</td>
      <td style="text-align:right;"><b style="color:${p.detenus > p.cap ? '#ef4444' : '#10b981'};">${p.detenus}</b> / <b>${p.cap}</b> pl.<br>
      <button style="padding:2px 6px; font-size:0.75em;" onclick="construireExtensionMtptc('prison','${p.id}')">+400 pl. (1.8 Mds MTPTC | ${calculerDureeChantier(35,180)}j)</button></td>
    </tr>`).join('');
    html += `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#60a5fa;">🚓 1. DIRECTION GÉNÉRALE PNH (ACADÉMIE : 120 JOURS)</div>
        <div class="decision-desc">Matériel réel : Blindés : <b>${G.pnh.blindes}</b> | Pick-ups : <b>${G.pnh.pickups}</b> | Drones : <b>${G.pnh.drones}</b> | Hélicos : <b>${G.pnh.helicopt||0}</b> | Vedettes : <b>${G.pnh.vedettes||3}</b> | Munitions : <b>${G.pnh.munitions||45}%</b></div>
        <table class="mini-tbl">
          <tr><td>• Police Régulière (${G.pnh.reguliers}) — 0.007 Mds/u :</td><td style="text-align:right;"><input type="number" id="in-pn-reg" min="0" value="0" style="width:60px;" oninput="majCalcDef('pnh')"></td></tr>
          <tr><td>• SWAT / UTAG / BOID (${G.pnh.elite}) — 0.011 Mds/u :</td><td style="text-align:right;"><input type="number" id="in-pn-swa" min="0" value="0" style="width:60px;" oninput="majCalcDef('pnh')"></td></tr>
          <tr><td>• PoliFront (${G.pnh.polifront}) — 0.008 Mds/u :</td><td style="text-align:right;"><input type="number" id="in-pn-fro" min="0" value="0" style="width:60px;" oninput="majCalcDef('pnh')"></td></tr>
          <tr><td>• Garde-Côtes (${G.pnh.gardecotes}) — 0.009 Mds/u :</td><td style="text-align:right;"><input type="number" id="in-pn-gar" min="0" value="0" style="width:60px;" oninput="majCalcDef('pnh')"></td></tr>
          <tr><td>• Civils Admin (${G.pnh.civils||980}) — 0.005 Mds/u :</td><td style="text-align:right;"><input type="number" id="in-pn-civ" min="0" value="0" style="width:60px;" oninput="majCalcDef('pnh')"></td></tr>
        </table>
        <div style="text-align:center; color:#fbbf24; font-size:0.85em;">Coût : <b id="live-pn-cout">0.00</b> Milliards HTG (Académie : 120 jours)</div>
        <button class="btn-vert" onclick="validerDef('pnh')">🎓 LANCER PROMOTION ACADÉMIE PNH (120J)</button>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#60a5fa;">📍 2. DÉPLOIEMENT PNH (DÉLAI SELON MATÉRIEL : ${G.gestion_min?.defense?.log_etat || 50}%)</div>
        <div class="decision-desc">En caserne : <b>${basePnh}</b> | Déployés : <b>${depPnh}</b> (Logistique : 0.2 Milliards HTG)</div>
        <select id="in-dep-pn-zone" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; padding:5px; margin:5px 0;">${deptsOptions}</select>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span>Policiers à déplacer (Max ${basePnh}) :</span>
          <input type="number" id="in-dep-pn-qte" min="0" max="${basePnh}" value="0" style="width:80px;">
        </div>
        <button class="btn-vert" onclick="deployerUnite('pnh')">🚛 ORDONNER LE DÉPLACEMENT (0.2 Mds HTG)</button>
        <div class="decision-titre" style="color:#fbbf24; margin-top:10px;">🛡 3. ÉQUIPEMENTS PNH (LIVRAISON : 30 JOURS)</div>
        <table class="mini-tbl">
          <tr><td>🚙 Blindés (1.0 Mds/u) :</td><td><input type="number" id="in-pn-bl" min="0" value="0" oninput="majCalcDef('pnh_mat')"></td><td>🚓 Pick-ups (0.15 Mds/u) :</td><td><input type="number" id="in-pn-pi" min="0" value="0" oninput="majCalcDef('pnh_mat')"></td></tr>
          <tr><td>🛸 Drones (0.20 Mds/u) :</td><td><input type="number" id="in-pn-dr" min="0" value="0" oninput="majCalcDef('pnh_mat')"></td><td>🚤 Vedettes (2.5 Mds/u) :</td><td><input type="number" id="in-pn-ved" min="0" value="0" oninput="majCalcDef('pnh_mat')"></td></tr>
          <tr><td>🚁 Hélico (3.5 Mds/u) :</td><td><input type="number" id="in-pn-he" min="0" value="0" oninput="majCalcDef('pnh_mat')"></td><td>📦 Munitions +20% (1.2M) :</td><td><input type="number" id="in-pn-mun" min="0" value="0" oninput="majCalcDef('pnh_mat')"></td></tr>
        </table>
        <div style="text-align:center; color:#fbbf24; font-size:0.85em;">Coût : <b id="live-pnmat-cout">0.00</b> Milliards HTG (Livraison : 30j)</div>
        <button class="btn-vert" onclick="validerDef('pnh_mat')">🚢 COMMANDER LES ÉQUIPEMENTS</button>
      </div>
    </div>
    <div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#f43f5e;">🏛 4A. ACADÉMIE PNH, DIRECTIONS & COMMISSARIATS (VIA MTPTC)</div>
        <table class="mini-tbl">${lignesBatPnh}</table>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#ef4444;">⛓ 4B. PRISONS CIVILES RÉELLES D'HAÏTI (CAPACITÉS & SURPOPULATION)</div>
        <div class="decision-desc">Total carcéral national : <b>${G.pnh.detenus} détenus</b> / <b>${G.pnh.cap_prisons} places</b> — Agrandissez les centres via le MTPTC (180 ouvriers/chantier) :</div>
        <table class="mini-tbl">${lignesPrisonsPnh}</table>
      </div>
    </div>`;
  }  else {
    const journalOps = (q.journal_ops || []).slice(0, 8).map(j => `<div>• ${j}</div>`).join('');
    const optsPris = (G.pnh.prisons_liste || []).map(p => `<option value="${p.id}">${p.nom} (${p.detenus}/${p.cap} pl.)</option>`).join('');
    const optsBases = (G.fadh.bases_liste || []).map(b => `<option value="${b.id}">🪖 Base FAd'H : ${b.nom} (${b.hommes}/${b.cap})</option>`).join('');
    const optsComm = (G.pnh.batiments_liste || []).map(b => `<option value="${b.id}">🚓 PNH : ${b.nom} (${b.hommes}/${b.cap})</option>`).join('');
    const optsMin = ['finances','travaux','agriculture','education','social','diplomatie','justice'].map(m => `<option value="min_${m}">🏛 Sécurité Ministère : ${m.toUpperCase()} (${G.detachements_min[m].fadh} FAd'H / ${G.detachements_min[m].pnh} PNH)</option>`).join('');
    html += `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#ef4444;">⚔ PLANIFIER UNE OPÉRATION (RÉUSSITE / ÉCHEC SELON LOGISTIQUE)</div>
        <div class="decision-desc">La réussite dépend des <b>effectifs</b>, des <b>munitions</b>, du <b>matériel</b>, de la <b>durée</b> et de la <b>sécurité de la zone</b> :</div>
        <select id="in-op-zone" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; padding:5px; margin:4px 0;">${deptsOptions}</select>
        <div style="display:flex; gap:6px; margin-bottom:6px; font-size:0.83em;">
          <span>Durée (j) : <input type="number" id="in-op-duree" min="3" max="30" value="10" style="width:55px;"></span>
          <span>Munitions (%) : <input type="number" id="in-op-mun" min="5" max="40" value="15" style="width:55px;"></span>
        </div>
        <button class="btn-vert" onclick="lancerOpOuverte('patrouille')">🚓 1. Patrouille & Sécurisation d'Axes (1.2 Mds HTG | Req: 200 hommes)</button>
        <button class="btn-vert" onclick="lancerOpOuverte('assaut')">🔥 2. Assaut Conjoint FAd'H + PNH (3.5 Mds HTG | Req: 800 hommes & 4 Blindés)</button>
        <button class="btn-or" style="width:100%; margin-top:5px;" onclick="lancerOpOuverte('douane')">⚓ 3. Opération PoliFront / Garde-Côtes (1.5 Mds HTG | +Recettes Douanes)</button>
        <button style="width:100%; margin-top:5px;" onclick="lancerOpOuverte('drone')">🛸 4. Frappe Ciblée par Drones SWAT (0.8 Mds HTG | Req: 2 Drones)</button>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#94a3b8;">📜 JOURNAL DES OPÉRATIONS MILITAIRES & POLICIÈRES</div>
        <div class="log-box" style="max-height:220px;">${journalOps}</div>
      </div>
    </div>
    <div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#f43f5e;">⛓ TRANSFERT DE DÉTENUS ENTRE PRISONS (DAP / FOURGONS JUSTICE)</div>
        <div class="decision-desc">Déchargez les prisons surpeuplées (Fourgons Justice dispo : <b>${G.gestion_min?.justice?.spe_qte || 0}</b>) :</div>
        <select id="in-pris-src" style="width:100%;background:#1e293b;color:#fff;border:1px solid #475569;padding:5px;margin-bottom:5px;">${optsPris}</select>
        <select id="in-pris-dst" style="width:100%;background:#1e293b;color:#fff;border:1px solid #475569;padding:5px;margin-bottom:5px;">${optsPris}</select>
        <div style="display:flex;gap:6px;"><input type="number" id="in-pris-qte" min="20" step="20" value="100" style="width:80px;"><button class="btn-vert" style="margin:0;" onclick="transfererDetenus()">🚛 Transférer les détenus</button></div>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#60a5fa;">🛡 AFFECTATION & DÉTACHEMENT VERS BASES, COMMISSARIATS OU MINISTÈRES</div>
        <div style="display:flex;gap:6px;margin-bottom:5px;">
          <select id="in-det-corps" style="background:#1e293b;color:#fff;border:1px solid #475569;padding:5px;"><option value="fadh">🪖 FAd'H</option><option value="pnh">🚓 PNH</option></select>
          <input type="number" id="in-det-qte" min="10" step="10" value="50" style="width:80px;">
        </div>
        <select id="in-det-cible" style="width:100%;background:#1e293b;color:#fff;border:1px solid #475569;padding:5px;margin-bottom:6px;">${optsBases}${optsComm}${optsMin}</select>
        <button class="btn-vert" onclick="detacherPersonnelSecurite()">✅ AFFECTER / DÉTACHER L'ESCOUADE</button>
      </div>
    </div>`;
  }
  return html;
}
function majCalcDef(type) {
  const val = (id) => parseInt(document.getElementById(id)?.value) || 0;
  if (type === 'fadh') document.getElementById('live-fa-cout').innerText = ((val('in-fa-inf')*0.008)+(val('in-fa-gen')*0.010)+(val('in-fa-med')*0.012)+(val('in-fa-avi')*0.015)+(val('in-fa-mar')*0.015)+(val('in-fa-civ')*0.005)).toFixed(2);
  else if (type === 'fadh_mat') document.getElementById('live-famat-cout').innerText = ((val('in-fa-bl')*1.2)+(val('in-fa-ch')*4.5)+(val('in-fa-he')*3.8)+(val('in-fa-avm')*6.5)+(val('in-fa-pat')*4.0)+(val('in-fa-mun')*1.5)).toFixed(2);
  else if (type === 'pnh') document.getElementById('live-pn-cout').innerText = ((val('in-pn-reg')*0.007)+(val('in-pn-swa')*0.011)+(val('in-pn-fro')*0.008)+(val('in-pn-gar')*0.009)+(val('in-pn-civ')*0.005)).toFixed(2);
  else if (type === 'pnh_mat') document.getElementById('live-pnmat-cout').innerText = ((val('in-pn-bl')*1.0)+(val('in-pn-pi')*0.15)+(val('in-pn-dr')*0.20)+(val('in-pn-he')*3.5)+(val('in-pn-ved')*2.5)+(val('in-pn-mun')*1.2)).toFixed(2);
}
function agrandirBatiment(corps, id) {
  if (corps === 'fadh') {
    if (G.caisses.travaux < 1.2) return msg("❌ Caisse MTPTC insuffisante (1.2 Milliards HTG).", true);
    const b = G.fadh.bases_liste.find(x => x.id === id); if (!b) return;
    const d = calculerDureeChantier(30, 120);
    G.caisses.travaux = Math.round((G.caisses.travaux - 1.2)*10)/10;
    enregistrerFlux('sortie', `Extension MTPTC base FAd'H : ${b.nom}`, 1.2);
    G.files_ministeres.travaux.push({ libelle: `Extension ${b.nom} (+100 pl.)`, jours: d, appliquer: () => { b.cap += 100; G.nb_chantiers_tp++; } });
    msg(`🏗 Chantier MTPTC lancé : <b>${b.nom}</b> (+100 places | 120 ouvriers | Durée : <b>${d} jours</b>).`);
  } else if (corps === 'pnh') {
    if (G.caisses.travaux < 1.5) return msg("❌ Caisse MTPTC insuffisante (1.5 Milliards HTG).", true);
    const b = G.pnh.batiments_liste.find(x => x.id === id); if (!b) return;
    const d = calculerDureeChantier(35, 150);
    G.caisses.travaux = Math.round((G.caisses.travaux - 1.5)*10)/10;
    enregistrerFlux('sortie', `Extension MTPTC PNH : ${b.nom}`, 1.5);
    G.files_ministeres.travaux.push({ libelle: `Extension ${b.nom} (+150 pl.)`, jours: d, appliquer: () => { b.cap += 150; G.nb_chantiers_tp++; } });
    msg(`🏗 Chantier MTPTC lancé : <b>${b.nom}</b> (+150 places | 150 ouvriers | Durée : <b>${d} jours</b>).`);
  }
  actualiser();
}

function deployerUnite(corps) {
  const mapCodes = { ou:'ouest', ar:'arti', n:'nord', ne:'nordest', no:'nordouest', ce:'centre', su:'sud', ga:'grandanse', ni:'nippes', se:'sudest', gonave:'gonave', tortue:'tortue', vache:'vache', cayemites:'cayemites', navasse:'navasse' };
  const code = document.getElementById(corps === 'fadh' ? 'in-dep-fa-zone' : 'in-dep-pn-zone').value;
  const qte = parseInt(document.getElementById(corps === 'fadh' ? 'in-dep-fa-qte' : 'in-dep-pn-qte').value) || 0;
  const k = mapCodes[code];
  if (qte <= 0) return msg("⚠ Saisissez un effectif à déplacer.", true);
  if (G.caisses.defense < 0.2) return msg("❌ Caisse Défense insuffisante (0.2 Milliards HTG).", true);
  const tot = corps === 'fadh' ? (G.fadh.infanterie + G.fadh.genie + G.fadh.medical + G.fadh.aviation + G.fadh.marine + (G.fadh.civils || 0)) : (G.pnh.reguliers + G.pnh.elite + G.pnh.polifront + G.pnh.gardecotes + (G.pnh.civils || 0));
  const dispo = tot - Object.values(corps === 'fadh' ? G.fadh.dep : G.pnh.dep).reduce((a, b) => a + b, 0);
  if (qte > dispo) return msg(`❌ Effectif disponible insuffisant (${dispo} dispo).`, true);
  const baseDist = ['ou', 'ar', 'ce'].includes(code) ? 2 : (['gonave', 'tortue', 'vache', 'cayemites', 'navasse'].includes(code) ? 6 : 4);
  const etatMat = G.gestion_min?.defense?.log_etat || 50;
  const delai = Math.max(2, Math.round((baseDist + Math.ceil(qte / 300)) * (140 - etatMat) / 100));
  G.caisses.defense = Math.round((G.caisses.defense - 0.2) * 10) / 10;
  G.files_attente_def.deploiements.push({ corps, code, k, qte, jours: delai });
  enregistrerFlux('sortie', `Déploiement ${corps.toUpperCase()} (${DEPTS_INFO[code].nom})`, 0.2);
  msg(`🚛 Convoi en route : +<b>${qte}</b> ${corps.toUpperCase()} vers <b>${DEPTS_INFO[code].nom}</b> (Trajet selon matériel ${etatMat}% : <b>${delai} jours</b>).`);
  actualiser();
}

function validerDef(type) {
  const val = (id) => parseInt(document.getElementById(id)?.value) || 0;
  if (type === 'fadh') {
    const inf = val('in-fa-inf'), gen = val('in-fa-gen'), med = val('in-fa-med'), avi = val('in-fa-avi'), mar = val('in-fa-mar'), civ = val('in-fa-civ');
    const tot = inf + gen + med + avi + mar + civ, cout = Math.round(((inf*0.008)+(gen*0.010)+(med*0.012)+(avi*0.015)+(mar*0.015)+(civ*0.005))*100)/100;
    if (tot === 0 || G.caisses.defense < cout) return msg("❌ Effectif nul ou Caisse Défense insuffisante.", true);
    G.caisses.defense = Math.round((G.caisses.defense - cout)*10)/10;
    G.files_attente_def.recrutements.push({ libelle: `+${tot} recrues FAd'H`, jours: 90, appliquer: () => { G.fadh.infanterie += inf; G.fadh.genie += gen; G.fadh.medical += med; G.fadh.aviation += avi; G.fadh.marine += mar; G.fadh.civils = (G.fadh.civils||80)+civ; } });
    enregistrerFlux('sortie', `Formation FAd'H (+${tot}, 90j)`, cout);
    msg(`🎓 Formation lancée : +${tot} recrues FAd'H (Diplôme dans 90 jours — visible dans le Briefing).`);
  } else if (type === 'fadh_mat') {
    const bl = val('in-fa-bl'), ch = val('in-fa-ch'), he = val('in-fa-he'), avm = val('in-fa-avm'), pat = val('in-fa-pat'), mun = val('in-fa-mun');
    const cout = Math.round(((bl*1.2)+(ch*4.5)+(he*3.8)+(avm*6.5)+(pat*4.0)+(mun*1.5))*100)/100;
    if (bl+ch+he+avm+pat+mun === 0 || G.caisses.defense < cout) return msg("❌ Quantité nulle ou Caisse Défense insuffisante.", true);
    G.caisses.defense = Math.round((G.caisses.defense - cout)*10)/10;
    G.files_attente_def.livraisons.push({ libelle: `Arsenal FAd'H`, jours: 35, appliquer: () => { G.fadh.blindes += bl; G.fadh.chars += ch; G.fadh.helicopt += he; G.fadh.avions = (G.fadh.avions||0)+avm; G.fadh.patrouilleurs = (G.fadh.patrouilleurs||1)+pat; G.fadh.munitions = Math.min(100, G.fadh.munitions+(mun*20)); G.nb_blindes += bl; } });
    enregistrerFlux('sortie', `Commande Arsenal FAd'H (35j)`, cout);
    msg(`🚢 Arsenal FAd'H commandé (Livraison dans 35 jours).`);
  }
  validerDefPnhSuite(type);
}
function validerDefPnhSuite(type) {
  const val = (id) => parseInt(document.getElementById(id)?.value) || 0;
  if (type === 'pnh') {
    const reg = val('in-pn-reg'), swa = val('in-pn-swa'), fro = val('in-pn-fro'), gar = val('in-pn-gar'), civ = val('in-pn-civ');
    const tot = reg + swa + fro + gar + civ, cout = Math.round(((reg*0.007)+(swa*0.011)+(fro*0.008)+(gar*0.009)+(civ*0.005))*100)/100;
    if (tot === 0 || G.caisses.defense < cout) return msg("❌ Effectif nul ou Caisse Défense insuffisante.", true);
    G.caisses.defense = Math.round((G.caisses.defense - cout)*10)/10;
    G.files_attente_def.recrutements.push({ libelle: `+${tot} cadets PNH`, jours: 120, appliquer: () => { G.pnh.reguliers += reg; G.pnh.elite += swa; G.pnh.polifront += fro; G.pnh.gardecotes += gar; G.pnh.civils = (G.pnh.civils||980)+civ; } });
    enregistrerFlux('sortie', `Promotion Académie PNH (+${tot}, 120j)`, cout);
    msg(`🎓 Académie PNH : +${tot} cadets en formation (Graduation dans 120 jours).`);
  } else if (type === 'pnh_mat') {
    const bl = val('in-pn-bl'), pi = val('in-pn-pi'), dr = val('in-pn-dr'), he = val('in-pn-he'), ved = val('in-pn-ved'), mun = val('in-pn-mun');
    const cout = Math.round(((bl*1.0)+(pi*0.15)+(dr*0.20)+(he*3.5)+(ved*2.5)+(mun*1.2))*100)/100;
    if (bl+pi+dr+he+ved+mun === 0 || G.caisses.defense < cout) return msg("❌ Quantité nulle ou Caisse Défense insuffisante.", true);
    G.caisses.defense = Math.round((G.caisses.defense - cout)*10)/10;
    G.files_attente_def.livraisons.push({ libelle: `Équipements PNH`, jours: 30, appliquer: () => { G.pnh.blindes += bl; G.pnh.pickups += pi; G.pnh.drones += dr; G.pnh.helicopt = (G.pnh.helicopt||0)+he; G.pnh.vedettes = (G.pnh.vedettes||3)+ved; G.pnh.munitions = Math.min(100, (G.pnh.munitions||45)+(mun*20)); G.nb_blindes += bl; } });
    enregistrerFlux('sortie', `Commande Équipements PNH (30j)`, cout);
    msg(`🚢 Équipements PNH commandés (Livraison dans 30 jours).`);
  }
  actualiser();
}

function lancerOpOuverte(mode) {
  const mapCodes = { ou:'ouest', ar:'arti', n:'nord', ne:'nordest', no:'nordouest', ce:'centre', su:'sud', ga:'grandanse', ni:'nippes', se:'sudest', gonave:'gonave', tortue:'tortue', vache:'vache', cayemites:'cayemites', navasse:'navasse' };
  const code = document.getElementById('in-op-zone').value, k = mapCodes[code];
  const duree = Math.max(3, parseInt(document.getElementById('in-op-duree')?.value) || 10);
  const munReq = Math.max(5, parseInt(document.getElementById('in-op-mun')?.value) || 15);
  const forcesZone = G.fadh.dep[k] + G.pnh.dep[k], blindesTot = G.fadh.blindes + G.pnh.blindes;
  const couts = { patrouille: 1.2, assaut: 3.5, douane: 1.5, drone: 0.8 }, reqH = { patrouille: 200, assaut: 800, douane: 150, drone: 50 };
  if (G.caisses.defense < couts[mode] || forcesZone < reqH[mode]) return msg(`⚠ Requiert ${couts[mode]} Mds HTG et ${reqH[mode]} hommes déployés dans ${DEPTS_INFO[code].nom}.`, true);
  if (mode === 'assaut' && blindesTot < 4) return msg("⚠ Requiert au moins 4 blindés opérationnels.", true);
  if (mode === 'drone' && G.pnh.drones < 2) return msg("⚠ Requiert au moins 2 drones PNH.", true);
  if (G.fadh.munitions < munReq) return msg(`❌ Munitions insuffisantes (${munReq}% requis, actuel : ${G.fadh.munitions}%).`, true);

  G.caisses.defense = Math.round((G.caisses.defense - couts[mode])*10)/10;
  G.fadh.munitions = Math.max(0, G.fadh.munitions - munReq);
  const etatMat = G.gestion_min?.defense?.spe_etat || 50;
  let proba = Math.min(95, Math.max(15, Math.round((forcesZone / 25) + (munReq * 0.9) + (duree * 0.6) + (DEPTS_INFO[code].ctrl * 0.35) + (etatMat * 0.25) - 20)));
  const reussite = (Math.random() * 100) <= proba;

  G.files_ministeres.defense.push({
    libelle: `Opération ${mode.toUpperCase()} (${DEPTS_INFO[code].nom})`, jours: duree,
    appliquer: () => {
      if (reussite) {
        const gCtrl = mode === 'assaut' ? 14 : (mode === 'patrouille' ? 5 : 4);
        DEPTS_INFO[code].ctrl = Math.min(100, DEPTS_INFO[code].ctrl + gCtrl);
        propagerTensionDept(code, -gCtrl);
        if (mode === 'douane') G.tresorerie = Math.round((G.tresorerie + 1.8)*10)/10;
        G.files_attente_def.journal_ops.unshift(`J${G.jour_total} : 🏆 SUCCÈS ${mode.toUpperCase()} dans ${DEPTS_INFO[code].nom} (Proba ${proba}% | +${gCtrl}% Ctrl)`);
      } else {
        const pertes = Math.max(12, Math.round(forcesZone * 0.05));
        G.fadh.dep[k] = Math.max(0, G.fadh.dep[k] - Math.floor(pertes / 2));
        G.pnh.dep[k] = Math.max(0, G.pnh.dep[k] - Math.ceil(pertes / 2));
        DEPTS_INFO[code].popNum = Math.max(0, DEPTS_INFO[code].popNum - (pertes / 1000000));
        DEPTS_INFO[code].ctrl = Math.max(5, DEPTS_INFO[code].ctrl - 4);
        propagerTensionDept(code, +7);
        G.files_attente_def.journal_ops.unshift(`J${G.jour_total} : 💥 ÉCHEC ${mode.toUpperCase()} dans ${DEPTS_INFO[code].nom} (-${pertes} agents, -4% Ctrl)`);
      }
      G.controle = Math.round(Object.values(DEPTS_INFO).reduce((a, d) => a + d.ctrl, 0) / 15);
    }
  });
  msg(`🚁 Opération <b>${mode.toUpperCase()}</b> lancée dans ${DEPTS_INFO[code].nom} (Durée : <b>${duree}j</b> | Probabilité de succès : <b>${proba}%</b>).`);
  actualiser();
}
function transfererDetenus() {
  const srcId = document.getElementById('in-pris-src')?.value;
  const dstId = document.getElementById('in-pris-dst')?.value;
  const qte = parseInt(document.getElementById('in-pris-qte')?.value) || 0;
  if (!srcId || !dstId || srcId === dstId || qte <= 0) return msg("⚠ Choisissez deux prisons différentes et un nombre valide.", true);
  const src = G.pnh.prisons_liste.find(x => x.id === srcId);
  const dst = G.pnh.prisons_liste.find(x => x.id === dstId);
  if (!src || !dst || src.detenus < qte) return msg("❌ Nombre de détenus insuffisant dans la prison d'origine.", true);
  if ((G.gestion_min?.justice?.spe_qte || 0) < 2) return msg("❌ Fourgons cellulaires insuffisants au garage Justice.", true);
  src.detenus -= qte; dst.detenus += qte; G.tension = Math.max(0, G.tension - 2);
  enregistrerFlux('sortie', `Transfert carcéral : ${qte} détenus (${src.nom} ➡ ${dst.nom})`, 0.1);
  msg(`⛓ <b>TRANSFERT CARCÉRAL RÉUSSI :</b> <b>${qte}</b> détenus transférés de <b>${src.nom}</b> vers <b>${dst.nom}</b> (-2 Tension).`);
  actualiser();
}
function detacherPersonnelSecurite() {
  const corps = document.getElementById('in-det-corps')?.value;
  const cible = document.getElementById('in-det-cible')?.value;
  const qte = parseInt(document.getElementById('in-det-qte')?.value) || 0;
  if (!corps || !cible || qte <= 0) return msg("⚠ Choisissez un corps, une destination et un effectif.", true);
  if (cible.startsWith('min_')) {
    const minKey = cible.replace('min_', '');
    if (!G.detachements_min[minKey]) return;
    G.detachements_min[minKey][corps] += qte; G.controle = Math.min(100, G.controle + 1);
    msg(`🛡 <b>DÉTACHEMENT MINISTÉRIEL :</b> +<b>${qte}</b> agents ${corps.toUpperCase()} détachés à <b>${minKey.toUpperCase()}</b> (+1% Contrôle).`);
  } else if (corps === 'fadh') {
    const base = G.fadh.bases_liste.find(x => x.id === cible);
    if (!base || base.hommes + qte > base.cap) return msg(`❌ Capacité atteinte (${base ? base.hommes + '/' + base.cap : ''}). Agrandissez via MTPTC !`, true);
    base.hommes += qte;
    msg(`🪖 <b>AFFECTATION BASE FAd'H :</b> +<b>${qte}</b> militaires affectés à <b>${base.nom}</b>.`);
  } else {
    const bat = G.pnh.batiments_liste.find(x => x.id === cible);
    if (!bat || bat.hommes + qte > bat.cap) return msg(`❌ Capacité atteinte (${bat ? bat.hommes + '/' + bat.cap : ''}). Agrandissez via MTPTC !`, true);
    bat.hommes += qte;
    msg(`🚓 <b>AFFECTATION PNH :</b> +<b>${qte}</b> policiers affectés à <b>${bat.nom}</b>.`);
  }
  actualiser();
}
function modifierPersonnelMin(min, sens) {
  const gm = G.gestion_min?.[min];
  if (!gm) return;
  const qte = parseInt(document.getElementById('in-rh-' + min)?.value) || 0;
  if (qte <= 0) return msg("⚠ Entrez un effectif valide.", true);
  const caisseMin = min === 'sport' ? 'education' : min;
  if (sens === 'add') {
    const cout = Math.round((qte * (gm.salaire_moy || 0.002)) * 100) / 100;
    if (gm.personnel + qte > gm.cap_personnel) return msg(`❌ Capacité d'accueil atteinte (${gm.personnel}/${gm.cap_personnel}). Construisez via MTPTC !`, true);
    if (G.caisses[caisseMin] < cout) return msg(`❌ Caisse ${caisseMin.toUpperCase()} insuffisante (${cout} Mds HTG).`, true);
    G.caisses[caisseMin] = Math.round((G.caisses[caisseMin] - cout) * 100) / 100;
    gm.personnel += qte;
    const impact = Math.min(1.5, Math.round((qte / 800) * 10) / 10);
    G.taux_chomage = Math.max(0, Math.round((G.taux_chomage - impact) * 10) / 10);
    G.taux_travail = Math.min(100, Math.round((G.taux_travail + impact) * 10) / 10);
    enregistrerFlux('sortie', `Recrutement +${qte} agents (${min.toUpperCase()})`, cout);
    msg(`👔 +<b>${qte}</b> agents recrutés dans <b>${min.toUpperCase()}</b> (-${cout} Mds HTG | Chômage : <b>${G.taux_chomage.toFixed(1)}%</b>).`);
  } else {
    if (gm.personnel - qte < 50) return msg("❌ Effectif minimum vital requis.", true);
    gm.personnel -= qte; G.tension = Math.min(100, G.tension + 3);
    G.taux_chomage = Math.min(95, Math.round((G.taux_chomage + 0.3) * 10) / 10);
    G.taux_travail = Math.max(5, Math.round((G.taux_travail - 0.3) * 10) / 10);
    msg(`⚠️ <b>${qte}</b> agents licenciés dans <b>${min.toUpperCase()}</b> (+3 Tension).`, true);
  }
  actualiser();
}
function gererVehiculeMin(min, cat, action) {
  const gm = G.gestion_min?.[min];
  if (!gm) return;
  const caisseMin = min === 'sport' ? 'education' : min;
  const isLog = (cat === 'log');
  const qte = isLog ? gm.log_qte : gm.spe_qte, etat = isLog ? gm.log_etat : gm.spe_etat;
  const prixNeuf = isLog ? gm.log_prix : gm.spe_prix, nomVeh = isLog ? gm.log_nom : gm.spe_nom;
  if (action === 'reparer') {
    const cout = Math.max(0.15, Math.round((qte * prixNeuf * 0.22) * 100) / 100);
    if (G.caisses[caisseMin] < cout) return msg(`❌ Caisse ${caisseMin.toUpperCase()} insuffisante (${cout} Mds HTG).`, true);
    G.caisses[caisseMin] = Math.round((G.caisses[caisseMin] - cout) * 10) / 10;
    if (isLog) gm.log_etat = 100; else gm.spe_etat = 100;
    enregistrerFlux('sortie', `Garage ${min.toUpperCase()} : Réparation ${nomVeh}`, cout);
    msg(`🔧 <b>GARAGE (${min.toUpperCase()}) :</b> ${nomVeh} remis à neuf (<b>100%</b>) (-${cout} Mds HTG).`);
  } else if (action === 'vendre') {
    if (qte <= 2) return msg("❌ Vous devez conserver au moins 2 véhicules opérationnels.", true);
    const nbVente = Math.min(4, qte - 2);
    const gain = Math.max(0.08, Math.round((nbVente * prixNeuf * (etat / 100) * 0.6) * 100) / 100);
    if (isLog) gm.log_qte -= nbVente; else gm.spe_qte -= nbVente;
    G.caisses[caisseMin] = Math.round((G.caisses[caisseMin] + gain) * 10) / 10;
    enregistrerFlux('entree', `Garage ${min.toUpperCase()} : Vente usagés (${nbVente})`, gain);
    msg(`💵 <b>VENTE D'OCCASION :</b> ${nbVente} ${nomVeh} vendus (+<b>${gain} Mds HTG</b>).`);
  } else if (action === 'acheter') {
    const nbAchat = 4, cout = Math.round((nbAchat * prixNeuf) * 100) / 100;
    if (G.caisses[caisseMin] < cout) return msg(`❌ Caisse ${caisseMin.toUpperCase()} insuffisante (${cout} Mds HTG).`, true);
    G.caisses[caisseMin] = Math.round((G.caisses[caisseMin] - cout) * 10) / 10;
    enregistrerFlux('sortie', `Garage ${min.toUpperCase()} : Achat +${nbAchat} neufs`, cout);
    G.files_ministeres[caisseMin].push({ libelle: `+${nbAchat} ${nomVeh} neufs`, jours: 20, appliquer: () => { if (isLog) { gm.log_qte += nbAchat; gm.log_etat = Math.min(100, gm.log_etat + 15); } else { gm.spe_qte += nbAchat; gm.spe_etat = Math.min(100, gm.spe_etat + 15); } } });
    msg(`🚚 <b>COMMANDE GARAGE :</b> +${nbAchat} ${nomVeh} (-${cout} Mds HTG | Livraison 20j).`);
  }
  actualiser();
}

function renderGestionRhEtParc(min, couleur = "#60a5fa") {
  const gm = G.gestion_min?.[min];
  if (!gm) return '';
  const det = G.detachements_min?.[min];
  const detTxt = det ? ` | Sécurité détachée : <b style="color:#60a5fa;">${det.fadh} FAd'H & ${det.pnh} PNH</b>` : '';
  return `<div class="ligne-decisions" style="margin-top:10px;">
    <div class="decision-card"><div class="decision-titre" style="color:${couleur};">👔 EFFECTIFS & POSTES OCCUPÉS (${min.toUpperCase()})</div>
      <div class="decision-desc">• Postes occupés : <b style="color:#10b981;">${gm.personnel.toLocaleString()}</b> / <b>${gm.cap_personnel.toLocaleString()}</b> places${detTxt}<br>• Salaire d'intégration : <b>${gm.salaire_moy} Mds HTG</b> / agent</div>
      <div style="display:flex; gap:6px; align-items:center;">
        <input type="number" id="in-rh-${min}" min="10" step="10" value="100" style="width:75px;">
        <button class="btn-vert" style="margin:0;" onclick="modifierPersonnelMin('${min}','add')">➕ Recruter</button>
        <button style="margin:0; background:#7f1d1d; border-color:#ef4444;" onclick="modifierPersonnelMin('${min}','sub')">➖ Licencier</button>
      </div>
    </div>
    <div class="decision-card" style="border-color:#d97706;"><div class="decision-titre" style="color:#fbbf24;">🚙 GARAGE & FLOTTE LOGISTIQUE (${min.toUpperCase()})</div>
      <table class="mini-tbl">
        <tr><td>• ${gm.log_nom} : <b>${gm.log_qte}</b> (État : <b style="color:${gm.log_etat<35?'#ef4444':'#10b981'};">${gm.log_etat}%</b>)</td>
        <td style="text-align:right;"><button onclick="gererVehiculeMin('${min}','log','reparer')">🔧 Réparer</button> <button onclick="gererVehiculeMin('${min}','log','vendre')">💵 Vendre</button> <button class="btn-vert" style="width:auto;margin:0;padding:3px 6px;" onclick="gererVehiculeMin('${min}','log','acheter')">+4 Neufs</button></td></tr>
        <tr><td>• ${gm.spe_nom} : <b>${gm.spe_qte}</b> (État : <b style="color:${gm.spe_etat<35?'#ef4444':'#10b981'};">${gm.spe_etat}%</b>)</td>
        <td style="text-align:right;"><button onclick="gererVehiculeMin('${min}','spe','reparer')">🔧 Réparer</button> <button onclick="gererVehiculeMin('${min}','spe','vendre')">💵 Vendre</button> <button class="btn-vert" style="width:auto;margin:0;padding:3px 6px;" onclick="gererVehiculeMin('${min}','spe','acheter')">+4 Neufs</button></td></tr>
      </table>
    </div>
  </div>`;
}
function renderTravaux() {
  const q = (G.files_ministeres?.travaux || []).map(x => `⏳ ${x.libelle} (${x.jours}j)`).join(' | ') || "Aucun chantier lourd en cours";
  const deptsOpt = Object.keys(DEPTS_INFO).map(c => `<option value="${c}">${DEPTS_INFO[c].nom} (Éco: ${DEPTS_INFO[c].eco}%)</option>`).join('');
  const loyersTot = Math.round(G.sieges_ministeres.reduce((a, s) => a + s.loyerTrim, 0) * 100) / 100;
  let navTp = `<div class="rapport-box" style="border-left-color:#f59e0b;">
    <div><strong>🏗 MINISTÈRE DES TRAVAUX PUBLICS (MTPTC — CENTRALISATION DES CONSTRUCTIONS)</strong> — Caisse MTPTC : <b style="color:#10b981;">${G.caisses.travaux.toFixed(1)} Mds HTG</b> | Chantiers livrés : <b>${G.nb_chantiers_tp}</b> | Loyers État : <b style="color:#ef4444;">-${loyersTot} Mds/trim</b> | Circulation : <b>${G.circulation.indice}%</b></div>
    <div style="font-size:0.82em; margin-top:4px; color:#cbd5e1;">⏱ <b>Chantiers actifs (Ouvriers MTPTC : ${G.gestion_min?.travaux?.personnel || 3000} | Engins : ${G.gestion_min?.travaux?.spe_etat || 55}%) :</b> ${q}</div>
  </div>
  <div class="sous-onglets">
    <button class="${sousOngletTp==='bat'?'actif':''}" onclick="sousOngletTp='bat';actualiser()">🏛 BÂTIMENTS DE L'ÉTAT (CONSTRUIRE / RÉPARER / DÉMOLIR) & SIÈGES</button>
    <button class="${sousOngletTp==='min'?'actif':''}" onclick="sousOngletTp='min';actualiser()">🏫 ÉCOLES, HÔPITAUX, STADES & PRISONS</button>
    <button class="${sousOngletTp==='routes'?'actif':''}" onclick="sousOngletTp='routes';actualiser()">🛣 ROUTES NATIONALES & GRANDES CONSTRUCTIONS</button>
  </div>`;
  if (sousOngletTp === 'bat') {
    const lignesSieges = G.sieges_ministeres.map(s => {
      const duree = calculerDureeChantier(55, s.ouvriers), enLoc = s.statut === 'Location Privée';
      return `<tr><td><b>🏛 ${s.min}</b><br><small style="color:${enLoc?'#ef4444':'#10b981'};">${s.statut} ${enLoc ? `(-${s.loyerTrim} Mds/trim)` : '(Propriété État)'}</small></td>
        <td style="text-align:right;">${enLoc ? `<small>${s.ouvriers} ouvr. | ${duree}j</small><br><button class="btn-vert" style="margin:2px 0 0 0;width:auto;padding:3px 7px;" onclick="construireSiegeMin('${s.id}')">🏗 Bâtir (${s.coutConst} Mds)</button>` : `<b style="color:#10b981;">✅ Actif</b>`}</td></tr>`;
    }).join('');
    const batsEtat = [
      { id: 'palais', nom: 'Palais National', etat: G.etat_palais, cout: 5.0, ouv: 400, j: 60 },
      { id: 'port', nom: 'Port International (APN)', etat: G.etat_port, cout: 6.0, ouv: 500, j: 45 },
      { id: 'aero', nom: 'Aéroport Toussaint Louverture', etat: G.etat_aeroport, cout: 5.5, ouv: 450, j: 50 },
      { id: 'hop', nom: 'Hôpital Général (HUEH)', etat: G.etat_hopitaux, cout: 4.5, ouv: 350, j: 45 }
    ];
    const lignesBats = batsEtat.map(b => {
      const d = calculerDureeChantier(b.j, b.ouv);
      return `<tr><td><b>🏛 ${b.nom}</b> — État : <b style="color:${b.etat>=70?'#10b981':'#fbbf24'};">${b.etat}%</b><br><small style="color:#94a3b8;">Ouvriers : ${b.ouv} | Durée : ${d}j | Coût : ${b.cout} Mds</small></td>
        <td style="text-align:right; white-space:nowrap;">
          <button class="btn-vert" style="width:auto;margin:0 1px;padding:3px 6px;" onclick="gererBatimentEtat('${b.id}','construire',${b.cout},${b.j},${b.ouv},'${b.nom}')">🏗 Construire</button>
          <button class="btn-or" style="margin:0 1px;padding:3px 6px;" onclick="gererBatimentEtat('${b.id}','reparer',${b.cout},${b.j},${b.ouv},'${b.nom}')">🔧 Réparer</button>
          <button style="background:#7f1d1d;border-color:#ef4444;margin:0 1px;padding:3px 6px;" onclick="gererBatimentEtat('${b.id}','demolir',${b.cout},${b.j},${b.ouv},'${b.nom}')">🧨 Démolir</button>
        </td></tr>`;
    }).join('');
    return navTp + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#38bdf8;">🏛 BÂTIMENTS DE L'ÉTAT (TEMPS RÉEL)</div>
        <div style="margin-bottom:6px; font-size:0.82em; background:#0f172a; padding:5px 8px; border-radius:5px;">💳 <b>Financer depuis :</b>
          <select id="sel-caisse-tp" style="margin-left:5px; padding:2px;"><option value="travaux">Caisse MTPTC (${G.caisses.travaux.toFixed(1)} Mds)</option><option value="tresor">Trésor Public (${G.tresorerie.toFixed(1)} Mds)</option><option value="defense">Défense (${G.caisses.defense.toFixed(1)} Mds)</option><option value="education">Éducation (${G.caisses.education.toFixed(1)} Mds)</option><option value="social">Social/Santé (${G.caisses.social.toFixed(1)} Mds)</option><option value="agriculture">Agriculture (${G.caisses.agriculture.toFixed(1)} Mds)</option><option value="justice">Justice (${G.caisses.justice.toFixed(1)} Mds)</option></select>
        </div>
        <table class="mini-tbl">${lignesBats}</table>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#fbbf24;">🏢 SIÈGES MINISTÉRIELS (SUPPRESSION DES LOYERS)</div>
        <table class="mini-tbl">${lignesSieges}</table>
      </div>
    </div>` + renderGestionRhEtParc('travaux', '#f59e0b');
  }
  else if (sousOngletTp === 'min') {
    const lignesPrisons = (G.pnh.prisons_liste || []).map(p => `<tr>
      <td><small style="color:#60a5fa;">📍 ${p.dept}</small><br><b>${p.nom}</b> (${p.detenus} détenus / <b>${p.cap}</b> pl.)</td>
      <td style="text-align:right;"><button style="padding:3px 7px;" onclick="construireExtensionMtptc('prison','${p.id}')">+400 pl. (1.8 Mds | ${calculerDureeChantier(35,180)}j)</button></td>
    </tr>`).join('');
    return navTp + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#10b981;">🏫 CONSTRUCTIONS ÉDUCATION, SANTÉ & SPORTS PAR TERRITOIRE</div>
        <select id="in-mtptc-zone" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; padding:5px; margin-bottom:6px;">${deptsOpt}</select>
        <button class="btn-vert" onclick="construireEquipementTerritoire('ecole')">🏫 Construire 2 Écoles Nationales (1.0 Mds HTG | 120 ouvriers | ${calculerDureeChantier(35,120)}j — +600 postes MENFP)</button>
        <button class="btn-vert" onclick="construireEquipementTerritoire('hopital')">🏥 Construire 1 Centre de Santé Moderne (1.5 Mds HTG | 150 ouvriers | ${calculerDureeChantier(45,150)}j — +300 postes MSPP)</button>
        <button class="btn-vert" onclick="construireEquipementTerritoire('stade')">⚽ Construire 1 Stade & Centre Sportif Régional (2.2 Mds HTG | 250 ouvriers | ${calculerDureeChantier(50,250)}j — +200 places Académie)</button>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#ef4444;">⛓ PRISONS CIVILES PNH (CAPACITÉS RÉELLES MODIFIABLES)</div>
        <div class="decision-desc">Agrandissez les prisons surpeuplées pour augmenter la capacité carcérale :</div>
        <table class="mini-tbl">${lignesPrisons}</table>
      </div>
    </div>` + renderGestionRhEtParc('travaux', '#f59e0b');
  } else {
    const grandsProjets = [
      { id: 'gp_peligre', nom: 'Modernisation Barrage Hydroélectrique de Péligre', cout: 4.0, j: 50, ouv: 350 },
      { id: 'gp_caracol', nom: 'Extension Parc Industriel & Portuaire de Caracol', cout: 4.8, j: 60, ouv: 400 },
      { id: 'gp_artibonite', nom: 'Grand Réseau d\'Irrigation de la Vallée de l\'Artibonite', cout: 3.5, j: 45, ouv: 300 }
    ];
    const htmlGp = grandsProjets.map(gp => `<tr><td><b>🏗 ${gp.nom}</b><br><small style="color:#94a3b8;">Ouvriers : ${gp.ouv} | Durée : ${calculerDureeChantier(gp.j, gp.ouv)}j | Coût : ${gp.cout} Mds HTG</small></td>
      <td style="text-align:right;"><button class="btn-vert" style="width:auto;margin:0;padding:4px 8px;" onclick="lancerChantierTp(${gp.cout},'${gp.nom.replace(/'/g,"\\'")}',${gp.j},${gp.ouv},()=>{G.taux_chomage=Math.max(0,Math.round((G.taux_chomage-1.0)*10)/10);G.taux_travail+=1.0;G.agr.autosuffisance=Math.min(100,G.agr.autosuffisance+4);})">🚀 Lancer</button></td></tr>`).join('');
    return navTp + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#10b981;">🛣 CONSTRUCTION DE ROUTES PAR TERRITOIRE</div>
        <select id="in-tp-zone" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; padding:6px; margin:6px 0;">${deptsOpt}</select>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><span>Kilomètres à asphalter (0.08 Mds HTG/km) :</span><input type="number" id="in-tp-km" min="5" max="150" value="25" style="width:80px;"></div>
        <button class="btn-vert" onclick="construireKmRoute()">🚜 LANCER LE CHANTIER ROUTIER</button>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#fbbf24;">🏗 GRANDES CONSTRUCTIONS NATIONALES</div>
        <table class="mini-tbl">${htmlGp}</table>
        ${renderTableauEntitesMin('travaux', 'Ouvrages Stratégiques (MTPTC / EDH / APN)', '#f59e0b')}
      </div>
    </div>` + renderGestionRhEtParc('travaux', '#f59e0b');
  }
}

function gererBatimentEtat(id, mode, coutBase, baseJ, ouv, nom) {
  const mult = mode === 'demolir' ? 0.35 : (mode === 'reparer' ? 0.65 : 1.0);
  const cout = Math.round(coutBase * mult * 10) / 10;
  const src = document.getElementById('sel-caisse-tp')?.value || 'travaux';
  if (src === 'tresor') {
    if (G.tresorerie < cout) return msg(`❌ Trésor insuffisant (${cout} Mds HTG requis).`, true);
    G.tresorerie = Math.round((G.tresorerie - cout) * 10) / 10;
  } else {
    if ((G.caisses[src] || 0) < cout) return msg(`❌ Caisse ${src.toUpperCase()} insuffisante (${cout} Mds HTG requis).`, true);
    G.caisses[src] = Math.round((G.caisses[src] - cout) * 10) / 10;
  }
  const duree = calculerDureeChantier(Math.round(baseJ * mult), ouv);
  const label = mode === 'demolir' ? 'Démolition' : (mode === 'reparer' ? 'Réparation' : 'Construction');
  G.files_ministeres.travaux.push({
    libelle: `${label} ${nom} (${ouv} ouvr.)`, jours: duree,
    appliquer: () => {
      const delta = mode === 'demolir' ? -50 : (mode === 'reparer' ? 25 : 40);
      if (id === 'palais') G.etat_palais = Math.max(0, Math.min(100, G.etat_palais + delta));
      else if (id === 'port') G.etat_port = Math.max(0, Math.min(100, G.etat_port + delta));
      else if (id === 'aero') G.etat_aeroport = Math.max(0, Math.min(100, G.etat_aeroport + delta));
      else if (id === 'hop') G.etat_hopitaux = Math.max(0, Math.min(100, G.etat_hopitaux + delta));
      G.nb_chantiers_tp++;
    }
  });
  enregistrerFlux('sortie', `${label} ${nom} (via ${src.toUpperCase()})`, cout);
  msg(`🏗 <b>${label} lancée :</b> ${nom} (-${cout} Mds via ${src.toUpperCase()} | ${ouv} ouvriers | Durée : <b>${duree} jours</b>).`);
  actualiser();
}
function construireSiegeMin(id) {
  const s = G.sieges_ministeres.find(x => x.id === id);
  if (!s || s.statut !== 'Location Privée') return;
  if (G.caisses.travaux < s.coutConst) return msg(`❌ Caisse MTPTC insuffisante (${s.coutConst} Milliards HTG requis).`, true);
  const duree = calculerDureeChantier(55, s.ouvriers);
  G.caisses.travaux = Math.round((G.caisses.travaux - s.coutConst)*10)/10;
  enregistrerFlux('sortie', `Construction siège : ${s.min} (${s.ouvriers} ouvriers)`, s.coutConst);
  G.files_ministeres.travaux.push({
    libelle: `Siège propre ${s.min} (${s.ouvriers} ouvriers)`, jours: duree,
    appliquer: () => {
      s.statut = "Propriété État"; s.loyerTrim = 0; s.etat = 100; G.nb_chantiers_tp++;
      const mapKey = { siege_mtptc:'travaux', siege_menfp:'education', siege_mspp:'social', siege_mae:'diplomatie', siege_mjsp:'justice' }[id];
      if (mapKey && G.gestion_min[mapKey]) G.gestion_min[mapKey].cap_personnel += 800;
    }
  });
  msg(`🏛 Construction du siège <b>${s.min}</b> lancée (${s.ouvriers} ouvriers | Durée : <b>${duree} jours</b>).`);
  actualiser();
}

function construireEquipementTerritoire(type) {
  const code = document.getElementById('in-mtptc-zone').value;
  if (type === 'ecole') {
    if (G.caisses.travaux < 1.0) return msg("❌ Caisse MTPTC insuffisante (1.0 Mds HTG).", true);
    const d = calculerDureeChantier(35, 120); G.caisses.travaux = Math.round((G.caisses.travaux - 1.0)*10)/10;
    G.files_ministeres.travaux.push({ libelle: `+2 Écoles (${DEPTS_INFO[code].nom})`, jours: d, appliquer: () => { DEPTS_INFO[code].ecoles += 2; G.edu.ecoles_etat += 2; G.gestion_min.education.cap_personnel += 600; G.nb_chantiers_tp += 2; } });
    msg(`🏫 Chantier lancé : +2 Écoles dans ${DEPTS_INFO[code].nom} (120 ouvriers | ${d}j).`);
  } else if (type === 'hopital') {
    if (G.caisses.travaux < 1.5) return msg("❌ Caisse MTPTC insuffisante (1.5 Mds HTG).", true);
    const d = calculerDureeChantier(45, 150); G.caisses.travaux = Math.round((G.caisses.travaux - 1.5)*10)/10;
    G.files_ministeres.travaux.push({ libelle: `+1 Centre Santé (${DEPTS_INFO[code].nom})`, jours: d, appliquer: () => { DEPTS_INFO[code].hopitaux += 1; G.soc.centres_sante += 1; G.soc.lits += 80; G.gestion_min.social.cap_personnel += 300; G.nb_chantiers_tp++; } });
    msg(`🏥 Chantier lancé : +1 Centre de Santé dans ${DEPTS_INFO[code].nom} (150 ouvriers | ${d}j).`);
  } else if (type === 'stade') {
    if (G.caisses.travaux < 2.2) return msg("❌ Caisse MTPTC insuffisante (2.2 Mds HTG).", true);
    const d = calculerDureeChantier(50, 250); G.caisses.travaux = Math.round((G.caisses.travaux - 2.2)*10)/10;
    G.files_ministeres.travaux.push({ libelle: `+1 Stade Régional (${DEPTS_INFO[code].nom})`, jours: d, appliquer: () => { G.sports.stades_liste.push({ id: 'st_' + Date.now(), dept: DEPTS_INFO[code].nom, nom: `Stade & Académie de ${DEPTS_INFO[code].nom.split('(')[0].trim()}`, cap: 8000, etat: 100, cout: 2.2, ouvriers: 250 }); G.sports.cap_centres += 200; G.legitimite = Math.min(100, G.legitimite + 4); G.tension = Math.max(0, G.tension - 4); G.nb_chantiers_tp++; } });
    msg(`⚽ Chantier lancé : Stade & Centre Sportif dans ${DEPTS_INFO[code].nom} (250 ouvriers | ${d}j).`);
  }
  actualiser();
}

function construireExtensionMtptc(cat, id) {
  if (cat === 'prison') {
    const p = G.pnh.prisons_liste.find(x => x.id === id);
    if (!p || G.caisses.travaux < 1.8) return msg("❌ Caisse MTPTC insuffisante (1.8 Milliards HTG).", true);
    const d = calculerDureeChantier(35, 180);
    G.caisses.travaux = Math.round((G.caisses.travaux - 1.8)*10)/10;
    G.files_ministeres.travaux.push({ libelle: `Extension ${p.nom} (+400 pl.)`, jours: d, appliquer: () => { p.cap += 400; p.etat = Math.min(100, p.etat + 25); G.pnh.cap_prisons += 400; G.nb_chantiers_tp++; } });
    msg(`⛓ Extension lancée : <b>${p.nom}</b> (+400 places | 180 ouvriers | Durée : <b>${d} jours</b>).`);
  }
  actualiser();
}

function lancerChantierTp(cout, nom, baseJours, ouvriers, fn) {
  if (G.caisses.travaux < cout) return msg(`❌ Caisse MTPTC insuffisante (${G.caisses.travaux.toFixed(1)} Milliards HTG dispo).`, true);
  const duree = calculerDureeChantier(baseJours, ouvriers);
  G.caisses.travaux = Math.round((G.caisses.travaux - cout) * 10) / 10;
  G.chantier_actif = nom; G.chantier_jours = duree;
  G.files_ministeres.travaux.push({ libelle: `${nom} (${ouvriers} ouvr.)`, jours: duree, appliquer: () => { G.nb_chantiers_tp++; fn(); } });
  enregistrerFlux('sortie', `Chantier MTPTC : ${nom}`, cout);
  msg(`🏗 Chantier lancé : <b>${nom}</b> (${ouvriers} ouvriers | Durée dynamique : <b>${duree} jours</b>).`);
  actualiser();
}

function construireKmRoute() {
  const code = document.getElementById('in-tp-zone').value;
  const km = parseInt(document.getElementById('in-tp-km').value) || 0;
  const cout = Math.round((km * 0.08) * 100) / 100, ouvriers = km * 6, duree = calculerDureeChantier(30, ouvriers);
  if (km <= 0 || G.caisses.travaux < cout) return msg(`❌ Kilométrage nul ou Caisse MTPTC insuffisante (${cout} Mds HTG).`, true);
  G.caisses.travaux = Math.round((G.caisses.travaux - cout) * 10) / 10;
  G.files_ministeres.travaux.push({
    libelle: `${km} km routes (${DEPTS_INFO[code].nom})`, jours: duree,
    appliquer: () => { G.nb_chantiers_tp++; DEPTS_INFO[code].eco = Math.min(100, DEPTS_INFO[code].eco + Math.max(2, Math.round(km / 8))); G.taux_chomage = Math.max(0, Math.round((G.taux_chomage - 0.3)*10)/10); G.taux_travail += 0.3; }
  });
  enregistrerFlux('sortie', `Route ${km} km (${DEPTS_INFO[code].nom})`, cout);
  msg(`🛣 Construction de <b>${km} km de route</b> lancée (${ouvriers} ouvriers | Durée : <b>${duree} jours</b>).`);
  actualiser();
}

function ameliorerEntiteMin(min, id) {
  const ent = (G.entites_min?.[min] || []).find(x => x.id === id);
  if (!ent || ent.etat >= 100) return;
  const caisseKey = ['travaux', 'education', 'social'].includes(min) ? 'travaux' : min;
  if ((G.caisses[caisseKey] || 0) < ent.cout) return msg(`❌ Caisse ${caisseKey.toUpperCase()} insuffisante (${ent.cout} Mds HTG).`, true);
  G.caisses[caisseKey] = Math.round((G.caisses[caisseKey] - ent.cout) * 10) / 10;
  G.files_ministeres[caisseKey].push({ libelle: `Modernisation ${ent.nom}`, jours: 30, appliquer: () => { ent.etat = 100; G.legitimite = Math.min(100, G.legitimite + 2); } });
  enregistrerFlux('sortie', `Modernisation ${ent.nom}`, ent.cout);
  msg(`🏛 Modernisation lancée : <b>${ent.nom}</b> (-${ent.cout} Mds ${caisseKey.toUpperCase()} | Durée : 30j).`);
  actualiser();
}
function renderAgriculture() {
  const q = (G.files_ministeres?.agriculture || []).map(x => `⏳ ${x.libelle} (${x.jours}j)`).join(' | ') || "Aucune campagne en cours";
  return `<div class="rapport-box" style="border-left-color:#22c55e;">
    <div><strong>🌾 MINISTÈRE DE L'AGRICULTURE (MARNDR)</strong> — Caisse : <b style="color:#10b981;">${G.caisses.agriculture.toFixed(1)} Milliards HTG</b> | Autosuffisance : <b>${G.agr.autosuffisance}%</b> | Insécurité alim. : <b style="color:#ef4444;">${G.agr.insecurite_alim.toFixed(2)} Millions</b></div>
    <div style="font-size:0.82em; margin-top:4px; color:#cbd5e1;">⏱ <b>Campagnes en cours (Tracteurs : ${G.gestion_min.agriculture.spe_etat}%) :</b> ${q}</div>
  </div>
  <div class="ligne-decisions">
    <div class="decision-card"><div class="decision-titre" style="color:#10b981;">🌱 MISE EN CULTURE DES TERRES EN FRICHE</div>
      <div class="decision-desc">• Terres État en friche : <b>${G.agr.etat_friche.toLocaleString()} ha</b> (Cultivées : <b>${G.agr.etat_cult.toLocaleString()} ha</b>)<br>• Terres Privées en friche : <b>${G.agr.priv_friche.toLocaleString()} ha</b> (Cultivées : <b>${G.agr.priv_cult.toLocaleString()} ha</b>)</div>
      <div style="display:flex; gap:6px; align-items:center; margin:6px 0;">
        <select id="in-agr-type" style="flex:1; background:#1e293b; color:#fff; border:1px solid #475569; padding:5px;"><option value="etat">Domaine de l'État (0.09 Mds HTG / 1 000 ha)</option><option value="priv">Crédit Paysans Privés (0.07 Mds HTG / 1 000 ha)</option></select>
        <input type="number" id="in-agr-ha" min="5000" step="5000" value="20000" style="width:85px;">
      </div>
      <button class="btn-vert" onclick="lancerCultures()">🚜 LANCER LA CAMPAGNE AGRICOLE (RÉCOLTE : 60 JOURS)</button>
    </div>
    <div class="decision-card"><div class="decision-titre" style="color:#fbbf24;">🍚 PROGRAMMES DE PRODUCTION & REBOISEMENT</div>
      <button class="btn-vert" onclick="actAgri('riz',2.2)">🌾 Semences & Engrais Vallée de l'Artibonite (2.2 Mds HTG | 40j)</button>
      <button class="btn-vert" onclick="actAgri('elev',1.8)">🐄 Subvention Élevage & Pêche Côtière (1.8 Mds HTG | 40j)</button>
      <button class="btn-vert" onclick="actAgri('foret',1.6)">🌳 Campagne Nationale de Reboisement 5M arbres (1.6 Mds HTG | 40j)</button>
    </div>
  </div>` + renderGestionRhEtParc('agriculture', '#22c55e') + renderTableauEntitesMin('agriculture', '🌾 GRANDS PÉRIMÈTRES AGRICOLES D\'HAÏTI (MARNDR / ODVA)', '#22c55e');
}

function lancerCultures() {
  const type = document.getElementById('in-agr-type').value;
  const ha = parseInt(document.getElementById('in-agr-ha').value) || 0;
  const cout = Math.round(((ha / 1000) * (type === 'etat' ? 0.09 : 0.07)) * 100) / 100;
  if (ha <= 0) return msg("⚠ Entrez une surface en hectares.", true);
  if (type === 'etat' && ha > G.agr.etat_friche) return msg("❌ Surface supérieure aux terres en friche de l'État.", true);
  if (type === 'priv' && ha > G.agr.priv_friche) return msg("❌ Surface supérieure aux terres privées en friche.", true);
  if (G.caisses.agriculture < cout) return msg(`❌ Caisse Agriculture insuffisante (${cout} Milliards HTG requis).`, true);
  G.caisses.agriculture = Math.round((G.caisses.agriculture - cout) * 10) / 10;
  if (type === 'etat') G.agr.etat_friche -= ha; else G.agr.priv_friche -= ha;
  G.files_ministeres.agriculture.push({
    libelle: `Récolte ${ha.toLocaleString()} ha (${type === 'etat' ? 'État' : 'Privé'})`, jours: 60,
    appliquer: () => {
      if (type === 'etat') G.agr.etat_cult += ha; else G.agr.priv_cult += ha;
      G.agr.autosuffisance = Math.min(100, G.agr.autosuffisance + Math.max(1, Math.round(ha / 5000)));
      G.agr.insecurite_alim = Math.max(0, Math.round((G.agr.insecurite_alim - (ha / 60000)) * 100) / 100);
    }
  });
  enregistrerFlux('sortie', `Mise en culture ${ha.toLocaleString()} ha`, cout);
  msg(`🌱 Campagne lancée sur <b>${ha.toLocaleString()} ha</b> (-${cout} Milliards HTG | Récolte dans <b>60 jours</b>).`);
  actualiser();
}

function actAgri(t, cout) {
  if (G.caisses.agriculture < cout) return msg(`❌ Caisse Agriculture insuffisante (${G.caisses.agriculture.toFixed(1)} Mds HTG dispo).`, true);
  G.caisses.agriculture = Math.round((G.caisses.agriculture - cout)*10)/10;
  enregistrerFlux('sortie', `Programme Agricole MARNDR`, cout);
  G.files_ministeres.agriculture.push({
    libelle: `Programme agricole (${t.toUpperCase()})`, jours: 40,
    appliquer: () => {
      if (t === 'riz' || t === 'elev') { G.agr.autosuffisance += 5; G.agr.insecurite_alim = Math.max(0, G.agr.insecurite_alim - 0.25); }
      if (t === 'foret') { G.agr.foret = Math.round((G.agr.foret + 1.5)*10)/10; G.soutien_int += 4; }
    }
  });
  msg(`🌾 Programme agricole lancé (-${cout} Milliards HTG | Résultats dans <b>40 jours</b>).`);
  actualiser();
}
function renderEducation() {
  const q = (G.files_ministeres?.education || []).map(x => `⏳ ${x.libelle} (${x.jours}j)`).join(' | ') || "Aucun programme en transit";
  let navEdu = `<div class="rapport-box" style="border-left-color:#f59e0b;">
    <div><strong>🎓 MINISTÈRE DE L'ÉDUCATION, RECHERCHE & SPORTS (MENFP/MJSAC)</strong> — Caisse : <b style="color:#10b981;">${G.caisses.education.toFixed(1)} Milliards HTG</b> | Scolarisation : <b>${G.edu.scol}%</b> | Jeunes formés INFP : <b>${G.formations_jeunes.jeunes_formes.toLocaleString()}</b></div>
    <div style="font-size:0.82em; margin-top:4px; color:#cbd5e1;">⏱ <b>Programmes en cours (Bus scolaires : ${G.gestion_min.education.spe_etat}%) :</b> ${q}</div>
  </div>
  <div class="sous-onglets">
    <button class="${sousOngletEdu==='carte'?'actif':''}" onclick="sousOngletEdu='carte';actualiser()">📚 CARTE SCOLAIRE & UNIVERSITÉS</button>
    <button class="${sousOngletEdu==='rech'?'actif':''}" onclick="sousOngletEdu='rech';actualiser()">🔬 RECHERCHE SCIENTIFIQUE & FORMATION JEUNES</button>
    <button class="${sousOngletEdu==='sport'?'actif':''}" onclick="sousOngletEdu='sport';actualiser()">⚽ SPORTS, STADES & SÉLECTIONS NATIONALES</button>
  </div>`;
  if (sousOngletEdu === 'carte') {
    return navEdu + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#fbbf24;">👩‍🏫 ENSEIGNANTS, ARRIÉRÉS & CANTINES</div>
        <div class="decision-desc">• Écoles Nationales : <b>${G.edu.ecoles_etat}</b> | Lycées d'État : <b>${G.edu.lycees_etat}</b> | Arriérés : <b style="color:${G.edu.arrieres_prof>0?'#ef4444':'#10b981'};">${G.edu.arrieres_prof} mois</b><br><small style="color:#94a3b8;">💡 Pour construire de nouvelles écoles/lycées, passez par 🏗 Travaux Publics.</small></div>
        <button class="btn-vert" onclick="actEdu('arr',3.0)">💳 Régler 3 mois d'arriérés profs (-3.0 Mds HTG ➡ +5% Légitimité, -6 Tension)</button>
        <button class="btn-vert" onclick="actEdu('cant',2.5)">🍲 Cantine Scolaire Nationale (-2.5 Mds HTG ➡ +12% Cantine, +4% Légitimité | 30j)</button>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#60a5fa;">📚 SCOLARISATION & BOURSES (HORS ÉCOLE : ${G.edu.enfants_hors.toFixed(2)} Millions)</div>
        <button class="btn-vert" onclick="actEdu('sub',2.5)">🏫 Subventionner Écoles Communautaires (-2.5 Mds HTG ➡ +2% Scolarisation | 30j)</button>
        <button class="btn-vert" onclick="actEdu('univ',3.2)">🎓 Bourses Universitaires UEH/UPR (-3.2 Mds HTG ➡ -0.6% Chômage | 45j)</button>
      </div>
    </div>` + renderGestionRhEtParc('education', '#f59e0b') + renderTableauEntitesMin('education', '🎓 UNIVERSITÉS & LYCÉES HISTORIQUES D\'HAÏTI (UEH / UPR)', '#f59e0b');
  } else if (sousOngletEdu === 'rech') {
    const lignesRech = G.recherche_edu.map(r => `<tr>
      <td><b>🔬 ${r.nom}</b> (Niveau ${r.niveau})<br><small style="color:#10b981;">✅ ${r.av}</small> | <small style="color:#f87171;">⚠️ ${r.cons}</small></td>
      <td style="text-align:right;"><button class="btn-vert" style="margin:0;width:auto;" onclick="lancerRechercheEdu('${r.id}')">Financer (${r.cout} Mds HTG)</button></td>
    </tr>`).join('');
    const lignesForm = G.formations_jeunes.filieres.map(f => `<tr>
      <td><b>🛠 ${f.nom}</b> (Inscrits : ${f.inscrits})<br><small style="color:#10b981;">✅ ${f.av}</small> | <small style="color:#f87171;">⚠️ ${f.cons}</small></td>
      <td style="text-align:right;"><button class="btn-vert" style="margin:0;width:auto;" onclick="lancerFormationJeunes('${f.id}')">Former +1 000 (${f.cout} Mds HTG)</button></td>
    </tr>`).join('');
    return navEdu + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#38bdf8;">🔬 PROGRAMMES DE RECHERCHE SCIENTIFIQUE (UEH / FAMV / FDS)</div>
        <table class="mini-tbl">${lignesRech}</table>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#10b981;">🛠 FORMATION PROFESSIONNELLE & TECHNIQUE DES JEUNES (INFP)</div>
        <div class="decision-desc">Centres INFP : <b>${G.formations_jeunes.centres_infp}</b> | Jeunes diplômés : <b>${G.formations_jeunes.jeunes_formes.toLocaleString()}</b> / ${G.formations_jeunes.cap_jeunes.toLocaleString()} places</div>
        <table class="mini-tbl">${lignesForm}</table>
      </div>
    </div>` + renderGestionRhEtParc('education', '#f59e0b');
  } else {
    const deptsOpt = Object.keys(DEPTS_INFO).map(c => `<option value="${c}">${DEPTS_INFO[c].nom}</option>`).join('');
    const lignesStades = G.sports.stades_liste.map(st => `<tr>
      <td><small style="color:#60a5fa;">📍 ${st.dept}</small><br><b>🏟 ${st.nom}</b> (Cap. : ${st.cap.toLocaleString()} places)</td>
      <td style="text-align:right;">État : <b style="color:${st.etat<45?'#ef4444':'#10b981'};">${st.etat}%</b><br>
      <button style="padding:2px 6px; font-size:0.75em;" ${st.etat>=100?'disabled':''} onclick="commanderStadeMtptc('${st.id}')">${st.etat>=100?'✅ Rénové':`🏗 Rénover via MTPTC (${st.cout} Mds | ${calculerDureeChantier(45,st.ouvriers)}j)`}</button></td>
    </tr>`).join('');
    return navEdu + `<div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#10b981;">⚽ SÉLECTIONS NATIONALES (GRENADIERS) & NOUVEAUX STADES (MTPTC)</div>
        <div class="decision-desc">• Athlètes & Joueurs sous contrat : <b>${G.sports.joueurs_actifs}</b> / <b>${G.sports.cap_centres}</b> places<br>• Niveau Compétitif International : <b style="color:#fbbf24;">${G.sports.niveau_grenadiers}/100</b></div>
        <div style="display:flex; gap:6px; align-items:center; margin:8px 0;">
          <input type="number" id="in-sport-qte" min="20" step="20" value="50" style="width:75px;">
          <button class="btn-vert" style="margin:0;" onclick="recruterJoueursSport()">🏃 Recruter Jeunes Talents (0.01 Mds/j)</button>
        </div>
        <button class="btn-or" style="width:100%; margin-bottom:10px;" onclick="participerTournoiSport()">🏆 Stage & Tournois Internationaux CONCACAF / FIFA (1.5 Mds ➡ +5% Légitimité)</button>
        <div style="background:#0f172a; padding:8px; border-radius:6px; border:1px solid #334155;">
          <div style="font-size:0.82em; color:#fbbf24; font-weight:bold; margin-bottom:4px;">🏗 CONSTRUIRE UN NOUVEAU STADE RÉGIONAL (CHANTIER MTPTC)</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <select id="in-stade-zone" style="flex:1; background:#1e293b; color:#fff; border:1px solid #475569; padding:5px;">${deptsOpt}</select>
            <button class="btn-vert" style="margin:0;width:auto;" onclick="commanderStadeMtptc()">Bâtir (2.5 Mds MTPTC | ${calculerDureeChantier(55,280)}j)</button>
          </div>
        </div>
      </div>
      <div class="decision-card"><div class="decision-titre" style="color:#fbbf24;">🏟 STADES & PARCS SPORTIFS D'HAÏTI (ÉTAT EN TEMPS RÉEL)</div><table class="mini-tbl">${lignesStades}</table></div>
    </div>` + renderGestionRhEtParc('sport', '#10b981');
  }
}
function commanderStadeMtptc(idStade = null) {
  if (idStade) {
    const st = G.sports.stades_liste.find(x => x.id === idStade);
    if (!st || G.caisses.travaux < st.cout) return msg(`❌ Caisse MTPTC insuffisante (${st ? st.cout : 0} Mds HTG requis).`, true);
    const d = calculerDureeChantier(45, st.ouvriers);
    G.caisses.travaux = Math.round((G.caisses.travaux - st.cout)*10)/10;
    enregistrerFlux('sortie', `Rénovation MTPTC : ${st.nom}`, st.cout);
    G.files_ministeres.travaux.push({ libelle: `Rénovation ${st.nom} (${st.ouvriers} ouvr.)`, jours: d, appliquer: () => { st.etat = 100; st.cap += 3000; G.sports.cap_centres += 150; G.nb_chantiers_tp++; G.legitimite = Math.min(100, G.legitimite + 4); } });
    msg(`🏟 Chantier envoyé au <b>MTPTC</b> : Rénovation de <b>${st.nom}</b> (${st.ouvriers} ouvriers | Durée : <b>${d} jours</b>).`);
  } else {
    const code = document.getElementById('in-stade-zone')?.value;
    if (!code || G.caisses.travaux < 2.5) return msg("❌ Caisse MTPTC insuffisante (2.5 Milliards HTG requis).", true);
    const d = calculerDureeChantier(55, 280);
    G.caisses.travaux = Math.round((G.caisses.travaux - 2.5)*10)/10;
    enregistrerFlux('sortie', `Construction Stade Régional (${DEPTS_INFO[code].nom})`, 2.5);
    G.files_ministeres.travaux.push({ libelle: `Nouveau Stade (${DEPTS_INFO[code].nom})`, jours: d, appliquer: () => { G.sports.stades_liste.push({ id: 'st_' + Date.now(), dept: DEPTS_INFO[code].nom, nom: `Stade & Académie de ${DEPTS_INFO[code].nom.split('(')[0].trim()}`, cap: 8000, etat: 100, cout: 2.5, ouvriers: 280 }); G.sports.cap_centres += 200; G.nb_chantiers_tp++; G.legitimite = Math.min(100, G.legitimite + 5); G.tension = Math.max(0, G.tension - 4); } });
    msg(`🏟 Nouveau Stade commandé au <b>MTPTC</b> pour <b>${DEPTS_INFO[code].nom}</b> (280 ouvriers | Durée : <b>${d} jours</b>).`);
  }
  actualiser();
}

function lancerRechercheEdu(id) {
  const r = G.recherche_edu.find(x => x.id === id);
  if (!r || G.caisses.education < r.cout) return msg(`❌ Caisse Éducation insuffisante (${r ? r.cout : 0} Mds HTG).`, true);
  G.caisses.education = Math.round((G.caisses.education - r.cout)*10)/10;
  enregistrerFlux('sortie', `Recherche scientifique : ${r.nom}`, r.cout);
  G.files_ministeres.education.push({ libelle: `${r.nom} (Niv.${r.niveau+1})`, jours: 25, appliquer: () => { r.niveau++; if (id === 'rech_agro') G.agr.autosuffisance = Math.min(100, G.agr.autosuffisance + 5); if (id === 'rech_sol') G.taux_chomage = Math.max(0, Math.round((G.taux_chomage - 0.5)*10)/10); if (id === 'rech_med') G.soc.couverture = Math.min(100, G.soc.couverture + 5); } });
  msg(`🔬 Recherche lancée : <b>${r.nom}</b> (-${r.cout} Mds HTG | Résultats dans 25j).`);
  actualiser();
}

function lancerFormationJeunes(id) {
  const f = G.formations_jeunes.filieres.find(x => x.id === id);
  if (!f || G.caisses.education < f.cout) return msg(`❌ Caisse Éducation insuffisante (${f ? f.cout : 0} Mds HTG).`, true);
  G.caisses.education = Math.round((G.caisses.education - f.cout)*10)/10;
  enregistrerFlux('sortie', `Formation INFP : ${f.nom}`, f.cout);
  G.files_ministeres.education.push({ libelle: `+1 000 diplômés (${f.nom})`, jours: 30, appliquer: () => { f.inscrits += 1000; G.formations_jeunes.jeunes_formes += 1000; G.taux_chomage = Math.max(0, Math.round((G.taux_chomage - 0.5)*10)/10); G.taux_travail += 0.5; } });
  msg(`🛠 Promotion INFP lancée : +1 000 jeunes (-${f.cout} Mds HTG | Diplôme dans 30j).`);
  actualiser();
}

function recruterJoueursSport() {
  const qte = parseInt(document.getElementById('in-sport-qte')?.value) || 0;
  const cout = Math.round((qte * 0.01) * 100) / 100;
  if (qte <= 0 || G.sports.joueurs_actifs + qte > G.sports.cap_centres) return msg(`❌ Quantité invalide ou capacité atteinte (${G.sports.joueurs_actifs}/${G.sports.cap_centres}).`, true);
  if (G.caisses.education < cout) return msg(`❌ Caisse Éducation/Sports insuffisante (${cout} Mds HTG).`, true);
  G.caisses.education = Math.round((G.caisses.education - cout)*10)/10;
  G.sports.joueurs_actifs += qte; G.sports.niveau_grenadiers = Math.min(100, G.sports.niveau_grenadiers + Math.max(1, Math.round(qte / 25)));
  G.tension = Math.max(0, G.tension - 2);
  enregistrerFlux('sortie', `Recrutement +${qte} athlètes/joueurs`, cout);
  msg(`⚽ +<b>${qte}</b> jeunes athlètes recrutés (-${cout} Mds HTG).`);
  actualiser();
}

function participerTournoiSport() {
  if (G.caisses.education < 1.5) return msg("❌ Caisse Éducation/Sports insuffisante (1.5 Mds HTG).", true);
  G.caisses.education = Math.round((G.caisses.education - 1.5)*10)/10;
  G.legitimite = Math.min(100, G.legitimite + 5); G.tension = Math.max(0, G.tension - 5); G.soutien_int = Math.min(100, G.soutien_int + 3);
  enregistrerFlux('sortie', "Tournois internationaux Grenadiers", 1.5);
  msg("🏆 Participation internationale réussie (-1.5 Mds HTG) : +5% Légitimité, -5 Tension.");
  actualiser();
}

function actEdu(t, cout) {
  if (G.caisses.education < cout) return msg(`❌ Caisse Éducation insuffisante (${G.caisses.education.toFixed(1)} Mds HTG).`, true);
  G.caisses.education = Math.round((G.caisses.education - cout)*10)/10;
  enregistrerFlux('sortie', `Action MENFP (${t.toUpperCase()})`, cout);
  if (t === 'arr') { G.edu.arrieres_prof = Math.max(0, G.edu.arrieres_prof - 3); G.legitimite += 5; G.tension = Math.max(0, G.tension - 6); msg("✅ 3 mois d'arriérés enseignants réglés !"); }
  else {
    G.files_ministeres.education.push({ libelle: `Programme MENFP (${t.toUpperCase()})`, jours: 30, appliquer: () => { if (t === 'cant') { G.edu.cantine = Math.min(100, G.edu.cantine + 12); G.legitimite += 4; } if (t === 'sub') { G.edu.enfants_hors = Math.max(0, G.edu.enfants_hors - 0.08); G.edu.scol += 2; } if (t === 'univ') { G.taux_chomage = Math.max(0, Math.round((G.taux_chomage - 0.6)*10)/10); G.taux_travail += 0.6; } } });
    msg(`🎓 Programme éducatif lancé (-${cout} Mds HTG | Effet dans 30j).`);
  }
  actualiser();
}
function renderSocial() {
  const q = (G.files_ministeres?.social || []).map(x => `⏳ ${x.libelle} (${x.jours}j)`).join(' | ') || "Aucun programme sanitaire en transit";
  return `<div class="rapport-box" style="border-left-color:#ec4899;">
    <div><strong>🏥 MINISTÈRE DE LA SANTÉ & AFFAIRES SOCIALES (MSPP/MAST)</strong> — Caisse : <b style="color:#10b981;">${G.caisses.social.toFixed(1)} Mds HTG</b> | Couverture : <b>${G.soc.couverture}%</b> | Déplacés : <b style="color:#ef4444;">${G.soc.deplaces.toFixed(2)}M</b></div>
    <div style="font-size:0.82em; margin-top:4px; color:#cbd5e1;">⏱ <b>Programmes en cours (Ambulances : ${G.gestion_min.social.spe_etat}%) :</b> ${q}</div>
  </div>
  <div class="sous-onglets">
    <button class="${sousOngletSoc==='sante'?'actif':''}" onclick="sousOngletSoc='sante';actualiser()">🏥 SOINS, PROMESS & DÉPLACÉS</button>
    <button class="${sousOngletSoc==='recrut'?'actif':''}" onclick="sousOngletSoc='recrut';actualiser()">👷 CENTRE NATIONAL DE RECRUTEMENT & EMPLOI</button>
  </div>` + (sousOngletSoc === 'recrut' ? `
  <div class="decision-card"><div class="decision-titre" style="color:#38bdf8;">👷 RECRUTEMENT CENTRALISÉ DE LA FONCTION PUBLIQUE</div>
    <div class="decision-desc">Tous les recrutements puisent dans la population active, réduisent le <b>chômage (${G.taux_chomage.toFixed(1)}%)</b> et augmentent l'emploi (<b>${G.taux_travail.toFixed(1)}%</b>).</div>
    <table class="mini-tbl">
      <tr><td>🪖 <b>Recruter Soldats FAd'H</b> (90j | 1.5 Mds/300) :</td><td style="text-align:right;"><button class="btn-vert" style="margin:0;" onclick="lancerRecrutementCentral('fadh',300,1.5,90)">+300 Recrues</button></td></tr>
      <tr><td>🚓 <b>Recruter Cadets PNH</b> (120j | 1.8 Mds/400) :</td><td style="text-align:right;"><button class="btn-vert" style="margin:0;" onclick="lancerRecrutementCentral('pnh',400,1.8,120)">+400 Cadets</button></td></tr>
      <tr><td>👷 <b>Recruter Ouvriers MTPTC</b> (20j | 1.0 Mds/500) :</td><td style="text-align:right;"><button class="btn-vert" style="margin:0;" onclick="lancerRecrutementCentral('travaux',500,1.0,20)">+500 Ouvriers</button></td></tr>
      <tr><td>🩺 <b>Recruter Médecins & Infirmiers</b> (30j | 1.2 Mds/250) :</td><td style="text-align:right;"><button class="btn-vert" style="margin:0;" onclick="lancerRecrutementCentral('social',250,1.2,30)">+250 Soignants</button></td></tr>
      <tr><td>👩🏾‍🏫 <b>Recruter Enseignants MENFP</b> (30j | 1.2 Mds/600) :</td><td style="text-align:right;"><button class="btn-vert" style="margin:0;" onclick="lancerRecrutementCentral('education',600,1.2,30)">+600 Profs</button></td></tr>
    </table>
  </div>` : `
  <div class="ligne-decisions">
    <div class="decision-card"><div class="decision-titre" style="color:#ec4899;">🏥 SOINS HOSPITALIERS & MÉDICAMENTS (PROMESS)</div>
      <div class="decision-desc">• Lits actifs : <b>${G.soc.lits}</b> | Médecins/Infirmières : <b>${G.soc.medecins}</b> | État HUEH : <b>${G.etat_hopitaux}%</b></div>
      <button class="btn-vert" onclick="actSoc('hueh',4.5)">🏥 Rouvrir & Équiper Hôpital Général HUEH (-4.5 Mds ➡ +800 lits, +6% Couv., +7% Légitimité | 45j)</button>
      <button class="btn-vert" onclick="actSoc('med',2.0)">💊 Approvisionner Centrale PROMESS & Vaccins (-2.0 Mds ➡ +5% Couverture | 20j)</button>
    </div>
    <div class="decision-card"><div class="decision-titre" style="color:#fbbf24;">🏕 DÉPLACÉS (${G.soc.deplaces.toFixed(2)}M) & PROGRAMMES HIMO</div>
      <div class="decision-desc">• Camps actifs : <b>${G.soc.camps}</b> | Chômage national : <b>${G.taux_chomage.toFixed(1)}%</b></div>
      <button class="btn-vert" onclick="actSoc('rel',2.5)">⛺ Reloger Déplacés & Fermer 20 Camps (-2.5 Mds ➡ -0.18M déplacés, -6 Tension | 30j)</button>
      <button class="btn-vert" onclick="actSoc('himo',2.2)">👷 Chantiers Sociaux HIMO (-2.2 Mds ➡ -1.8% Chômage, +5% Légitimité | 30j)</button>
    </div>
  </div>`) + renderGestionRhEtParc('social', '#ec4899') + renderTableauEntitesMin('social', '🏥 GRANDS HÔPITAUX UNIVERSITAIRES & RÉGIONAUX D\'HAÏTI (MSPP)', '#ec4899');
}

function lancerRecrutementCentral(cible, qte, cout, duree) {
  if (G.caisses.social < cout && G.tresorerie < cout) return msg(`❌ Fonds insuffisants (${cout} Mds HTG requis en Caisse Social ou Trésor).`, true);
  if (G.caisses.social >= cout) G.caisses.social = Math.round((G.caisses.social - cout) * 10) / 10;
  else G.tresorerie = Math.round((G.tresorerie - cout) * 10) / 10;
  const noms = { fadh: "Soldats FAd'H", pnh: "Cadets PNH", travaux: "Ouvriers MTPTC", social: "Médecins/Infirmiers", education: "Enseignants MENFP" };
  if (!G.formations_en_cours) G.formations_en_cours = [];
  G.formations_en_cours.push({ cible: noms[cible], qte, jRestants: duree, appliquer: () => {
    if (cible === 'fadh') G.fadh.infanterie += qte;
    else if (cible === 'pnh') G.pnh.reguliers += qte;
    else if (cible === 'social') G.soc.medecins += qte;
    if (G.gestion_min?.[cible]) G.gestion_min[cible].personnel += qte;
  }});
  const imp = Math.min(1.5, Math.round((qte / 600) * 10) / 10);
  G.taux_travail = Math.min(95, Math.round((G.taux_travail + imp) * 10) / 10);
  G.taux_chomage = Math.max(5, Math.round((100 - G.taux_travail) * 10) / 10);
  enregistrerFlux('sortie', `Recrutement central : +${qte} ${noms[cible]}`, cout);
  msg(`👷 <b>Recrutement lancé (${noms[cible]}) :</b> +${qte} en formation (${duree}j — visible dans le Briefing). Chômage : <b>${G.taux_chomage.toFixed(1)}%</b>.`);
  actualiser();
}

function actSoc(t, cout) {
  if (G.caisses.social < cout) return msg(`❌ Caisse Social/Santé insuffisante (${G.caisses.social.toFixed(1)} Mds HTG).`, true);
  G.caisses.social = Math.round((G.caisses.social - cout)*10)/10;
  enregistrerFlux('sortie', `Action MSPP/MAST (${t.toUpperCase()})`, cout);
  const delai = t === 'hueh' ? 45 : (t === 'med' ? 20 : 30);
  G.files_ministeres.social.push({ libelle: `Programme sanitaire/social (${t.toUpperCase()})`, jours: delai, appliquer: () => {
    if (t === 'hueh') { G.soc.lits += 800; G.soc.couverture = Math.min(100, G.soc.couverture + 6); G.etat_hopitaux = Math.min(100, G.etat_hopitaux + 35); G.legitimite = Math.min(100, G.legitimite + 7); }
    if (t === 'med') { G.soc.couverture = Math.min(100, G.soc.couverture + 5); G.legitimite = Math.min(100, G.legitimite + 4); }
    if (t === 'rel') { G.soc.deplaces = Math.max(0, Math.round((G.soc.deplaces - 0.18)*100)/100); G.soc.camps = Math.max(0, G.soc.camps - 20); G.tension = Math.max(0, G.tension - 6); }
    if (t === 'himo') { G.taux_chomage = Math.max(0, Math.round((G.taux_chomage - 1.8)*10)/10); G.taux_travail += 1.8; G.legitimite = Math.min(100, G.legitimite + 5); }
  }});
  msg(`🏥 Programme sanitaire/social lancé (-${cout} Mds HTG | Effet dans <b>${delai} jours</b>).`);
  actualiser();
}
function renderJustice() {
  const q = (G.files_ministeres?.justice || []).map(x => `⏳ ${x.libelle} (${x.jours}j)`).join(' | ') || "Aucune réforme en transit";
  return `<div class="rapport-box" style="border-left-color:#a855f7;">
    <div><strong>⚖ MINISTÈRE DE LA JUSTICE & INSTITUTIONS (MJSP/CEP)</strong> — Caisse : <b style="color:#10b981;">${G.caisses.justice.toFixed(1)} Milliards HTG</b> | État de droit : <b>${G.jus.etat_droit}%</b> | Détention préventive : <b style="color:#ef4444;">${G.jus.detention_prev}%</b></div>
    <div style="font-size:0.82em; margin-top:4px; color:#cbd5e1;">⏱ <b>Réformes en cours (Fourgons cellulaires : ${G.gestion_min.justice.spe_etat}%) :</b> ${q}</div>
  </div>
  <div class="ligne-decisions">
    <div class="decision-card"><div class="decision-titre" style="color:#c084fc;">⚖ TRIBUNAUX, CSPJ & ANTI-CORRUPTION (ULCC)</div>
      <div class="decision-desc">• CSPJ : <b>${G.jus.cspj_valide ? '✅ Installé' : '⚠️ En attente'}</b> | Détenus en attente : <b>${G.jus.detention_prev}%</b> (${G.pnh.detenus} détenus)</div>
      <button class="btn-vert" ${G.jus.cspj_valide ? 'disabled' : ''} onclick="actJus('cspj',1.2)">📜 ${G.jus.cspj_valide ? '✅ CSPJ Installé' : 'Installer le CSPJ (-1.2 Mds HTG ➡ +8% État de droit, +5% Soutien Int. | 20j)'}</button>
      <button class="btn-vert" onclick="actJus('aud',1.8)">⚖ Audiences d'Urgence (-1.8 Mds HTG ➡ -10% Détention prév., -1 400 détenus | 20j)</button>
      <button class="btn-vert" onclick="actJus('ulcc',1.5)">🔍 Saisie Avoirs ULCC (-1.5 Mds HTG ➡ +3.2 Mds HTG Trésor, +6% Légitimité | 20j)</button>
    </div>
    <div class="decision-card"><div class="decision-titre" style="color:#10b981;">🗳 ÉLECTIONS GÉNÉRALES & DÉCRETS DE SÉCURITÉ</div>
      <div class="decision-desc">• Parlement (30 Sénateurs / 119 Députés) : <b>${G.jus.parl_actif ? '✅ En session' : '🚫 Vacance législative'}</b></div>
      <button class="btn-vert" ${G.jus.parl_actif ? 'disabled' : ''} onclick="actJus('elec',2.5)">🗳 ${G.jus.parl_actif ? '✅ Élections Tenues (Parlement Actif)' : 'Convoquer Élections Législatives CEP (-2.5 Mds | Req: Ctrl ≥ 45% ➡ +15% Légitimité | 45j)'}</button>
      <button class="btn-vert" onclick="actJus('loi',0)">🛡 Décret Anti-Gangs & Gel Avoirs Criminels (Gratuit ➡ +4% Contrôle, +5% État de droit)</button>
    </div>
  </div>` + renderGestionRhEtParc('justice', '#a855f7') + renderTableauEntitesMin('justice', '⚖ COURS DE JUSTICE, TRIBUNAUX & INSTITUTIONS DE CONTRÔLE (MJSP)', '#a855f7');
}

function actJus(t, cout) {
  if (t === 'elec' && G.controle < 45) return msg("❌ Contrôle territorial insuffisant (≥ 45% requis pour organiser les élections).", true);
  if (cout > 0 && G.caisses.justice < cout) return msg(`❌ Caisse Justice insuffisante (${G.caisses.justice.toFixed(1)} Mds HTG).`, true);
  if (cout > 0) {
    G.caisses.justice = Math.round((G.caisses.justice - cout) * 10) / 10;
    enregistrerFlux('sortie', `Réforme Justice/CEP (${t.toUpperCase()})`, cout);
  }
  if (t === 'loi') {
    G.controle = Math.min(100, G.controle + 4);
    G.jus.etat_droit = Math.min(100, G.jus.etat_droit + 5);
    G.tension = Math.max(0, G.tension - 3);
    msg("🛡 <b>Décret Anti-Gangs promulgué :</b> Gel des avoirs criminels (+4% Contrôle, +5% État de droit).");
    return actualiser();
  }
  const delai = t === 'elec' ? 45 : 20;
  G.files_ministeres.justice.push({
    libelle: `Réforme Justice (${t.toUpperCase()})`, jours: delai,
    appliquer: () => {
      if (t === 'cspj') { G.jus.cspj_valide = true; G.jus.etat_droit = Math.min(100, G.jus.etat_droit + 8); G.soutien_int = Math.min(100, G.soutien_int + 5); }
      else if (t === 'aud') { G.jus.detention_prev = Math.max(10, G.jus.detention_prev - 10); if (G.pnh.prisons_liste?.[0]) G.pnh.prisons_liste[0].detenus = Math.max(0, G.pnh.prisons_liste[0].detenus - 1400); G.pnh.detenus = Math.max(0, G.pnh.detenus - 1400); }
      else if (t === 'ulcc') { G.tresorerie = Math.round((G.tresorerie + 3.2) * 10) / 10; G.legitimite = Math.min(100, G.legitimite + 6); enregistrerFlux('entree', "Saisie ULCC avoirs détournés", 3.2); }
      else if (t === 'elec') { G.jus.parl_actif = true; G.legitimite = Math.min(100, G.legitimite + 15); G.soutien_int = Math.min(100, G.soutien_int + 10); G.tension = Math.max(0, G.tension - 8); }
    }
  });
  msg(`⚖ Réforme lancée (-${cout} Mds HTG | Effet dans <b>${delai} jours</b>).`);
  actualiser();
}
function genererNotificationDiplomatique(joursEcoules = 7) {
  if (typeof BIBLIOTHEQUE_NOTIFS === 'undefined') return;
  if (!G.notifs_dip_actives) G.notifs_dip_actives = [];
  if (!G.notifs_dip_traitees) G.notifs_dip_traitees = [];
  for (let i = G.notifs_dip_actives.length - 1; i >= 0; i--) {
    G.notifs_dip_actives[i].joursRestants -= joursEcoules;
    if (G.notifs_dip_actives[i].joursRestants <= 0) {
      G.notifs_dip_traitees.push(G.notifs_dip_actives[i].id);
      G.notifs_dip_actives.splice(i, 1);
    }
  }
  const diff = G.difficulte || 'facile';
  const freq = diff === 'difficile' ? 20 : (diff === 'normal' ? 35 : 50);
  const delaiFixe = diff === 'difficile' ? 18 : (diff === 'normal' ? 35 : 65);
  if (G.notifs_dip_actives.length < 3 && (G.jour_total % freq < joursEcoules || G.notifs_dip_actives.length === 0)) {
    const dispos = BIBLIOTHEQUE_NOTIFS.filter(n => !G.notifs_dip_traitees.includes(n.id) && !G.notifs_dip_actives.some(a => a.id === n.id));
    if (dispos.length > 0) {
      const n = dispos[Math.floor(Math.random() * dispos.length)];
      G.notifs_dip_actives.push({ ...n, joursRestants: delaiFixe, dateRecue: G.date_texte });
    }
  }
}

function repondreNotifDip(id, choix) {
  const idx = (G.notifs_dip_actives || []).findIndex(n => n.id === id);
  if (idx === -1) return;
  const n = G.notifs_dip_actives[idx];
  const cfg = n.dev[choix];
  G.notifs_dip_actives.splice(idx, 1);
  G.notifs_dip_traitees.push(n.id);
  const multDiff = G.difficulte === 'difficile' ? 0.25 : (G.difficulte === 'normal' ? 0.50 : 0.80);
  const appliquerEffets = () => {
    if (cfg.tresor) { const m = Math.round(cfg.tresor * multDiff * 10)/10; G.tresorerie = Math.round((G.tresorerie + m)*10)/10; G.dip.dons_cumules += m; enregistrerFlux('entree', `Accord ${n.emetteur} (${n.num})`, m); }
    if (cfg.tp) { const m = Math.round(cfg.tp * multDiff * 10)/10; G.caisses.travaux = Math.round((G.caisses.travaux + m)*10)/10; enregistrerFlux('entree', `Fonds MTPTC ${n.emetteur} (${n.num})`, m); }
    if (cfg.edu) { const m = Math.round(cfg.edu * multDiff * 10)/10; G.caisses.education = Math.round((G.caisses.education + m)*10)/10; }
    if (cfg.soc) { const m = Math.round(cfg.soc * multDiff * 10)/10; G.caisses.social = Math.round((G.caisses.social + m)*10)/10; }
    if (cfg.agrCaisse) { const m = Math.round(cfg.agrCaisse * multDiff * 10)/10; G.caisses.agriculture = Math.round((G.caisses.agriculture + m)*10)/10; }
    if (cfg.jusCaisse) { const m = Math.round(cfg.jusCaisse * multDiff * 10)/10; G.caisses.justice = Math.round((G.caisses.justice + m)*10)/10; }
    if (cfg.ctrl) G.controle = Math.min(100, G.controle + cfg.ctrl);
    if (cfg.leg) G.legitimite = Math.min(100, Math.max(0, G.legitimite + cfg.leg));
    if (cfg.ten) G.tension = Math.min(100, Math.max(0, G.tension + cfg.ten));
    if (cfg.chom) { G.taux_chomage = Math.max(0, Math.round((G.taux_chomage + cfg.chom)*10)/10); G.taux_travail = Math.min(100, Math.round((G.taux_travail - cfg.chom)*10)/10); }
    if (cfg.scol) G.edu.scol = Math.min(100, G.edu.scol + cfg.scol);
    if (cfg.couv) G.soc.couverture = Math.min(100, G.soc.couverture + cfg.couv);
    if (cfg.depl) G.soc.deplaces = Math.max(0, Math.round((G.soc.deplaces + cfg.depl)*100)/100);
    if (cfg.agr) G.agr.autosuffisance = Math.min(100, G.agr.autosuffisance + cfg.agr);
    if (cfg.jus) G.jus.etat_droit = Math.min(100, G.jus.etat_droit + cfg.jus);
    if (cfg.jeunesFormes) G.formations_jeunes.jeunes_formes += cfg.jeunesFormes;
    if (cfg.pnhReg) G.pnh.reguliers += cfg.pnhReg;
    if (cfg.pnhVed) G.pnh.vedettes = (G.pnh.vedettes || 3) + cfg.pnhVed;
    if (cfg.fxDelta) G.banques.fx = Math.max(85, G.banques.fx + cfg.fxDelta);
    if (cfg.dipKey && G.dip[cfg.dipKey] !== undefined) G.dip[cfg.dipKey] = Math.min(100, Math.max(0, G.dip[cfg.dipKey] + (cfg.rel || 0)));
    if (cfg.usaDelta) G.dip.usa = Math.max(0, Math.min(100, G.dip.usa + cfg.usaDelta));
    if (cfg.twDelta) G.dip.taiwan = Math.max(0, Math.min(100, G.dip.taiwan + cfg.twDelta));
    if (cfg.rel) {
      const amb = (G.ambassades_liste || []).find(a => a.id === n.paysId);
      if (amb) amb.relation = Math.min(100, Math.max(0, amb.relation + cfg.rel));
      const org = (G.organisations_int || []).find(o => o.id === n.paysId);
      if (org) org.relation = Math.min(100, Math.max(0, org.relation + cfg.rel));
      G.soutien_int = Math.min(100, Math.max(0, G.soutien_int + Math.round(cfg.rel / 2)));
    }
  };
  if (choix === 'refuse' || !cfg.delaiEffet) {
    appliquerEffets();
    msg(`📩 <b>DÉPÊCHE ${n.num} (${n.emetteur}) :</b> ${cfg.msg}`, choix === 'refuse');
  } else {
    G.files_ministeres.diplomatie.push({ libelle: `${n.num} ${n.emetteur} (${choix === 'negocier' ? 'Négocié' : 'Signé'})`, jours: cfg.delaiEffet, appliquer: appliquerEffets });
    msg(`📩 <b>DÉPÊCHE ${n.num} (${n.emetteur}) :</b> ${cfg.msg} (Exécution complète dans <b>${cfg.delaiEffet} jours</b>).`);
  }
  actualiser();
}
function renderDiplomatie() {
  const q = (G.files_ministeres?.diplomatie || []).map(x => `⏳ ${x.libelle} (${x.jours}j)`).join(' | ') || "Aucune mission en cours";
  let navDip = `<div class="fond-diplomatie">
  <div class="rapport-box" style="border-left-color:#06b6d4;">
    <div><strong>🌍 MINISTÈRE DES AFFAIRES ÉTRANGÈRES (MAE)</strong> — Caisse : <b style="color:#10b981;">${G.caisses.diplomatie.toFixed(1)} Milliards HTG</b> | Soutien Int. : <b>${G.soutien_int}%</b> | MMAS : <b>${G.dip.mmas}</b> | Dons cumulés : <b>${G.dip.dons_cumules.toFixed(1)} Mds HTG</b></div>
    <div style="font-size:0.82em; margin-top:4px; color:#cbd5e1;">⏱ <b>Missions & Négociations (Flotte blindée MAE : ${G.gestion_min.diplomatie.spe_etat}%) :</b> ${q}</div>
  </div>
  <div class="sous-onglets">
    <button class="${sousOngletDip==='allies'?'actif':''}" onclick="sousOngletDip='allies';actualiser()">🏛 AMBASSADES PAR CONTINENT (OUVERTES & À OUVRIR)</button>
    <button class="${sousOngletDip==='orgs'?'actif':''}" onclick="sousOngletDip='orgs';actualiser()">🌐 ORGANISATIONS INT., CONTRATS & APPELS D'OFFRES / DONS (${(G.notifs_dip_actives || []).length})</button>
  </div>`;
  if (sousOngletDip === 'allies') {
    const continents = ["Amériques & Caraïbes", "Europe", "Asie & Moyen-Orient", "Afrique", "Océanie"];
    const cartesContinents = continents.map(cont => {
      const paysList = (G.ambassades_liste || []).filter(a => a.continent === cont).map(a => `<tr>
        <td><b>${a.ouverte ? '🏛' : '🔒'} ${a.pays}</b> (Rel. : <b style="color:${a.relation<40?'#ef4444':'#10b981'};">${a.relation}%</b>)<br>
        <small style="color:#10b981;">✅ ${a.av}</small> | <small style="color:#f87171;">⚠️ ${a.cons}</small></td>
        <td style="text-align:right;">${a.ouverte ? `<button style="padding:3px 7px;" onclick="actionAmbassade('${a.id}','negocier')">🤝 Négocier (0.8 Mds)</button>` : `<button class="btn-vert" style="margin:0;width:auto;padding:3px 7px;" onclick="actionAmbassade('${a.id}','ouvrir')">➕ Ouvrir (${a.coutOuv} Mds)</button>`}</td>
      </tr>`).join('');
      return `<div class="decision-card"><div class="decision-titre" style="color:#38bdf8;">🌍 ${cont.toUpperCase()}</div><table class="mini-tbl">${paysList}</table></div>`;
    }).join('');
    const optsAmb = (G.ambassades_liste || []).filter(a => a.ouverte).map(a => `<option value="${a.id}">${a.pays}</option>`).join('');
    const lignesDiplos = (G.corps_diplomatique || []).map(d => {
      const poste = (G.ambassades_liste || []).find(a => a.id === d.posteId);
      return `<tr><td><b>👔 ${d.nom}</b> (${d.grade} — Comp. : <b>${d.comp}%</b>)<br><small style="color:${poste?'#10b981':'#fbbf24'};">${poste ? '📍 En poste : ' + poste.pays : '⏳ Disponible au Ministère'}</small></td>
        <td style="text-align:right;"><select id="sel-dip-${d.id}" style="background:#1e293b;color:#fff;border:1px solid #475569;padding:3px;">${optsAmb}</select><button style="padding:3px 6px;" onclick="affecterAmbassadeur('${d.id}')">Affecter</button></td></tr>`;
    }).join('');
    return navDip + `<div class="ligne-decisions">${cartesContinents}</div><div class="decision-card" style="margin-top:10px;"><div class="decision-titre" style="color:#d4af37;">👔 CORPS DIPLOMATIQUE & AMBASSADEURS D'HAÏTI</div><table class="mini-tbl">${lignesDiplos}</table></div>` + renderGestionRhEtParc('diplomatie', '#06b6d4') + `</div>`;
  } else {
    const notifsHtml = (G.notifs_dip_actives || []).map(n => `<div style="background:rgba(15, 23, 42, 0.92); border:1px solid #334155; border-left:4px solid #fbbf24; border-radius:6px; padding:10px; margin-bottom:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;"><strong style="color:#d4af37;">📩 ${n.num} — ${n.emetteur} (${n.domaine})</strong><span style="font-size:0.78em; color:#ef4444; font-weight:bold;">⏳ Expire dans ${n.joursRestants}j (${n.urgence})</span></div>
      <div style="font-weight:bold; color:#ffffff; font-size:0.9em; margin-bottom:4px;">${n.titre}</div>
      <p style="font-size:0.84em; color:#cbd5e1; font-style:italic; margin:4px 0 6px 0;">« ${n.message} »</p>
      <div style="font-size:0.8em; color:#10b981; margin-bottom:3px;"><b>Offre proposée :</b> ${n.offre.join(' • ')}</div>
      <div style="font-size:0.8em; color:#fbbf24; margin-bottom:8px;"><b>Conditions :</b> ${n.conditions.join(' • ')}</div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn-vert" style="flex:1; margin:0;" onclick="repondreNotifDip('${n.id}','accept')">1. ACCEPTER</button>
        <button style="flex:1; background:#7f1d1d; border-color:#ef4444;" onclick="repondreNotifDip('${n.id}','refuse')">2. REFUSER</button>
        <button class="btn-or" style="flex:1;" onclick="repondreNotifDip('${n.id}','negocier')">3. OUVRIR DES NÉGOCIATIONS</button>
      </div></div>`).join('') || `<div style="color:#94a3b8; font-size:0.85em; padding:8px;">Aucune dépêche diplomatique en attente. Avancez le temps (+7j / +30j / +90j).</div>`;
    const lignesOrgs = (G.organisations_int || []).map(o => `<tr><td><b>🌐 ${o.nom}</b> (Influence : <b>${o.relation}%</b>)<br><small style="color:#10b981;">✅ ${o.av}</small> | <small style="color:#f87171;">⚠️ ${o.cons}</small></td><td style="text-align:right;"><button class="btn-vert" style="margin:0;width:auto;padding:3px 7px;" onclick="negocierOrganisation('${o.id}')">💬 Sommet (1.2 Mds)</button></td></tr>`).join('');
    const lignesAo = (G.appels_offres_dons || []).map(ao => `<tr><td><b>🎁 ${ao.bailleur} : ${ao.titre}</b><br><small style="color:#fbbf24;">Condition : ${ao.req}</small> | <small style="color:#10b981;">✅ ${ao.av}</small> | <small style="color:#f87171;">⚠️ ${ao.cons}</small></td><td style="text-align:right;">${ao.pris ? '<b style="color:#10b981;">✅ Débloqué</b>' : `<button class="btn-or" style="margin:0;" onclick="repondreAppelOffre('${ao.id}')">📥 Soumissionner (+${ao.gainHtg} Mds)</button>`}</td></tr>`).join('');
    return navDip + `<div class="decision-card" style="margin-bottom:10px; border-left-color:#fbbf24;"><div class="decision-titre" style="color:#fbbf24;">📩 DÉPÊCHES DIPLOMATIQUES EN ATTENTE (${(G.notifs_dip_actives || []).length}) — DIFFICULTÉ : ${(G.difficulte || 'facile').toUpperCase()}</div>${notifsHtml}</div>
      <div class="ligne-decisions">
      <div class="decision-card"><div class="decision-titre" style="color:#60a5fa;">🌐 ORGANISATIONS INTERNATIONALES & ALLIANCES</div><table class="mini-tbl">${lignesOrgs}</table><button class="btn-or" style="width:100%;margin-top:8px;" onclick="repondreAppelOffre('diaspora_bons')">✈ Émettre Bons Diaspora « Bâtir Haïti » (-1.5 Mds MAE ➡ +4.8 Mds Trésor)</button></div>
      <div class="decision-card"><div class="decision-titre" style="color:#10b981;">🎁 APPELS D'OFFRES & DONS INTERNATIONAUX</div><table class="mini-tbl">${lignesAo}</table></div>
    </div>` + renderGestionRhEtParc('diplomatie', '#06b6d4') + `</div>`;
  }
}
function affecterAmbassadeur(dipId) {
  const d = G.corps_diplomatique.find(x => x.id === dipId);
  const ambId = document.getElementById('sel-dip-' + dipId)?.value;
  const amb = G.ambassades_liste.find(a => a.id === ambId);
  if (!d || !amb) return;
  d.posteId = ambId;
  amb.relation = Math.min(100, amb.relation + 5);
  msg(`👔 <b>NOMINATION DIPLOMATIQUE :</b> <b>${d.nom}</b> est accrédité(e) à <b>${amb.pays}</b> (+5% Relation bilatérale).`);
  actualiser();
}

function actionAmbassade(id, mode) {
  const a = G.ambassades_liste.find(x => x.id === id);
  if (!a) return;
  const cout = mode === 'ouvrir' ? a.coutOuv : 0.8;
  if (G.caisses.diplomatie < cout) return msg(`❌ Caisse Diplomatie insuffisante (${cout} Mds HTG).`, true);
  G.caisses.diplomatie = Math.round((G.caisses.diplomatie - cout) * 10) / 10;
  enregistrerFlux('sortie', `${mode === 'ouvrir' ? 'Ouverture ambassade' : 'Mission diplomatique'} : ${a.pays}`, cout);
  G.files_ministeres.diplomatie.push({
    libelle: `${mode === 'ouvrir' ? 'Installation' : 'Accord'} ${a.pays}`, jours: 20,
    appliquer: () => {
      a.ouverte = true; a.relation = Math.min(100, a.relation + (mode === 'ouvrir' ? 18 : 10));
      G.soutien_int = Math.min(100, G.soutien_int + 4);
      if (id === 'amb_chn') { G.dip.chine = Math.min(100, G.dip.chine + 20); G.dip.usa = Math.max(0, G.dip.usa - 15); }
      if (id === 'amb_usa') G.dip.usa = Math.min(100, G.dip.usa + 10);
      if (id === 'amb_rd') { G.dip.rd = Math.min(100, G.dip.rd + 12); G.tension = Math.max(0, G.tension - 4); }
      if (id === 'amb_ken') { G.dip.mmas += 400; G.controle = Math.min(100, G.controle + 3); }
    }
  });
  msg(`🏛 Mission envoyée vers <b>${a.pays}</b> (-${cout} Mds HTG | Aboutissement dans 20j).`);
  actualiser();
}

function negocierOrganisation(id) {
  const o = G.organisations_int.find(x => x.id === id);
  if (!o || G.caisses.diplomatie < 1.2) return msg("❌ Caisse Diplomatie insuffisante (1.2 Mds HTG).", true);
  G.caisses.diplomatie = Math.round((G.caisses.diplomatie - 1.2)*10)/10;
  o.relation = Math.min(100, o.relation + 12);
  if (id === 'onu') { G.dip.mmas += 500; G.legitimite = Math.min(100, G.legitimite + 4); }
  if (id === 'oea') { G.soutien_int = Math.min(100, G.soutien_int + 5); }
  if (id === 'fmi_bm') { G.tresorerie = Math.round((G.tresorerie + 2.5)*10)/10; G.tension = Math.min(100, G.tension + 4); }
  if (id === 'brics_org') { G.dip.chine = Math.min(100, G.dip.chine + 12); G.tresorerie = Math.round((G.tresorerie + 3.0)*10)/10; G.dip.usa = Math.max(0, G.dip.usa - 10); }
  enregistrerFlux('sortie', `Sommet ${o.nom}`, 1.2);
  msg(`🌐 Accord conclu avec <b>${o.nom}</b> (-1.2 Mds HTG) !`);
  actualiser();
}

function repondreAppelOffre(id) {
  if (id === 'diaspora_bons') {
    if (G.caisses.diplomatie < 1.5) return msg("❌ Caisse Diplomatie insuffisante (1.5 Mds HTG).", true);
    G.caisses.diplomatie = Math.round((G.caisses.diplomatie - 1.5)*10)/10;
    G.tresorerie = Math.round((G.tresorerie + 4.8)*10)/10; G.dip.dons_cumules += 4.8; G.legitimite = Math.min(100, G.legitimite + 5);
    enregistrerFlux('entree', "Bons Diaspora Bâtir Haïti", 4.8);
    msg("✈ Bons Diaspora émis : <b>+4.8 Milliards HTG</b> crédités au Trésor Public !");
    return actualiser();
  }
  const ao = G.appels_offres_dons.find(x => x.id === id);
  if (!ao || ao.pris) return;
  if (id === 'ao_bid' && G.controle < 40) return msg("❌ Condition non remplie : Contrôle territorial ≥ 40% requis.", true);
  if (id === 'ao_ue' && G.agr.autosuffisance < 45) return msg("❌ Condition non remplie : Autosuffisance agricole ≥ 45% requise.", true);
  if (id === 'ao_can' && G.jus.etat_droit < 25) return msg("❌ Condition non remplie : État de droit ≥ 25% requis.", true);
  ao.pris = true; G.tresorerie = Math.round((G.tresorerie + ao.gainHtg)*10)/10; G.dip.dons_cumules += ao.gainHtg;
  enregistrerFlux('entree', `Don/Appel d'offres : ${ao.bailleur}`, ao.gainHtg);
  enregistrerTxBrh(`Décaissement ${ao.bailleur} : +${ao.gainHtg} Milliards HTG crédités au Trésor BRH`);
  msg(`🎁 <b>FONDS DÉBLOQUÉS (${ao.bailleur}) :</b> +<b>${ao.gainHtg} Milliards HTG</b> versés au Trésor !`);
  actualiser();
}
function afficherIntroduction(diff = 'facile', nomProfil = null) {
  const choixDiff = document.getElementById('in-diff-jeu')?.value || diff || 'facile';
  const nomFinal = nomProfil || (typeof profilActuelNom !== 'undefined' ? profilActuelNom : 'Mandat Transition 1');
  Object.assign(G, JSON.parse(JSON.stringify(ETAT_INITIAL_G)));
  Object.assign(DEPTS_INFO, JSON.parse(JSON.stringify(ETAT_INITIAL_DEPTS)));
  G.difficulte = choixDiff; G.nom_profil = nomFinal;
  if (typeof profilActuelNom !== 'undefined') profilActuelNom = nomFinal;
  G.notifs_dip_actives = []; G.notifs_dip_traitees = []; G.crises_actives = [];
  if (choixDiff === 'facile') { G.tresorerie = 20.0; G.tension = 50; }
  else if (choixDiff === 'normal') { G.tresorerie = 15.0; G.tension = 70; }
  else { G.tresorerie = 10.0; G.tension = 88; }
  if (G.brh_comptes && G.brh_comptes[0]) G.brh_comptes[0].solde = G.tresorerie;
  indexCrise = 0; dernierTrimestreTraite = 0; pageActuelle = 'accueil';
  const zMsg = document.getElementById('zone-msg'); if (zMsg) zMsg.style.display = 'none';
  if (typeof genererNotificationDiplomatique === 'function') genererNotificationDiplomatique(7);
  actualiser();
  document.getElementById('zone-modale').innerHTML = `<div class="modal-overlay" style="flex-direction:column; background: linear-gradient(rgba(6, 11, 20, 0.45), rgba(6, 11, 20, 0.68)), url('fond_accueil.png') center center / contain no-repeat #060b14 !important;">
    <div id="ecran-contexte" style="max-width:740px; width:92%; background:#0b1322; border:1px solid #d4af37; border-radius:10px; padding:34px 28px; text-align:center; box-shadow:0 20px 50px rgba(0,0,0,0.95); transition:opacity 0.3s;">
      <h1 style="color:#ffffff; margin:0 0 6px 0; font-size:2em; letter-spacing:1px;">🇭🇹 HAÏTI 2026 : LA TRANSITION</h1>
      <div style="color:#d4af37; font-size:0.85em; font-weight:bold; letter-spacing:1.2px; margin-bottom:18px;">PROFIL : ${nomFinal.toUpperCase()} — CONTEXTE HISTORIQUE</div>
      <p style="color:#cbd5e1; font-size:0.95em; line-height:1.65; text-align:left; margin:0 0 26px 0;">Après des années de paralysie institutionnelle et l'effondrement de l'autorité de l'État face à la coalition armée <em>Viv Ansanm</em>, vous avez unifié le Conseil Présidentiel de Transition (CPT) et obtenu des pouvoirs exécutifs exceptionnels. Votre mandat de <strong>5 ans (1 826 jours)</strong> commence aujourd'hui.</p>
      <button onclick="afficherDiscoursInvestiture()" style="width:100%; background:#0f172a; border:1px solid #2563eb; color:#60a5fa; padding:12px; font-size:0.98em; font-weight:bold; border-radius:6px; cursor:pointer;">Prendre mes fonctions</button>
    </div>
    <div id="ecran-discours" style="display:none; max-width:660px; width:90%; background:#0b1322; border:1px solid #d4af37; border-radius:10px; padding:26px; margin-top:-45px; z-index:10; box-shadow:0 25px 60px rgba(0,0,0,0.95);">
      <div style="color:#d4af37; font-weight:bold; font-size:1.05em; margin-bottom:8px;">🎙️ DISCOURS D'INVESTITURE OFFICIEL — Palais National (1er Octobre 2026)</div>
      <p style="color:#e2e8f0; font-style:italic; font-size:0.95em; line-height:1.6; text-align:left; margin:0 0 18px 0;">« Peuple haïtien, l'heure n'est plus aux promesses mais aux actes. Dès cette minute, j'installe mon cabinet de crise. Chaque gourde du budget sera contrôlée, chaque infrastructure stratégique sera défendue, et nous rendrons à Haïti sa souveraineté et sa dignité. »</p>
      <button onclick="entrerDansLeBureau()" style="width:100%; background:#0f172a; border:1px solid #2563eb; color:#60a5fa; padding:12px; font-size:0.98em; font-weight:bold; border-radius:6px; cursor:pointer;">Continuer vers mon Bureau (Accueil)</button>
    </div></div>`;
}
function afficherDiscoursInvestiture() {
  const ctx = document.getElementById('ecran-contexte'), disc = document.getElementById('ecran-discours');
  if (ctx) { ctx.style.opacity = '0.28'; ctx.style.pointerEvents = 'none'; }
  if (disc) disc.style.display = 'block';
}
function entrerDansLeBureau() {
  document.getElementById('zone-modale').innerHTML = '';
  const zMsg = document.getElementById('zone-msg'); if (zMsg) { zMsg.innerHTML = ''; zMsg.style.display = 'none'; }
  actualiser();
  if (typeof sauvegarderPartie === 'function') sauvegarderPartie(true);
}
function verifierFinDePartie() {
  let fin = null;
  if (G.tresorerie <= -30) fin = { v: false, t: "💀 DÉFAITE : CESSATION DE PAIEMENT", r: "Trésorerie BRH sous -30 Milliards HTG." };
  else if (G.tension >= 100) fin = { v: false, t: "🔥 DÉFAITE : INSURRECTION GÉNÉRALE", r: "Tension politique à 100/100." };
  else if (G.controle <= 5) fin = { v: false, t: "🏴 DÉFAITE : EFFONDREMENT TERRITORIAL", r: "Contrôle de l'État sous 5%." };
  else if (G.legitimite <= 0) fin = { v: false, t: "✊ DÉFAITE : REJET POPULAIRE TOTAL", r: "Légitimité populaire à 0%." };
  else if (G.jour_total >= 1826) {
    const ok = G.controle >= 65 && G.legitimite >= 50 && G.jus.parl_actif;
    fin = { v: ok, t: ok ? "🇭🇹 VICTOIRE : TRANSITION RÉUSSIE !" : "⚖ FIN DE MANDAT : TRANSITION INACHEVÉE", r: ok ? `Vous avez mené Haïti au bout des 5 ans (${G.controle}% contrôle, Parlement élu).` : "Objectifs critiques non atteints au terme des 1 826 jours." };
  }
  if (fin) {
    const col = fin.v ? "#10b981" : "#ef4444";
    document.getElementById('zone-modale').innerHTML = `<div class="modal-overlay"><div class="modal-box" style="border-color:${col}; text-align:center;"><h2 style="color:${col};">${fin.t}</h2><p>${fin.r}</p><button class="btn-or" onclick="afficherMenuPrincipal()">📂 Menu & Profils</button> <button class="btn-vert" style="width:auto;" onclick="location.reload()">🔄 Nouvelle Partie</button></div></div>`;
  }
}
function calculerDureeChantier(baseJours, ouvriersReq) {
  const facteurChomage = G.taux_chomage >= 35 ? 0.85 : (G.taux_chomage >= 20 ? 1.0 : 1.2);
  const facteurEco = (G.controle >= 50 && G.banques.fx <= 130) ? 0.9 : 1.15;
  const facteurEngins = (G.gestion_min?.travaux?.spe_etat || 50) >= 50 ? 0.9 : 1.25;
  const facteurStaff = (G.gestion_min?.travaux?.personnel || 3000) >= (ouvriersReq * 3) ? 0.95 : 1.15;
  return Math.max(10, Math.round(baseJours * facteurChomage * facteurEco * facteurEngins * facteurStaff));
}
function renderTableauEntitesMin(min, titre, couleur = "#60a5fa") {
  const liste = G.entites_min?.[min] || []; if (liste.length === 0) return '';
  const caisseLabel = ['travaux', 'education', 'social'].includes(min) ? 'MTPTC' : min.toUpperCase();
  const lignes = liste.map(e => `<tr><td><small style="color:${couleur};">📍 ${e.dept}</small><br><b>${e.nom}</b></td><td style="text-align:right;">État : <b style="color:${e.etat<45?'#ef4444':(e.etat<70?'#fbbf24':'#10b981')};">${e.etat}%</b><br><button style="padding:3px 8px; font-size:0.78em; margin-top:2px;" ${e.etat>=100?'disabled':''} onclick="ameliorerEntiteMin('${min}','${e.id}')">${e.etat>=100?'✅ 100%':`Moderniser (${e.cout} Mds ${caisseLabel} | 30j)`}</button></td></tr>`).join('');
  return `<div class="decision-card" style="margin-top:10px;"><div class="decision-titre" style="color:${couleur};">${titre}</div><table class="mini-tbl">${lignes}</table></div>`;
}
function appliquerFondEcran() {
  const bg = document.getElementById('bg-ecran-jeu'); if (!bg) return;
  if (pageActuelle === 'diplomatie') { bg.src = 'fond_diplomatie.jpg'; bg.style.objectFit = 'cover'; bg.style.opacity = '0.40'; }
  else { bg.src = 'fond_accueil.png'; bg.style.objectFit = 'contain'; bg.style.opacity = '0.40'; }
}
// =========================================================================
// === ÉTAPE 2 : MOTEUR D'INTERCONNEXION GLOBALE, DÉLAIS & POPULATION ======
// =========================================================================

// 1. Variation dynamique de la population en temps réel (actions, crises, exodes, soins)
function ajusterPopulationGlobale(deltaMillions, codeDept = null) {
  if (codeDept && DEPTS_INFO[codeDept]) {
    DEPTS_INFO[codeDept].popNum = Math.max(0, Math.round((DEPTS_INFO[codeDept].popNum + deltaMillions) * 10000) / 10000);
    const p = DEPTS_INFO[codeDept].popNum;
    DEPTS_INFO[codeDept].pop = p < 0.2 ? (p === 0 ? "0 hab. (Inhabitée)" : Math.round(p * 1000000).toLocaleString('fr-FR') + " hab.") : p.toFixed(2) + " Millions";
  } else {
    const deptsHabites = Object.values(DEPTS_INFO).filter(d => d.popNum > 0);
    const part = deltaMillions / (deptsHabites.length || 14);
    deptsHabites.forEach(dep => {
      dep.popNum = Math.max(0, Math.round((dep.popNum + part) * 10000) / 10000);
      dep.pop = dep.popNum < 0.2 ? Math.round(dep.popNum * 1000000).toLocaleString('fr-FR') + " hab." : dep.popNum.toFixed(2) + " Millions";
    });
  }
  const totPopM = Object.values(DEPTS_INFO).reduce((a, d) => a + d.popNum, 0);
  G.pop.total = Math.round(totPopM * 100) / 100;
  G.pop.enfants = Math.round(totPopM * 0.31 * 100) / 100;
  G.pop.jeunes = Math.round(totPopM * 0.20 * 100) / 100;
  G.pop.adultes = Math.round(totPopM * 0.44 * 100) / 100;
  G.pop.vieux = Math.round(totPopM * 0.05 * 100) / 100;
}

// 2. Calcul réaliste des délais selon l'état des véhicules/matériels et le nombre de personnes
function calculerDelaiMission(minKey, baseJours, nbPersonnes) {
  const gm = G.gestion_min?.[minKey];
  const etatLog = gm ? gm.log_etat : 50;
  const etatSpe = gm ? gm.spe_etat : 50;
  const moyenneMat = (etatLog + etatSpe) / 2;
  const facteurMat = moyenneMat >= 75 ? 0.75 : (moyenneMat >= 50 ? 1.0 : (moyenneMat >= 30 ? 1.35 : 1.75));
  const facteurEffectif = nbPersonnes > 500 ? 1.30 : (nbPersonnes > 150 ? 1.15 : 1.0);
  return Math.max(2, Math.round(baseJours * facteurMat * facteurEffectif));
}

// 3. Propagation des tensions entre départements et impact démographique
function propagerTensionDept(code, delta) {
  const d = DEPTS_INFO[code];
  if (!d) return;
  d.tension = Math.max(0, Math.min(100, (d.tension || 60) + delta));
  if (delta >= 6) ajusterPopulationGlobale(-0.02, code); // Exode civil en cas de forte tension
  if (delta <= -6) ajusterPopulationGlobale(+0.01, code); // Retour des familles
  (VOISINS_DEPTS[code] || []).forEach(v => {
    if (DEPTS_INFO[v]) {
      DEPTS_INFO[v].tension = Math.max(0, Math.min(100, (DEPTS_INFO[v].tension || 60) + Math.round(delta * 0.40)));
    }
  });
  const depts = Object.keys(DEPTS_INFO);
  G.tension = Math.round(depts.reduce((acc, k) => acc + (DEPTS_INFO[k].tension || 60), 0) / depts.length);
}
// 4. Déploiement d'unités lié à l'état des camions/véhicules et aux effectifs
function deployerUnite(corps) {
  const mapCodes = { ou:'ouest', ar:'arti', n:'nord', ne:'nordest', no:'nordouest', ce:'centre', su:'sud', ga:'grandanse', ni:'nippes', se:'sudest', gonave:'gonave', tortue:'tortue', vache:'vache', cayemites:'cayemites', navasse:'navasse' };
  const code = document.getElementById(corps === 'fadh' ? 'in-dep-fa-zone' : 'in-dep-pn-zone').value;
  const qte = parseInt(document.getElementById(corps === 'fadh' ? 'in-dep-fa-qte' : 'in-dep-pn-qte').value) || 0;
  const k = mapCodes[code];
  if (qte <= 0) return msg("⚠ Saisissez un effectif à déplacer.", true);
  if (G.caisses.defense < 0.2) return msg("❌ Caisse Défense insuffisante (0.2 Milliards HTG).", true);
  const tot = corps === 'fadh' ? (G.fadh.infanterie + G.fadh.genie + G.fadh.medical + G.fadh.aviation + G.fadh.marine + (G.fadh.civils || 0)) : (G.pnh.reguliers + G.pnh.elite + G.pnh.polifront + G.pnh.gardecotes + (G.pnh.civils || 0));
  const dispo = tot - Object.values(corps === 'fadh' ? G.fadh.dep : G.pnh.dep).reduce((a, b) => a + b, 0);
  if (qte > dispo) return msg(`❌ Effectif disponible insuffisant (${dispo} dispo).`, true);

  const baseDist = ['ou', 'ar', 'ce'].includes(code) ? 2 : (['gonave', 'tortue', 'vache', 'cayemites', 'navasse'].includes(code) ? 6 : 4);
  const delai = calculerDelaiMission('defense', baseDist, qte);
  const etatMat = Math.round(((G.gestion_min?.defense?.log_etat || 50) + (G.gestion_min?.defense?.spe_etat || 50)) / 2);

  G.caisses.defense = Math.round((G.caisses.defense - 0.2) * 10) / 10;
  if (G.gestion_min?.defense) G.gestion_min.defense.log_etat = Math.max(15, G.gestion_min.defense.log_etat - Math.max(1, Math.round(qte / 400)));
  G.files_attente_def.deploiements.push({ corps, code, k, qte, jours: delai });
  enregistrerFlux('sortie', `Déploiement ${corps.toUpperCase()} (${DEPTS_INFO[code].nom})`, 0.2);
  msg(`🚛 Convoi en route : +<b>${qte}</b> ${corps.toUpperCase()} vers <b>${DEPTS_INFO[code].nom}</b> (Matériel : ${etatMat}% | Trajet : <b>${delai} jours</b>).`);
  actualiser();
}

// 5. Opérations FAd'H/PNH avec réussite/échec réel & impact sur économie, agriculture et population
function lancerOpOuverte(mode) {
  const mapCodes = { ou:'ouest', ar:'arti', n:'nord', ne:'nordest', no:'nordouest', ce:'centre', su:'sud', ga:'grandanse', ni:'nippes', se:'sudest', gonave:'gonave', tortue:'tortue', vache:'vache', cayemites:'cayemites', navasse:'navasse' };
  const code = document.getElementById('in-op-zone').value, k = mapCodes[code];
  const dureeBase = Math.max(3, parseInt(document.getElementById('in-op-duree')?.value) || 10);
  const munReq = Math.max(5, parseInt(document.getElementById('in-op-mun')?.value) || 15);
  const forcesZone = G.fadh.dep[k] + G.pnh.dep[k], blindesTot = G.fadh.blindes + G.pnh.blindes;
  const couts = { patrouille: 1.2, assaut: 3.5, douane: 1.5, drone: 0.8 }, reqH = { patrouille: 200, assaut: 800, douane: 150, drone: 50 };

  if (G.caisses.defense < couts[mode] || forcesZone < reqH[mode]) return msg(`⚠ Requiert ${couts[mode]} Mds HTG et ${reqH[mode]} hommes déployés dans ${DEPTS_INFO[code].nom}.`, true);
  if (mode === 'assaut' && blindesTot < 4) return msg("⚠ Requiert au moins 4 blindés opérationnels.", true);
  if (mode === 'drone' && G.pnh.drones < 2) return msg("⚠ Requiert au moins 2 drones PNH.", true);
  if (G.fadh.munitions < munReq) return msg(`❌ Munitions insuffisantes (${munReq}% requis, actuel : ${G.fadh.munitions}%).`, true);

  const dureeReelle = calculerDelaiMission('defense', dureeBase, forcesZone);
  G.caisses.defense = Math.round((G.caisses.defense - couts[mode])*10)/10;
  G.fadh.munitions = Math.max(0, G.fadh.munitions - munReq);

  const etatMat = G.gestion_min?.defense?.spe_etat || 50;
  const tensionZone = DEPTS_INFO[code].tension || 60;
  let proba = Math.min(95, Math.max(12, Math.round(
    (forcesZone / 22) + (munReq * 0.95) + (dureeBase * 0.7) + (DEPTS_INFO[code].ctrl * 0.35) + (etatMat * 0.25) - (tensionZone * 0.22)
  )));
  const reussite = (Math.random() * 100) <= proba;

  G.files_ministeres.defense.push({
    libelle: `Opération ${mode.toUpperCase()} (${DEPTS_INFO[code].nom})`, jours: dureeReelle,
    appliquer: () => {
      if (reussite) {
        const gCtrl = mode === 'assaut' ? 15 : (mode === 'patrouille' ? 6 : 5);
        DEPTS_INFO[code].ctrl = Math.min(100, DEPTS_INFO[code].ctrl + gCtrl);
        DEPTS_INFO[code].eco = Math.min(100, DEPTS_INFO[code].eco + 5);
        G.agr.autosuffisance = Math.min(100, G.agr.autosuffisance + 1);
        ajusterPopulationGlobale(+0.02, code);
        propagerTensionDept(code, -gCtrl);
        if (mode === 'douane') {
          G.tresorerie = Math.round((G.tresorerie + 2.2)*10)/10;
          enregistrerFlux('entree', `Saisie douanière (${DEPTS_INFO[code].nom})`, 2.2);
        }
        G.files_attente_def.journal_ops.unshift(`J${G.jour_total} : 🏆 SUCCÈS ${mode.toUpperCase()} dans ${DEPTS_INFO[code].nom} (Proba ${proba}% | +${gCtrl}% Ctrl, +5% Éco)`);
      } else {
        const pertes = Math.max(15, Math.round(forcesZone * 0.06));
        G.fadh.dep[k] = Math.max(0, G.fadh.dep[k] - Math.floor(pertes / 2));
        G.pnh.dep[k] = Math.max(0, G.pnh.dep[k] - Math.ceil(pertes / 2));
        ajusterPopulationGlobale(-0.03, code);
        DEPTS_INFO[code].ctrl = Math.max(5, DEPTS_INFO[code].ctrl - 5);
        DEPTS_INFO[code].eco = Math.max(5, DEPTS_INFO[code].eco - 4);
        propagerTensionDept(code, +9);
        G.files_attente_def.journal_ops.unshift(`J${G.jour_total} : 💥 ÉCHEC ${mode.toUpperCase()} dans ${DEPTS_INFO[code].nom} (Proba ${proba}% | -${pertes} agents, -5% Ctrl)`);
      }
      G.controle = Math.round(Object.values(DEPTS_INFO).reduce((a, d) => a + d.ctrl, 0) / 15);
    }
  });
  msg(`🚁 Opération <b>${mode.toUpperCase()}</b> lancée dans ${DEPTS_INFO[code].nom} (Durée matériel : <b>${dureeReelle}j</b> | Probabilité : <b>${proba}%</b>).`);
  actualiser();
}

// 6. Interconnexion des crises avec la population et les départements
const _ancienResoudreCrise = resoudreCrise;
resoudreCrise = function(idCrise, optNum) {
  if (idCrise === 'cr_vie') {
    propagerTensionDept('ou', optNum === 1 ? -7 : +6);
    propagerTensionDept('su', optNum === 1 ? -5 : +4);
    if (optNum === 2) ajusterPopulationGlobale(-0.01, 'ou');
  } else if (idCrise === 'cr_douane') {
    propagerTensionDept('ar', optNum === 1 ? -6 : +5);
    if (optNum === 2) G.agr.autosuffisance = Math.max(0, G.agr.autosuffisance - 2);
  } else if (idCrise === 'cr_joie') {
    propagerTensionDept('ou', -5);
    ajusterPopulationGlobale(+0.02, 'ou');
  }
  _ancienResoudreCrise(idCrise, optNum);
};

// 7. Interconnexion Santé & Agriculture avec la population et l'emploi
const _ancienActSoc = actSoc;
actSoc = function(t, cout) {
  _ancienActSoc(t, cout);
  if (t === 'hueh' || t === 'med') ajusterPopulationGlobale(+0.03);
  if (t === 'rel') { ajusterPopulationGlobale(+0.02, 'ou'); propagerTensionDept('ou', -5); }
};

const _ancienLancerCultures = lancerCultures;
lancerCultures = function() {
  _ancienLancerCultures();
  G.taux_chomage = Math.max(0, Math.round((G.taux_chomage - 0.3) * 10) / 10);
  G.taux_travail = Math.min(100, Math.round((G.taux_travail + 0.3) * 10) / 10);
  ajusterPopulationGlobale(+0.01);
};

actualiser();
if (typeof afficherMenuPrincipal === 'function') afficherMenuPrincipal();
