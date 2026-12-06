const CONFIG_COULEURS_CARTE = [
  { min: 80, couleur: "#15803d" },
  { min: 60, couleur: "#22c55e" },
  { min: 40, couleur: "#d97706" },
  { min: 20, couleur: "#dc2626" },
  { min: 0,  couleur: "#7f1d1d" }
];

function obtenirCouleurControle(ctrl) {
  for (const palier of CONFIG_COULEURS_CARTE) {
    if (ctrl >= palier.min) return palier.couleur;
  }
  return "#7f1d1d";
}

function detecterCodeDeptGeoJson(props) {
  if (!props) return 'ou';
  const texte = Object.values(props).join(' ').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (texte.includes('nord-est') || texte.includes('nord est') || texte.includes('ht-ne') || texte.includes('htne')) return 'ne';
  if (texte.includes('nord-ouest') || texte.includes('nord ouest') || texte.includes('ht-no') || texte.includes('htno')) return 'no';
  if (texte.includes('sud-est') || texte.includes('sud est') || texte.includes('ht-se') || texte.includes('htse')) return 'se';
  if (texte.includes('grand') || texte.includes('ht-ga') || texte.includes('htga')) return 'ga';
  if (texte.includes('artibonite') || texte.includes('ht-ar') || texte.includes('htar')) return 'ar';
  if (texte.includes('centre') || texte.includes('ht-ce') || texte.includes('htce')) return 'ce';
  if (texte.includes('nippes') || texte.includes('ht-ni') || texte.includes('htni')) return 'ni';
  if (texte.includes('nord') || texte.includes('ht-nd') || texte.includes('htnd')) return 'n';
  if (texte.includes('sud') || texte.includes('ht-sd') || texte.includes('htsd')) return 'su';
  return 'ou';
}

const GPS_CENTRES_DEPTS = {
  no: { lat: 19.83, lng: -73.05, nom: "Nord-Ouest" },
  n:  { lat: 19.65, lng: -72.30, nom: "Nord" },
  ne: { lat: 19.55, lng: -71.85, nom: "Nord-Est" },
  ar: { lat: 19.35, lng: -72.55, nom: "Artibonite" },
  ce: { lat: 19.05, lng: -72.00, nom: "Centre" },
  ou: { lat: 18.58, lng: -72.30, nom: "Ouest" },
  se: { lat: 18.26, lng: -72.45, nom: "Sud-Est" },
  ni: { lat: 18.42, lng: -73.35, nom: "Nippes" },
  ga: { lat: 18.52, lng: -74.10, nom: "Grand'Anse" },
  su: { lat: 18.22, lng: -73.85, nom: "Sud" }
};

const GPS_ILES = {
  gonave:    { lat: 18.841, lng: -73.035, nom: "Gonâve" },
  tortue:    { lat: 20.055, lng: -72.792, nom: "Tortue" },
  vache:     { lat: 18.075, lng: -73.688, nom: "Île-à-Vache" },
  cayemites: { lat: 18.618, lng: -73.752, nom: "Cayemites" },
  navasse:   { lat: 18.402, lng: -75.012, nom: "Navasse" }
};

const ROUTES_GPS_NAT = [
  [[18.594, -72.307], [19.110, -72.695], [19.446, -72.688], [19.759, -72.201]],
  [[18.594, -72.307], [18.445, -73.088], [18.194, -73.746], [18.641, -74.118]],
  [[18.594, -72.307], [18.835, -72.102], [19.146, -72.015], [19.759, -72.201]],
  [[18.594, -72.307], [18.234, -72.535]]
];

const PROJETS_ROUTES_GPS = {
  r_no: [[19.446, -72.688], [19.935, -72.833]],
  r_ga: [[18.194, -73.746], [18.641, -74.118]],
  r_ce: [[19.146, -72.015], [19.665, -71.838]]
};

