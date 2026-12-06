let profilActuelNom = "Mandat Transition 1";

function obtenirListeProfils() {
  try {
    return JSON.parse(localStorage.getItem('haiti2026_profils') || '{}');
  } catch (e) {
    return {};
  }
}

function sauvegarderPartie(silencieux = false) {
  const profils = obtenirListeProfils();
  const nom = G.nom_profil || profilActuelNom || "Mandat Transition 1";
  G.nom_profil = nom;
  profils[nom] = {
    G: G,
    DEPTS_INFO: DEPTS_INFO,
    indexCrise: typeof indexCrise !== 'undefined' ? indexCrise : 0,
    dernierTrimestreTraite: typeof dernierTrimestreTraite !== 'undefined' ? dernierTrimestreTraite : 0,
    dateSauvegarde: new Date().toLocaleString('fr-FR')
  };
  localStorage.setItem('haiti2026_profils', JSON.stringify(profils));
  localStorage.setItem('haiti2026_dernier_profil', nom);
  if (!silencieux && typeof msg === 'function') {
    msg(`💾 <strong>Profil « ${nom} » sauvegardé</strong> !`);
  }
}

function chargerProfilNomme(nom) {
  const profils = obtenirListeProfils();
  const p = profils[nom];
  if (!p) {
    if (typeof msg === 'function') msg("❌ Profil introuvable.", true);
    return;
  }
  profilActuelNom = nom;
  localStorage.setItem('haiti2026_dernier_profil', nom);
  Object.assign(G, p.G);
  Object.assign(DEPTS_INFO, p.DEPTS_INFO);
  G.nom_profil = nom;
  if (typeof indexCrise !== 'undefined') indexCrise = p.indexCrise || 0;
  if (typeof dernierTrimestreTraite !== 'undefined') dernierTrimestreTraite = p.dernierTrimestreTraite || 0;
  const zMod = document.getElementById('zone-modale');
  if (zMod) zMod.innerHTML = '';
  if (typeof msg === 'function') msg(`📂 <strong>Profil « ${nom} » chargé</strong> (Jour ${G.jour_total}/1826).`);
  if (typeof actualiser === 'function') actualiser();
}

function supprimerProfilNomme(nom) {
  const profils = obtenirListeProfils();
  delete profils[nom];
  localStorage.setItem('haiti2026_profils', JSON.stringify(profils));
  if (localStorage.getItem('haiti2026_dernier_profil') === nom) {
    localStorage.removeItem('haiti2026_dernier_profil');
  }
  afficherMenuPrincipal();
}

function demarrerNouveauProfil() {
  const saisie = document.getElementById('in-nom-profil')?.value.trim();
  const nom = saisie || `Mandat ${Object.keys(obtenirListeProfils()).length + 1}`;
  const diff = document.getElementById('in-diff-jeu')?.value || 'facile';
  profilActuelNom = nom;
  localStorage.setItem('haiti2026_dernier_profil', nom);
  if (typeof afficherIntroduction === 'function') afficherIntroduction(diff, nom);
}

function afficherMenuPrincipal() {
  const profils = obtenirListeProfils();
  const noms = Object.keys(profils);
  const dernier = localStorage.getItem('haiti2026_dernier_profil');
  const profilReprendre = (dernier && profils[dernier]) ? dernier : (noms[0] || null);

  let btnReprendreHtml = '';
  if (profilReprendre) {
    const infoRep = profils[profilReprendre];
    btnReprendreHtml = `<button class="btn-or" style="width:100%; font-size:1.05em; padding:12px; margin-bottom:10px; border:2px solid #fbbf24;" onclick="chargerProfilNomme('${profilReprendre.replace(/'/g, "\\'")}')">
      ▶️ REPRENDRE LA PARTIE (${profilReprendre})<br>
      <small style="font-weight:normal; color:#fef3c7;">Jour ${infoRep.G.jour_total}/1826 — ${infoRep.G.date_texte} | Trésor : ${infoRep.G.tresorerie.toFixed(1)} Mds HTG</small>
    </button>`;
  }

  let listeProfilsHtml = noms.length > 0 ? noms.map(n => {
    const p = profils[n];
    const safeN = n.replace(/'/g, "\\'");
    return `<div style="display:flex; justify-content:space-between; align-items:center; background:#0f172a; border:1px solid #334155; padding:7px 10px; border-radius:5px; margin-bottom:5px; text-align:left;">
      <div>
        <strong style="color:#38bdf8;">👤 ${n}</strong> <small style="color:#94a3b8;">(${(p.G.difficulte || 'facile').toUpperCase()})</small><br>
        <small style="color:#cbd5e1;">Jour ${p.G.jour_total}/1826 • Trésor : ${p.G.tresorerie.toFixed(1)} Mds HTG</small>
      </div>
      <div style="display:flex; gap:5px;">
        <button class="btn-vert" style="width:auto; margin:0; padding:5px 9px;" onclick="chargerProfilNomme('${safeN}')">📂 Charger</button>
        <button style="background:#7f1d1d; border-color:#ef4444; padding:5px 8px;" onclick="supprimerProfilNomme('${safeN}')">🗑</button>
      </div>
    </div>`;
  }).join('') : `<div style="color:#94a3b8; font-size:0.85em; padding:8px;">Aucun profil sauvegardé pour le moment.</div>`;

  const zMod = document.getElementById('zone-modale');
  if (!zMod) return;
  zMod.innerHTML = `<div class="modal-overlay" style="background: linear-gradient(rgba(6, 11, 20, 0.45), rgba(6, 11, 20, 0.68)), url('fond_accueil.png') center center / contain no-repeat #060b14 !important;">
    <div class="modal-box" style="border-color:#d4af37; max-width:580px; text-align:center; background:#0b1322; max-height:92vh; overflow-y:auto;">
      <h1 style="color:#d4af37; margin:4px 0; font-size:1.7em;">🇭🇹 HAÏTI 2026 : LA TRANSITION</h1>
      <p style="color:#94a3b8; font-size:0.9em; margin-bottom:14px;">Simulation Géopolitique, Économique et Institutionnelle</p>
      ${btnReprendreHtml}
      <div style="background:#0f172a; padding:12px; border-radius:6px; border:1px solid #334155; margin-bottom:12px; text-align:left;">
        <div style="color:#10b981; font-weight:bold; font-size:0.9em; margin-bottom:8px;">🏛 CRÉER UN NOUVEAU PROFIL DE MANDAT</div>
        <label style="color:#cbd5e1; font-size:0.82em; display:block; margin-bottom:3px;">👤 Nom du Président / Profil :</label>
        <input type="text" id="in-nom-profil" placeholder="Ex: Président Jean-Baptiste" style="width:100%; box-sizing:border-box; background:#1e293b; color:#fff; border:1px solid #475569; padding:7px; border-radius:4px; margin-bottom:8px;">
        <label style="color:#fbbf24; font-size:0.82em; display:block; margin-bottom:3px;">🎚 Niveau de Difficulté :</label>
        <select id="in-diff-jeu" style="width:100%; background:#1e293b; color:#fff; border:1px solid #475569; padding:7px; border-radius:4px; margin-bottom:10px;">
          <option value="facile">🟢 FACILE — 20 Mds HTG | Tension 50 | Aides 80%</option>
          <option value="normal">🟡 NORMAL — 15 Mds HTG | Tension 70 | Aides 50%</option>
          <option value="difficile">🔴 DIFFICILE — 10 Mds HTG | Tension 88 | Aides 25%</option>
        </select>
        <button class="btn-vert" style="font-size:1em; padding:10px; margin:0;" onclick="demarrerNouveauProfil()">🚀 COMMENCER CE NOUVEAU MANDAT</button>
      </div>
      <div style="background:#0b1322; border:1px solid #334155; border-radius:6px; padding:10px;">
        <div style="color:#d4af37; font-weight:bold; font-size:0.88em; margin-bottom:6px; text-align:left;">📂 PROFILS SAUVEGARDÉS (${noms.length})</div>
        ${listeProfilsHtml}
      </div>
    </div>
  </div>`;
}