function genererSvgHorsLigneGeoJson() {
  if (typeof HAITI_GEOJSON === 'undefined') {
    return '<text x="320" y="195" fill="#e0f2fe" text-anchor="middle">Fichier haiti_depts.js non chargé</text>';
  }
  const minLng = -75.2, maxLng = -71.55, minLat = 17.95, maxLat = 20.15;
  const projX = (lng) => Math.round(((lng - minLng) / (maxLng - minLng)) * 620 + 10);
  const projY = (lat) => Math.round(((maxLat - lat) / (maxLat - minLat)) * 370 + 10);

  const listeTerritoires = Object.values(DEPTS_INFO);
  const nbTerritoires = listeTerritoires.length || 15;
  const tensionGlobale = Math.round(listeTerritoires.reduce((acc, d) => acc + (d.tension || 60), 0) / nbTerritoires);
  const controleGlobal = Math.round(listeTerritoires.reduce((acc, d) => acc + (d.ctrl || 0), 0) / nbTerritoires);
  const totalFadhDep = Object.values(G.fadh?.dep || {}).reduce((a, b) => a + b, 0);
  const totalPnhDep = Object.values(G.pnh?.dep || {}).reduce((a, b) => a + b, 0);
  const totalEcoles = listeTerritoires.reduce((acc, d) => acc + (d.ecoles || 0), 0);
  const totalHopitaux = listeTerritoires.reduce((acc, d) => acc + (d.hopitaux || 0), 0);
  const colTension = tensionGlobale >= 70 ? "#ef4444" : (tensionGlobale >= 45 ? "#fbbf24" : "#10b981");

  let pathsHtml = '<defs><radialGradient id="merBleue" cx="42%" cy="48%" r="70%"><stop offset="0%" stop-color="#075985" /><stop offset="45%" stop-color="#082f49" /><stop offset="100%" stop-color="#041527" /></radialGradient></defs>';
  pathsHtml += '<rect x="0" y="0" width="640" height="390" fill="url(#merBleue)" />';
  pathsHtml += '<text x="200" y="135" fill="#7dd3fc" opacity="0.28" font-size="10" font-weight="bold" letter-spacing="2">GOLFE DE LA GONÂVE</text>';
  pathsHtml += '<text x="230" y="376" fill="#7dd3fc" opacity="0.35" font-size="11" font-weight="bold" letter-spacing="2">MER DES CARAÏBES</text>';
  pathsHtml += '<polygon points="596,84 640,78 640,372 594,365 601,323 569,296 589,257 577,212 615,168 604,128" fill="#0f172a" stroke="#334155" stroke-width="1.2" />';
  pathsHtml += '<text x="624" y="225" fill="#64748b" font-size="9" font-weight="bold" text-anchor="middle" transform="rotate(90 624,225)" letter-spacing="1.5">RÉP. DOMINICAINE</text>';

  HAITI_GEOJSON.features.forEach(f => {
    const code = detecterCodeDeptGeoJson(f.properties);
    const info = DEPTS_INFO[code];
    if (!info) return;
    const isSel = (deptSelectionne === code);
    const col = obtenirCouleurControle(info.ctrl);
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    polys.forEach(poly => {
      const d = poly.map(ring => 'M' + ring.map(([lng, lat]) => `${projX(lng)},${projY(lat)}`).join(' L') + ' Z').join(' ');
      pathsHtml += `<path class="dept-poly ${isSel ? 'sel' : ''}" style="fill:${col}" d="${d}" onclick="choisirDept('${code}')"><title>${info.nom} (${info.ctrl}%)</title></path>`;
    });
  });

  ROUTES_GPS_NAT.forEach(pts => {
    const pStr = pts.map(([lat, lng]) => `${projX(lng)},${projY(lat)}`).join(' ');
    pathsHtml += `<polyline class="route-nat" points="${pStr}" />`;
  });

  (G.routes_construites || []).forEach(id => {
    if (PROJETS_ROUTES_GPS[id]) {
      const pStr = PROJETS_ROUTES_GPS[id].map(([lat, lng]) => `${projX(lng)},${projY(lat)}`).join(' ');
      pathsHtml += `<polyline points="${pStr}" fill="none" stroke="#38bdf8" stroke-width="3" />`;
    }
  });

  Object.keys(GPS_ILES).forEach(code => {
    const pos = GPS_ILES[code];
    const info = DEPTS_INFO[code];
    const isSel = (deptSelectionne === code);
    const col = obtenirCouleurControle(info.ctrl);
    const x = projX(pos.lng), y = projY(pos.lat);
    pathsHtml += `<circle cx="${x}" cy="${y}" r="7" fill="${col}" stroke="${isSel ? '#fbbf24' : '#ffffff'}" stroke-width="${isSel ? 2.5 : 1.2}" style="cursor:pointer;" onclick="choisirDept('${code}')"><title>${info.nom} (${info.ctrl}%)</title></circle>`;
    pathsHtml += `<text x="${x}" y="${y - 10}" class="dept-txt" style="font-size:8px;">${pos.nom}</text>`;
  });

  Object.keys(GPS_CENTRES_DEPTS).forEach(code => {
    const c = GPS_CENTRES_DEPTS[code];
    const ctrl = DEPTS_INFO[code].ctrl;
    pathsHtml += `<text x="${projX(c.lng)}" y="${projY(c.lat)}" class="dept-txt">${c.nom} (${ctrl}%)</text>`;
  });

  pathsHtml += '<g transform="translate(12, 12)">' +
    '<rect x="0" y="0" width="192" height="86" rx="6" fill="#0b1322" fill-opacity="0.92" stroke="#d4af37" stroke-width="1.2" />' +
    '<text x="10" y="16" fill="#d4af37" font-size="9.5" font-weight="bold">VUE GLOBALE TERRITOIRE</text>' +
    '<line x1="8" y1="22" x2="184" y2="22" stroke="#334155" stroke-width="0.8" />' +
    '<text x="10" y="36" fill="#cbd5e1" font-size="9">Tension totale :</text>' +
    '<text x="182" y="36" fill="' + colTension + '" font-size="9.5" font-weight="bold" text-anchor="end">' + tensionGlobale + '/100</text>' +
    '<text x="10" y="50" fill="#cbd5e1" font-size="9">Controle global :</text>' +
    '<text x="182" y="50" fill="#60a5fa" font-size="9.5" font-weight="bold" text-anchor="end">' + controleGlobal + '%</text>' +
    '<text x="10" y="64" fill="#cbd5e1" font-size="9">Garnisons :</text>' +
    '<text x="182" y="64" fill="#10b981" font-size="8.8" font-weight="bold" text-anchor="end">' + totalFadhDep.toLocaleString('fr-FR') + ' FAdH | ' + totalPnhDep.toLocaleString('fr-FR') + ' PNH</text>' +
    '<text x="10" y="78" fill="#cbd5e1" font-size="9">Batiments :</text>' +
    '<text x="182" y="78" fill="#f8fafc" font-size="8.8" font-weight="bold" text-anchor="end">' + totalEcoles.toLocaleString('fr-FR') + ' Ec. | ' + totalHopitaux.toLocaleString('fr-FR') + ' Hop.</text>' +
  '</g>';

  return pathsHtml;
}
