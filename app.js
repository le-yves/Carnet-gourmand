/* Mon Carnet Gourmand — application (V1) */
(function () {
  'use strict';

  const P = window.CGParser;
  const CFG = window.CG_CONFIG || {};
  const MODE_ESSAI = !CFG.API_URL;
  const $app = document.getElementById('app');
  const LS = { code: 'cg_code', cache: 'cg_cache_v1', essai: 'cg_essai_v1', liste: 'cg_liste', frigo: 'cg_frigo' };
  const VERSION = '1.0';

  const CATEGORIES_DEFAUT = ['Entrées', 'Apéritifs', 'Viandes', 'Poissons', 'Légumes', 'Pâtes', 'Riz', 'Salades', 'Soupes',
    'Plats mijotés', 'Desserts', 'Pâtisseries', 'Gâteaux', 'Petit-déjeuner', 'Recettes rapides', 'Cuisine du monde'];
  const SOUS_DEFAUT = { 'Desserts': ['Desserts de Noël', 'Desserts healthy'] };
  const TEINTES = ['#E4E7CF', '#F0DCC4', '#E5C4AE', '#F1D6C6', '#D9E2C8', '#EEDCB0', '#F0D2B2', '#DCE6CC', '#E2C2A4', '#EFD7CC', '#F2E3B8', '#E9D6BE'];
  const COLLECTIONS_DEPART = ['Mes recettes préférées', 'Recettes de famille', 'Recettes de fêtes', 'Recettes faciles',
    'Recettes du dimanche', 'Recettes à tester', 'Mes desserts préférés'];
  const SUBS_DEPART = [
    ['crème fraîche', 'yaourt grec, fromage blanc, mascarpone allongé d\'un peu de lait, crème de coco'],
    ['crème liquide', 'lait + un peu de beurre fondu, lait de coco, crème végétale'],
    ['beurre (pâtisserie)', 'huile neutre (80 % du poids), compote de pommes, purée d\'amande'],
    ['œuf (pâtisserie)', '1 c. à s. de graines de lin moulues + 3 c. à s. d\'eau, ½ banane écrasée, 60 g de compote'],
    ['lait', 'lait végétal (avoine, amande, soja), eau + un peu de crème'],
    ['sucre', 'miel ou sirop d\'érable (un peu moins), sucre de coco'],
    ['farine de blé', 'fécule de maïs (pour lier), farine de riz ou de sarrasin'],
    ['levure chimique', '½ c. à c. de bicarbonate + 1 c. à s. de jus de citron ou de vinaigre'],
    ['parmesan', 'grana padano, pecorino, comté vieux'],
    ['mascarpone', 'ricotta, fromage frais type Saint-Moret'],
    ['vin blanc (cuisine)', 'bouillon + un trait de vinaigre ou de jus de citron'],
    ['échalote', 'oignon (un peu moins), oignon nouveau'],
    ['bouillon', 'eau + herbes + un peu de sauce soja'],
    ['chapelure', 'biscottes écrasées, flocons d\'avoine mixés, poudre d\'amande'],
    ['citron', 'vinaigre de cidre (pour l\'acidité), citron vert']
  ];
  const BASIQUES = ['sel', 'poivre', 'huile', 'huile d olive', 'eau', 'sucre', 'farine', 'beurre', 'vinaigre', 'epice', 'herbes de provence'];

  const S = {
    data: { Recettes: [], Collections: [], Menus: [], Listes: [], Articles: [], Substitutions: [], Reglages: [] },
    pile: [], portions: {}, semaine: 0, brouillon: null, edit: null, minuteurs: [], frigo: [], vue: '', wakeLock: null, voix: null
  };

  // ------------------------------------------------------------------
  // Icônes
  // ------------------------------------------------------------------
  const I = {
    home: 'M3 11l9-7 9 7M5 10v10h14V10',
    book: 'M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1zM21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z',
    cal: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4',
    cart: 'M3 4h2l2.5 11h11L21 7H6.5M9 20.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 20.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
    ai: 'M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8zM19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z',
    hat: 'M7 17v3h10v-3M7 17a4 4 0 0 1-1-7.9A5 5 0 0 1 12 4a5 5 0 0 1 6 5.1A4 4 0 0 1 17 17z',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    plus: 'M12 5v14M5 12h14',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    back: 'M15 5l-7 7 7 7',
    close: 'M6 6l12 12M18 6L6 18',
    share: 'M12 3v12M7 8l5-5 5 5M5 13v7h14v-7',
    dots: 'M5 12h.01M12 12h.01M19 12h.01',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 1.5M10 2h4',
    users: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
    video: 'M5 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM16 10l5-3v10l-5-3',
    text: 'M5 6h14M5 10h14M5 14h10M5 18h7',
    speaker: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
    mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
    check: 'M5 12l5 5 9-10',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    print: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    filter: 'M4 6h16M7 12h10M10 18h4',
    up: 'M12 19V5M6 11l6-6 6 6',
    down: 'M12 5v14M6 13l6 6 6-6',
    shuffle: 'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5'
  };
  function ico(n, s, c, w) {
    return '<svg width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="' + (c || 'currentColor') +
      '" stroke-width="' + (w || 1.7) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + I[n] + '"/></svg>';
  }
  function coeur(on, s) {
    return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="' + (on ? '#A9532F' : 'none') +
      '" stroke="#A9532F" stroke-width="1.8" aria-hidden="true"><path d="' + I.heart + '"/></svg>';
  }

  // ------------------------------------------------------------------
  // Outils
  // ------------------------------------------------------------------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function uid() { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-5); }
  function num(v) { if (v === '' || v == null) return null; const n = Number(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
  function maintenant() { return new Date().toISOString(); }
  function norm(s) { return P.sansAccents(s); }
  function teinte(s) { let h = 0; String(s || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return TEINTES[h % TEINTES.length]; }
  function cssUrl(u) { return "url('" + String(u).replace(/['\\\n]/g, encodeURIComponent) + "')"; }
  function fondPhoto(url, cle, extra) {
    return 'style="' + (url ? 'background-image:' + esc(cssUrl(url)) : 'background-color:' + teinte(cle)) + ';' + (extra || '') + '"';
  }
  function classePhoto(url) { return 'photo' + (url ? '' : ' vide'); }
  function duree(min) {
    min = num(min); if (!min) return '';
    if (min < 60) return min + ' min';
    const h = Math.floor(min / 60), m = min % 60;
    return h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : '');
  }
  function totalMin(r) { return (num(r.prep_min) || 0) + (num(r.cuisson_min) || 0); }
  function metaRecette(r) {
    const t = totalMin(r);
    return [t ? duree(t) : '', r.difficulte || '', num(r.personnes) ? num(r.personnes) + ' pers.' : ''].filter(Boolean).join(' · ');
  }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function lundi(offset) {
    const d = new Date(); d.setHours(12, 0, 0, 0);
    const j = (d.getDay() + 6) % 7; d.setDate(d.getDate() - j + 7 * (offset || 0)); return d;
  }
  const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  function toast(msg, ms) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, ms || 2600);
  }
  function chargement(on, msg) {
    let el = document.getElementById('chargement');
    if (on) {
      if (!el) { el = document.createElement('div'); el.id = 'chargement'; el.className = 'chargement'; document.body.appendChild(el); }
      el.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;gap:12px"><div class="roue"></div>' + (msg ? '<b class="doux">' + esc(msg) + '</b>' : '') + '</div>';
    } else if (el) el.remove();
  }
  function fenetre(html, bind) {
    const v = document.createElement('div'); v.className = 'voile';
    v.innerHTML = '<div class="fenetre" role="dialog" aria-modal="true">' + html + '</div>';
    v.addEventListener('click', function (e) { if (e.target === v || e.target.closest('[data-fermer]')) v.remove(); });
    document.body.appendChild(v);
    if (bind) bind(v.querySelector('.fenetre'), function () { v.remove(); });
    return v;
  }
  function confirmer(msg, oui) {
    fenetre('<h2>' + esc(msg) + '</h2><div class="grille g2"><button class="btn clair" data-fermer>Annuler</button><button class="btn danger" id="oui">Confirmer</button></div>',
      function (f, close) { f.querySelector('#oui').onclick = function () { close(); oui(); }; });
  }
  function erreur(e) { console.error(e); toast((e && e.message) || 'Une erreur est survenue', 4000); }

  // redimensionne une photo avant envoi
  function lireImage(file, max, qualite) {
    return new Promise(function (ok, ko) {
      const fr = new FileReader();
      fr.onerror = ko;
      fr.onload = function () {
        const img = new Image();
        img.onerror = function () { ko(new Error('Image illisible')); };
        img.onload = function () {
          const r = Math.min(1, (max || 1400) / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          ok(c.toDataURL('image/jpeg', qualite || 0.82));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function choisirFichiers(multiple) {
    return new Promise(function (ok) {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (multiple) inp.multiple = true;
      inp.onchange = function () { ok(Array.prototype.slice.call(inp.files || [])); };
      inp.click();
    });
  }
  async function envoyerPhoto(file, nom) {
    const dataUrl = await lireImage(file, MODE_ESSAI ? 900 : 1400, MODE_ESSAI ? 0.7 : 0.82);
    const r = await api('uploadPhoto', { dataUrl: dataUrl, nom: nom || 'photo' });
    return r.url;
  }

  // ------------------------------------------------------------------
  // Données : Google (Apps Script) ou mode essai (sur le téléphone)
  // ------------------------------------------------------------------
  let file = Promise.resolve();
  function api(action, payload) {
    if (MODE_ESSAI) return Promise.resolve().then(function () { return essai(action, payload || {}); });
    const corps = JSON.stringify(Object.assign({ code: localStorage.getItem(LS.code) || '', action: action }, payload || {}));
    return fetch(CFG.API_URL, { method: 'POST', body: corps, redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) { const e = new Error(j.message || j.erreur || 'Erreur'); e.code = j.erreur; throw e; }
        return j.data;
      }, function (e) {
        if (e && e.code) throw e;
        throw new Error('Pas de connexion avec Google. Vérifie le réseau.');
      });
  }
  // écritures en file d'attente (l'une après l'autre)
  function ecrireFond(action, payload) {
    file = file.then(function () { return api(action, payload); }).catch(function (e) {
      toast('Non enregistré : ' + (e.message || e), 4500);
    });
    return file;
  }

  function essaiDonnees() {
    try { const d = JSON.parse(localStorage.getItem(LS.essai) || 'null'); if (d) return d; } catch (e) { /* vide */ }
    const d = { Recettes: [], Collections: [], Menus: [], Listes: [], Articles: [], Substitutions: [], Reglages: [] };
    COLLECTIONS_DEPART.forEach(function (n, i) { d.Collections.push({ id: uid(), nom: n, couverture: '', ordre: i }); });
    SUBS_DEPART.forEach(function (s) { d.Substitutions.push({ id: uid(), ingredient: s[0], remplacement: s[1] }); });
    return d;
  }
  function essaiSauver(d) {
    try { localStorage.setItem(LS.essai, JSON.stringify(d)); }
    catch (e) { throw new Error('Mémoire du téléphone pleine en mode essai : supprime quelques photos.'); }
  }
  function essai(action, p) {
    const d = essaiDonnees();
    switch (action) {
      case 'ping': return { version: 'essai' };
      case 'getAll': essaiSauver(d); return d;
      case 'upsert': {
        const t = d[p.table]; const i = t.findIndex(function (x) { return x.id === p.row.id; });
        if (i >= 0) t[i] = p.row; else t.push(p.row); essaiSauver(d); return p.row;
      }
      case 'upsertMany': {
        const t = d[p.table];
        p.rows.forEach(function (row) { const i = t.findIndex(function (x) { return x.id === row.id; }); if (i >= 0) t[i] = row; else t.push(row); });
        essaiSauver(d); return p.rows;
      }
      case 'remove': {
        const ids = p.ids || [p.id]; d[p.table] = d[p.table].filter(function (x) { return ids.indexOf(x.id) < 0; }); essaiSauver(d); return {};
      }
      case 'uploadPhoto': return { url: p.dataUrl };
      case 'importUrl': throw new Error('En mode essai, l\'import par lien n\'est pas disponible : utilise « Texte » ou relie l\'appli à Google (voir tuto).');
      case 'ocr': throw new Error('En mode essai, la lecture des captures n\'est pas disponible. Astuce iPhone : touche longuement le texte dans la photo, « Tout sélectionner », « Copier », puis colle-le dans « Texte ».');
      default: throw new Error('Action inconnue');
    }
  }

  function cacheSauver() {
    if (MODE_ESSAI) return;
    try { localStorage.setItem(LS.cache, JSON.stringify(S.data)); } catch (e) { /* cache plein : pas grave */ }
  }
  function normaliserDonnees(d) {
    const out = {};
    Object.keys(S.data).forEach(function (k) { out[k] = Array.isArray(d[k]) ? d[k] : []; });
    out.Recettes.forEach(function (r) {
      r.ingredients = Array.isArray(r.ingredients) ? r.ingredients : [];
      r.etapes = Array.isArray(r.etapes) ? r.etapes : [];
      r.collections = Array.isArray(r.collections) ? r.collections : [];
      r.photos = Array.isArray(r.photos) ? r.photos : [];
      r.favori = r.favori === true || r.favori === 'TRUE' || r.favori === 'true';
      r.sous_categorie = r.sous_categorie || '';
    });
    out.Articles.forEach(function (a) { a.coche = a.coche === true || a.coche === 'TRUE' || a.coche === 'true'; a.q = num(a.q); });
    return out;
  }
  function majLocal(table, row) {
    const t = S.data[table]; const i = t.findIndex(function (x) { return x.id === row.id; });
    if (i >= 0) t[i] = row; else t.push(row);
  }
  function sauver(table, row) {
    if (!row.id) row.id = uid();
    majLocal(table, row); cacheSauver();
    ecrireFond('upsert', { table: table, row: row });
    return row;
  }
  function sauverPlusieurs(table, rows) {
    if (!rows.length) return;
    rows.forEach(function (r) { if (!r.id) r.id = uid(); majLocal(table, r); }); cacheSauver();
    ecrireFond('upsertMany', { table: table, rows: rows });
  }
  function supprimer(table, ids) {
    ids = [].concat(ids);
    S.data[table] = S.data[table].filter(function (x) { return ids.indexOf(x.id) < 0; }); cacheSauver();
    ecrireFond('remove', { table: table, ids: ids });
  }
  function recette(id) { return S.data.Recettes.find(function (r) { return r.id === id; }); }
  function collection(id) { return S.data.Collections.find(function (c) { return c.id === id; }); }
  function reglage(id, def) { const r = S.data.Reglages.find(function (x) { return x.id === id; }); return r && r.valeur != null ? r.valeur : def; }
  function categories() { const c = reglage('categories', null); return Array.isArray(c) && c.length ? c : CATEGORIES_DEFAUT; }
  function sousCategories(cat) {
    const m = reglage('sous_categories', null);
    const map = m && typeof m === 'object' && !Array.isArray(m) ? m : SOUS_DEFAUT;
    return Array.isArray(map[cat]) ? map[cat] : [];
  }
  function nomCategorie(r) { return [r.categorie, r.sous_categorie].filter(Boolean).join(' › '); }
  function collectionsTriees() { return S.data.Collections.slice().sort(function (a, b) { return (num(a.ordre) || 0) - (num(b.ordre) || 0); }); }

  // ------------------------------------------------------------------
  // Recherche intelligente
  // ------------------------------------------------------------------
  function texteRecherche(r) {
    return norm([r.titre, r.categorie, r.sous_categorie, (r.ingredients || []).map(function (i) { return i.nom || i.texte; }).join(' '), r.notes, r.astuces, r.source_nom].join(' '));
  }
  function chercher(q, liste) {
    const mots = norm(q).split(/\s+/).filter(function (m) { return m.length > 1; });
    if (!mots.length) return liste;
    return liste.map(function (r) {
      const t = texteRecherche(r), titre = norm(r.titre);
      let score = 0;
      for (let i = 0; i < mots.length; i++) {
        const m = mots[i], racine = m.length > 4 ? m.slice(0, -1) : m;
        if (titre.indexOf(racine) >= 0) score += 3; else if (t.indexOf(racine) >= 0) score += 1; else return null;
      }
      return { r: r, s: score };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.r; });
  }

  // ------------------------------------------------------------------
  // Morceaux d'interface
  // ------------------------------------------------------------------
  function nav(actif) {
    const items = [['accueil', 'Accueil', 'home'], ['recettes', 'Recettes', 'book'], ['menus', 'Menus', 'cal'], ['courses', 'Courses', 'cart'], ['assistant', 'Assistant', 'ai']];
    return '<nav class="nav" aria-label="Navigation principale">' + items.map(function (it) {
      return '<a href="#/' + it[0] + '" class="' + (it[0] === actif ? 'on' : '') + '"' + (it[0] === actif ? ' aria-current="page"' : '') + '>' + ico(it[2], 24, 'currentColor', 1.6) + it[1] + '</a>';
    }).join('') + '</nav>';
  }
  function fabImport() {
    return '<a class="fab" href="#/importer" aria-label="Importer une recette">' + ico('plus', 26, '#fff', 2) + '</a>';
  }
  function tuileRecette(r) {
    return '<a class="tuile-rec" href="#/recette/' + esc(r.id) + '"><div class="' + classePhoto(r.photo) + '" ' + fondPhoto(r.photo, r.titre) + '></div>' +
      '<div class="ligne" style="justify-content:space-between;align-items:flex-start;gap:4px"><span class="nom">' + esc(r.titre) + '</span>' + (r.favori ? coeur(true, 15) : '') + '</div></a>';
  }
  function carteRecette(r) {
    return '<div class="carte-rec"><a href="#/recette/' + esc(r.id) + '" class="' + classePhoto(r.photo) + '" ' + fondPhoto(r.photo, r.titre) + ' aria-label="' + esc(r.titre) + '"></a>' +
      '<a href="#/recette/' + esc(r.id) + '" style="flex:1;min-width:0"><div class="nom">' + esc(r.titre) + '</div><div class="meta">' + esc(metaRecette(r)) + '</div>' +
      (r.source_nom ? '<div class="petit" style="color:var(--sauge);font-weight:700;margin-top:3px">' + esc(r.source_nom) + '</div>' : '') + '</a>' +
      '<button class="coeur" data-act="favori" data-id="' + esc(r.id) + '" aria-label="' + (r.favori ? 'Retirer des favoris' : 'Ajouter aux favoris') + '">' + coeur(r.favori) + '</button></div>';
  }
  function deco(nom, style) { return '<img class="deco" src="assets/deco/' + nom + '.png" alt="" style="' + style + '">'; }

  // ------------------------------------------------------------------
  // Écran : code familial
  // ------------------------------------------------------------------
  function vCode(msg) {
    S.vue = 'code';
    $app.innerHTML = '<div class="accueil-code">' + deco('lemons', 'left:-10px;top:-6px;width:150px') + deco('sprig', 'right:-6px;top:10px;width:140px') +
      '<div>' + ico('hat', 40, '#A9532F', 1.5) + '<h1 style="margin-top:6px"><span style="display:block;font-size:28px">Mon Carnet</span><span style="display:block;font-family:var(--script);font-size:58px;font-weight:400;margin-top:-4px">Gourmand</span></h1></div>' +
      '<p class="doux" style="margin:0;max-width:300px">Tape le code familial pour ouvrir le carnet.</p>' +
      '<form id="f-code" style="width:100%;max-width:320px;display:flex;flex-direction:column;gap:12px">' +
      '<label class="champ"><span class="sr">Code familial</span><input type="password" id="code" autocomplete="current-password" placeholder="Code familial" style="text-align:center"></label>' +
      (msg ? '<div class="alerte">' + esc(msg) + '</div>' : '') +
      '<button class="btn grand terra" type="submit">Ouvrir mon carnet</button></form></div>';
    document.getElementById('f-code').onsubmit = function (e) {
      e.preventDefault();
      const code = document.getElementById('code').value.trim();
      if (!code) return;
      localStorage.setItem(LS.code, code);
      chargement(true, 'Ouverture…');
      api('ping').then(function () { chargement(false); demarrer(); }, function (err) {
        chargement(false); localStorage.removeItem(LS.code);
        vCode(err.code === 'CODE' ? 'Code incorrect.' : err.message);
      });
    };
  }

  // ------------------------------------------------------------------
  // Écran : accueil
  // ------------------------------------------------------------------
  function vAccueil() {
    const recs = S.data.Recettes;
    const recentes = recs.slice().sort(function (a, b) { return String(b.cree_le || '').localeCompare(String(a.cree_le || '')); }).slice(0, 6);
    const favs = recs.filter(function (r) { return r.favori; }).slice(0, 6);
    const auj = iso(new Date());
    const menusAuj = S.data.Menus.filter(function (m) { return String(m.date) === auj; }).sort(function (a, b) { return (a.moment === 'midi' ? 0 : 1) - (b.moment === 'midi' ? 0 : 1); });
    const cols = collectionsTriees().slice(0, 4);
    const raccourcis = [['#/recettes', 'Mon livre\nde cuisine', 'book'], ['#/je-cuisine', 'Je\ncuisine', 'hat'], ['#/menus', 'Mes\nmenus', 'cal'],
      ['#/courses', 'Liste de\ncourses', 'cart'], ['#/assistant', 'Assistant', 'ai']];
    let h = '<div class="page">' + deco('lemons', 'left:-22px;top:calc(-14px + var(--safe-t));width:128px') + deco('sprig', 'right:62px;top:calc(0px + var(--safe-t));width:92px') +
      '<div class="ligne entre" style="align-items:flex-start"><div style="width:44px"></div><div style="text-align:center">' + ico('hat', 30, '#A9532F', 1.5) +
      '<h1 style="line-height:1"><span style="display:block;font-size:26px">Mon Carnet</span><span style="display:block;font-family:var(--script);font-size:54px;font-weight:400;margin-top:-4px">Gourmand</span></h1>' +
      '<p class="doux petit" style="margin:2px 0 0">Mon livre de recettes ♥</p></div>' +
      '<a class="ico-btn" href="#/reglages" aria-label="Réglages" style="border:0;background:transparent">' + ico('gear', 22, '#A9532F', 1.6) + '</a></div>' +
      '<form class="recherche" id="f-rech" role="search">' + ico('search', 20, '#7A5C48') + '<input type="search" id="rech" aria-label="Rechercher" placeholder="Rechercher une recette, un ingrédient…"></form>' +
      '<div class="grille g2"><a class="btn terra" href="#/importer" style="height:60px;border-radius:16px;justify-content:flex-start">' + ico('link', 24, '#fff') + '<span style="text-align:left;line-height:1.2">Importer<br>une recette</span></a>' +
      '<a class="btn" href="#/editer/nouveau" style="height:60px;border-radius:16px;justify-content:flex-start">' + ico('plus', 24, '#fff') + '<span style="text-align:left;line-height:1.2">Ajouter<br>ma recette</span></a></div>' +
      '<div class="grille g5">' + raccourcis.map(function (r) { return '<a class="raccourci" href="' + r[0] + '">' + ico(r[2], 24, '#A9532F', 1.5) + '<span style="white-space:pre-line">' + r[1] + '</span></a>'; }).join('') + '</div>';

    if (menusAuj.length) {
      h += '<div class="carte" style="display:flex;flex-direction:column;gap:8px"><div class="ligne entre"><h2>Au menu aujourd\'hui</h2><a href="#/menus" class="petit doux" style="font-weight:700">Voir la semaine ›</a></div>' +
        menusAuj.map(function (m) {
          const r = m.recette_id && recette(m.recette_id);
          return '<a ' + (r ? 'href="#/recette/' + esc(r.id) + '"' : 'href="#/menus"') + ' class="ligne"><span class="badge">' + (m.moment === 'midi' ? 'Midi' : 'Soir') + '</span><b>' + esc(r ? r.titre : (m.texte || '')) + '</b></a>';
        }).join('') + '</div>';
    }

    if (!recs.length) {
      h += '<div class="carte vide-msg" style="display:flex;flex-direction:column;gap:12px;align-items:center"><h2>Ton carnet est encore vide</h2>' +
        '<p style="margin:0">Importe une recette d\'Instagram ou d\'un site, ou ajoute la tienne.</p>' +
        '<button class="btn clair" data-act="exemples">Ajouter 3 recettes d\'exemple</button></div>';
    } else {
      h += '<div class="ligne entre"><h2>Mes dernières recettes</h2><a href="#/recettes?onglet=toutes" class="petit doux" style="font-weight:700">Voir tout ›</a></div>' +
        '<div class="grille g3 large" style="margin-top:-6px">' + recentes.map(tuileRecette).join('') + '</div>';
      if (favs.length) {
        h += '<div class="ligne entre"><h2>Mes favorites</h2><a href="#/recettes?onglet=toutes&fav=1" class="petit doux" style="font-weight:700">Voir tout ›</a></div>' +
          '<div class="grille g3 large" style="margin-top:-6px">' + favs.map(tuileRecette).join('') + '</div>';
      }
    }
    h += '<div class="ligne entre"><h2>Mes collections</h2><a href="#/recettes?onglet=collections" class="petit doux" style="font-weight:700">Voir tout ›</a></div>' +
      '<div class="grille g4" style="margin-top:-6px">' + cols.map(function (c) {
        const cover = couvertureCollection(c);
        return '<a class="tuile-col" href="#/recettes?col=' + esc(c.id) + '"><div class="' + classePhoto(cover) + '" ' + fondPhoto(cover, c.nom, 'height:62px') + '></div>' +
          '<div class="bas" style="padding:6px 6px 8px;font-size:12px;font-weight:700;line-height:1.2;text-align:center">' + esc(c.nom) + '</div></a>';
      }).join('') + '</div>';
    h += (MODE_ESSAI ? '<div class="info petit">Mode essai : tes recettes restent sur ce téléphone. Relie l\'appli à Google pour les retrouver partout (voir tuto).</div>' : '') +
      '</div>' + nav('accueil');
    $app.innerHTML = h;
    document.getElementById('f-rech').onsubmit = function (e) {
      e.preventDefault(); location.hash = '#/recettes?onglet=toutes&q=' + encodeURIComponent(document.getElementById('rech').value.trim());
    };
  }
  function couvertureCollection(c) {
    if (c.couverture) return c.couverture;
    const r = S.data.Recettes.find(function (x) { return x.photo && x.collections.indexOf(c.id) >= 0; });
    return r ? r.photo : '';
  }

  // ------------------------------------------------------------------
  // Écran : mes recettes (catégories, collections, toutes)
  // ------------------------------------------------------------------
  function vRecettes(q) {
    const onglet = q.col ? 'col' : q.cat ? 'cat' : (q.onglet || 'categories');
    const recs = S.data.Recettes;
    let h = '<div class="page">' + deco('sprig', 'right:60px;top:calc(-2px + var(--safe-t));width:96px') + deco('leaf', 'right:-8px;top:calc(56px + var(--safe-t));width:52px') +
      '<div class="entete"><div class="titres"><p class="script">Mon livre de cuisine</p><h1>Mes recettes</h1><p class="doux petit" style="margin:2px 0 0">' +
      recs.length + ' recette' + (recs.length > 1 ? 's' : '') + ' · ' + S.data.Collections.length + ' collections</p></div></div>' +
      '<form class="recherche" id="f-rech" role="search">' + ico('search', 20, '#7A5C48') + '<input type="search" id="rech" aria-label="Rechercher" value="' + esc(q.q || '') + '" placeholder="Nom, ingrédient, catégorie…"></form>';

    if (onglet === 'cat' || onglet === 'col') {
      const col = q.col && collection(q.col);
      let liste = onglet === 'cat' ? recs.filter(function (r) { return r.categorie === q.cat && (!q.sous || r.sous_categorie === q.sous); }) : recs.filter(function (r) { return col && r.collections.indexOf(col.id) >= 0; });
      liste = trier(filtrer(chercher(q.q || '', liste), q), q.tri);
      h += '<div class="ligne entre"><a class="puce" href="#/recettes?onglet=' + (onglet === 'cat' ? 'categories' : 'collections') + '">' + ico('back', 16) + (onglet === 'cat' ? 'Catégories' : 'Collections') + '</a>' +
        (col ? '<button class="puce" data-act="menu-collection" data-id="' + esc(col.id) + '">' + ico('dots', 16) + 'Options</button>' : '') + '</div>' +
        '<h2 style="font-size:24px">' + esc(onglet === 'cat' ? (q.cat || 'Sans catégorie') : (col ? col.nom : 'Collection')) + '</h2>' + puccesSous(q) + barreFiltres(q) +
        (liste.length ? '<div class="liste-cartes" style="display:flex;flex-direction:column;gap:10px">' + liste.map(carteRecette).join('') + '</div>'
          : '<div class="vide-msg">Aucune recette ici pour l\'instant.' + (col ? '<br>Ajoute des recettes depuis leur fiche (bouton « Collections »).' : '') + '</div>');
    } else {
      h += '<div class="seg" role="tablist">' + [['categories', 'Catégories'], ['collections', 'Collections'], ['toutes', 'Toutes']].map(function (t) {
        return '<button role="tab" aria-selected="' + (onglet === t[0]) + '" class="' + (onglet === t[0] ? 'on' : '') + '" data-act="onglet-rec" data-o="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>';
      if (onglet === 'toutes' || q.q) {
        const liste = trier(filtrer(chercher(q.q || '', recs), q), q.tri);
        h += barreFiltres(q) + (liste.length ? '<div class="liste-cartes" style="display:flex;flex-direction:column;gap:10px">' + liste.map(carteRecette).join('') + '</div>'
          : '<div class="vide-msg">' + (q.q ? 'Aucune recette ne correspond à « ' + esc(q.q) + ' ».' : 'Pas encore de recette.') + '</div>');
      } else if (onglet === 'collections') {
        h += '<div class="grille g2 large">' + collectionsTriees().map(function (c) {
          const n = recs.filter(function (r) { return r.collections.indexOf(c.id) >= 0; }).length;
          const cover = couvertureCollection(c);
          return '<a class="tuile-col" href="#/recettes?col=' + esc(c.id) + '"><div class="' + classePhoto(cover) + '" ' + fondPhoto(cover, c.nom) + '></div><div class="bas"><div style="font-family:var(--serif);font-size:15px;font-weight:600">' + esc(c.nom) + '</div><div class="petit doux">' + n + ' recette' + (n > 1 ? 's' : '') + '</div></div></a>';
        }).join('') + '<button class="tuile-col" data-act="nouvelle-collection" style="min-height:130px;border:1.5px dashed #C9B49C;background:transparent;align-items:center;justify-content:center;font-weight:800;color:var(--terra)">+ Nouvelle collection</button></div>';
      } else {
        h += '<div class="grille g3 large">' + categories().map(function (cat) {
          const dans = recs.filter(function (r) { return r.categorie === cat; });
          const p = (dans.find(function (r) { return r.photo; }) || {}).photo;
          return '<a class="tuile-cat" href="#/recettes?cat=' + encodeURIComponent(cat) + '"><div class="' + classePhoto(p) + '" ' + fondPhoto(p, cat) + '></div><div class="bas"><div style="font-size:13px;font-weight:700;line-height:1.2">' + esc(cat) + '</div><div style="font-size:11px" class="doux">' + dans.length + ' recette' + (dans.length > 1 ? 's' : '') + '</div></div></a>';
        }).join('') + '</div>';
        const sans = recs.filter(function (r) { return !r.categorie || categories().indexOf(r.categorie) < 0; }).length;
        if (sans) h += '<a class="petit doux" style="font-weight:700;text-align:center" href="#/recettes?cat=">' + sans + ' recette' + (sans > 1 ? 's' : '') + ' sans catégorie ›</a>';
      }
    }
    h += '</div>' + fabImport() + nav('recettes');
    $app.innerHTML = h;
    const f = document.getElementById('f-rech'), inp = document.getElementById('rech');
    f.onsubmit = function (e) { e.preventDefault(); inp.blur(); };
    let t;
    inp.oninput = function () {
      clearTimeout(t);
      t = setTimeout(function () {
        const nq = Object.assign({}, q, { q: inp.value });
        if (!nq.col && !nq.cat) nq.onglet = 'toutes';
        history.replaceState(null, '', '#/recettes?' + qs(nq));
        vRecettes(nq);
        const i2 = document.getElementById('rech'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length);
      }, 250);
    };
  }
  function puccesSous(q) {
    if (!q.cat) return '';
    const subs = sousCategories(q.cat).slice();
    S.data.Recettes.forEach(function (r) { if (r.categorie === q.cat && r.sous_categorie && subs.indexOf(r.sous_categorie) < 0) subs.push(r.sous_categorie); });
    if (!subs.length) return '';
    const n = function (sub) { return S.data.Recettes.filter(function (r) { return r.categorie === q.cat && (!sub || r.sous_categorie === sub); }).length; };
    const lien = function (sub) { return '#/recettes?' + qs({ cat: q.cat, sous: sub || '' }); };
    return '<div class="puces">' + '<a class="puce ' + (!q.sous ? 'on' : '') + '" href="' + lien('') + '">Toutes · ' + n('') + '</a>' +
      subs.map(function (sub) { return '<a class="puce ' + (q.sous === sub ? 'on' : '') + '" href="' + esc(lien(sub)) + '">' + esc(sub) + ' · ' + n(sub) + '</a>'; }).join('') + '</div>';
  }
  function barreFiltres(q) {
    const tri = q.tri || 'recent';
    return '<div class="puces">' +
      '<button class="puce ' + (q.fav ? 'on' : '') + '" data-act="filtre" data-k="fav">' + coeur(!!q.fav, 15) + 'Favoris</button>' +
      '<button class="puce ' + (q.rapide ? 'on' : '') + '" data-act="filtre" data-k="rapide">' + ico('clock', 15) + '≤ 30 min</button>' +
      '<button class="puce ' + (q.diff ? 'on' : '') + '" data-act="filtre" data-k="diff">' + (q.diff || 'Difficulté') + '</button>' +
      '<button class="puce" data-act="filtre" data-k="tri">' + ico('filter', 15) + (tri === 'az' ? 'A → Z' : 'Plus récentes') + '</button></div>';
  }
  function filtrer(liste, q) {
    return liste.filter(function (r) {
      if (q.fav && !r.favori) return false;
      if (q.rapide && !(totalMin(r) && totalMin(r) <= 30)) return false;
      if (q.diff && r.difficulte !== q.diff) return false;
      return true;
    });
  }
  function trier(liste, tri) {
    return liste.slice().sort(function (a, b) {
      if (tri === 'az') return String(a.titre).localeCompare(String(b.titre), 'fr');
      return String(b.cree_le || '').localeCompare(String(a.cree_le || ''));
    });
  }
  function qs(o) { return Object.keys(o).filter(function (k) { return o[k] !== undefined && o[k] !== '' && o[k] !== null; }).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&'); }

  // ------------------------------------------------------------------
  // Écran : fiche recette
  // ------------------------------------------------------------------
  function vRecette(id, q) {
    const r = recette(id);
    if (!r) { $app.innerHTML = '<div class="page"><a class="puce" href="#/recettes">' + ico('back', 16) + 'Retour</a><div class="vide-msg">Recette introuvable.</div></div>' + nav('recettes'); return; }
    const base = num(r.personnes) || 4;
    const pers = S.portions[id] || base;
    const f = pers / base;
    const onglet = q.o || 'ing';
    const chiffres = [[duree(r.prep_min), 'Préparation'], [duree(r.cuisson_min), 'Cuisson'], [r.temperature, r.mode_cuisson || 'Four'], [r.difficulte, 'Difficulté']].filter(function (c) { return c[0]; });
    const cols = r.collections.map(collection).filter(Boolean);
    const aVerif = Array.isArray(r.a_verifier) && r.a_verifier.length;
    const etapes = r.etapes || [];
    let h = '<div class="page plein">' +
      '<div class="hero ' + classePhoto(r.photo) + '" ' + fondPhoto(r.photo, r.titre) + '><div class="barre">' +
      '<div style="display:flex;gap:8px"><button class="rond" data-act="retour" aria-label="Retour">' + ico('back', 22, '#4A3226', 2) + '</button>' +
      '<button class="rond" data-act="accueil" aria-label="Accueil">' + ico('home', 22, '#4A3226', 1.8) + '</button></div>' +
      '<div class="groupe"><button data-act="favori" data-id="' + esc(r.id) + '" aria-label="Favori">' + coeur(r.favori, 22) + '</button>' +
      '<button data-act="partager" data-id="' + esc(r.id) + '" aria-label="Partager">' + ico('share', 22) + '</button>' +
      '<button data-act="menu-recette" data-id="' + esc(r.id) + '" aria-label="Plus d\'options">' + ico('dots', 24, '#4A3226', 3) + '</button></div></div></div>' +
      '<div class="feuille">' +
      '<div><h1 style="font-size:25px">' + esc(r.titre) + '</h1>' +
      '<p class="petit doux" style="margin:4px 0 0">' + [r.categorie ? '<a href="#/recettes?' + esc(qs({ cat: r.categorie, sous: r.sous_categorie || '' })) + '">' + esc(nomCategorie(r)) + '</a>' : '', r.source_nom ? (r.source_url ? 'Source : <a href="' + esc(r.source_url) + '" target="_blank" rel="noopener" style="color:var(--sauge);font-weight:700">' + esc(r.source_nom) + '</a>' : esc(r.source_nom)) : 'Ma recette'].filter(Boolean).join(' · ') + '</p></div>' +
      (aVerif ? '<a class="alerte" href="#/editer/' + esc(r.id) + '">À vérifier : ' + esc(r.a_verifier.join(', ')) + '. Touche pour compléter.</a>' : '') +
      (chiffres.length ? '<div class="chiffres" style="grid-template-columns:repeat(' + chiffres.length + ',minmax(0,1fr))">' + chiffres.map(function (c) { return '<div><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></div>'; }).join('') + '</div>' : '') +
      (cols.length ? '<div class="puces">' + cols.map(function (c) { return '<a class="badge" href="#/recettes?col=' + esc(c.id) + '">' + esc(c.nom) + '</a>'; }).join('') + '</div>' : '') +
      '<div class="puces no-print" role="tablist">' + [['ing', 'Ingrédients'], ['etapes', 'Étapes'], ['video', 'Vidéo'], ['astuces', 'Astuces & notes']].filter(function (o) {
        if (o[0] === 'video') return !!r.video_url; if (o[0] === 'astuces') return !!(r.astuces || r.notes || r.photos.length); return true;
      }).map(function (o) { return '<button role="tab" aria-selected="' + (onglet === o[0]) + '" class="puce ' + (onglet === o[0] ? 'on' : '') + '" data-act="onglet-fiche" data-o="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';

    // Ingrédients
    h += '<div class="onglet-contenu ' + (onglet === 'ing' ? '' : 'hidden') + '" style="display:flex;flex-direction:column;gap:12px;position:relative">' +
      '<div class="ligne entre"><h2>Ingrédients</h2><div class="stepper"><button data-act="portions" data-id="' + esc(id) + '" data-d="-1" aria-label="Moins de personnes">−</button><span>' + pers + ' pers.</span><button data-act="portions" data-id="' + esc(id) + '" data-d="1" aria-label="Plus de personnes">+</button></div></div>' +
      (r.ingredients.length ? (r.ingredients.length > 3 ? '<img class="deco" src="assets/deco/illu_ingr.png" alt="" style="right:-4px;top:58px;width:118px;z-index:0;opacity:.95">' : '') +
        '<ul class="ings" style="z-index:1;padding-right:' + (r.ingredients.length > 3 ? '96px' : '0') + '">' + r.ingredients.map(function (ing) {
          const a = P.afficher(ing, f);
          return '<li><span>' + (a.qte ? '<b>' + esc(a.qte) + '</b> ' : '') + esc(a.reste) + '</span></li>';
        }).join('') + '</ul>' : '<div class="vide-msg">Pas encore d\'ingrédients. <a href="#/editer/' + esc(id) + '" style="color:var(--terra);font-weight:700">Compléter</a></div>') +
      (f !== 1 ? '<p class="petit doux" style="margin:0">Quantités recalculées pour ' + pers + ' personnes (recette prévue pour ' + base + ').</p>' : '') +
      '<div class="actions no-print"><button class="btn clair" data-act="vers-courses" data-id="' + esc(id) + '">' + ico('cart', 18) + 'Aux courses</button><button class="btn clair" data-act="vers-menu" data-id="' + esc(id) + '">' + ico('cal', 18) + 'Au menu</button></div></div>';
    // Étapes
    h += '<div class="onglet-contenu ' + (onglet === 'etapes' ? '' : 'hidden') + '"><h2 style="margin-bottom:12px">Étapes</h2>' +
      (etapes.length ? '<ol class="etapes">' + etapes.map(function (e) {
        const t = e.texte || '';
        if (/^—.*—$/.test(t.trim())) return '<li class="section">' + esc(t.replace(/—/g, '').trim()) + '</li>';
        return '<li><div>' + esc(t) + (e.photo ? '<img src="' + esc(e.photo) + '" alt="Photo de l\'étape" loading="lazy">' : '') + '</div></li>';
      }).join('') + '</ol>' : '<div class="vide-msg">Pas encore d\'étapes.</div>') + '</div>';
    // Vidéo
    if (r.video_url) {
      const yt = idYoutube(r.video_url);
      h += '<div class="onglet-contenu ' + (onglet === 'video' ? '' : 'hidden') + '" style="display:flex;flex-direction:column;gap:12px"><h2>Vidéo</h2>' +
        (yt && onglet === 'video' ? '<div style="position:relative;padding-top:56.25%;border-radius:14px;overflow:hidden"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(yt) + '" title="Vidéo de la recette" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>' : '') +
        '<a class="btn clair" href="' + esc(r.video_url) + '" target="_blank" rel="noopener">' + ico('video', 18) + 'Voir la vidéo originale</a></div>';
    }
    // Astuces
    h += '<div class="onglet-contenu ' + (onglet === 'astuces' ? '' : 'hidden') + '" style="display:flex;flex-direction:column;gap:12px">' +
      (r.astuces ? '<div><h2>Mes astuces</h2><p style="white-space:pre-line;line-height:1.5;margin:6px 0 0">' + esc(r.astuces) + '</p></div>' : '') +
      (r.notes ? '<div><h2>Notes</h2><p style="white-space:pre-line;line-height:1.5;margin:6px 0 0">' + esc(r.notes) + '</p></div>' : '') +
      (r.photos.length ? '<div><h2>Galerie</h2><div class="galerie" style="margin-top:8px">' + r.photos.map(function (p) { return '<img src="' + esc(p) + '" alt="Photo" loading="lazy">'; }).join('') + '</div></div>' : '') + '</div>';
    h += '</div></div><div class="cta-bas"><a class="btn grand bloc" href="#/cuisine/' + esc(id) + '">' + ico('hat', 24, '#fff') + 'Je cuisine</a></div>';
    $app.innerHTML = h;
  }
  function idYoutube(u) {
    const m = /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u || '');
    return m ? m[1] : '';
  }

  function texteRecette(r, f) {
    f = f || 1;
    const l = [r.titre, ''];
    if (num(r.personnes)) l.push('Pour ' + Math.round(num(r.personnes) * f) + ' personnes');
    if (r.prep_min) l.push('Préparation : ' + duree(r.prep_min));
    if (r.cuisson_min) l.push('Cuisson : ' + duree(r.cuisson_min) + (r.temperature ? ' à ' + r.temperature : ''));
    l.push('', 'INGRÉDIENTS');
    r.ingredients.forEach(function (i) { const a = P.afficher(i, f); l.push('- ' + (a.qte ? a.qte + ' ' : '') + a.reste); });
    l.push('', 'PRÉPARATION');
    let n = 0;
    r.etapes.forEach(function (e) { const t = e.texte || ''; if (/^—.*—$/.test(t.trim())) l.push(t); else l.push((++n) + '. ' + t); });
    if (r.astuces) l.push('', 'ASTUCES', r.astuces);
    if (r.source_url) l.push('', 'Source : ' + r.source_url);
    l.push('', '— Mon Carnet Gourmand');
    return l.join('\n');
  }
  function partagerTexte(titre, texte) {
    if (navigator.share) {
      navigator.share({ title: titre, text: texte }).catch(function () { /* annulé */ });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(texte).then(function () { toast('Recette copiée : colle-la dans un message.'); });
    } else {
      fenetre('<h2>Partager</h2><textarea style="min-height:240px">' + esc(texte) + '</textarea><button class="btn" data-fermer>Fermer</button>');
    }
  }

  // ------------------------------------------------------------------
  // Écran : ajouter / modifier une recette
  // ------------------------------------------------------------------
  function brouillonVide() {
    return { id: '', titre: '', categorie: '', sous_categorie: '', collections: [], favori: false, photo: '', photos: [], source_nom: '', source_url: '', video_url: '',
      personnes: 4, prep_min: '', cuisson_min: '', temperature: '', mode_cuisson: 'Four', difficulte: 'Facile', ingredients: [], etapes: [{ texte: '' }],
      astuces: '', notes: '', a_verifier: [] };
  }
  function ingredientsEnTexte(ings) {
    return (ings || []).map(function (i) { const a = P.afficher(i, 1); return ((a.qte ? a.qte + ' ' : '') + a.reste).trim(); }).join('\n');
  }
  function vEditeur(id) {
    if (!S.edit || S.edit._pour !== id) {
      let base;
      if (id === 'brouillon' && S.brouillon) base = S.brouillon;
      else if (id === 'nouveau') base = brouillonVide();
      else { const r = recette(id); if (!r) { location.hash = '#/recettes'; return; } base = JSON.parse(JSON.stringify(r)); }
      S.edit = JSON.parse(JSON.stringify(base));
      S.edit._pour = id;
      S.edit._ingTexte = ingredientsEnTexte(S.edit.ingredients);
      if (!S.edit.etapes || !S.edit.etapes.length) S.edit.etapes = [{ texte: '' }];
    }
    const e = S.edit;
    const neuf = id === 'nouveau' || id === 'brouillon';
    const cats = categories();
    let h = '<div class="page plein">' +
      '<div class="ligne"><button class="ico-btn" data-act="annuler-edit" aria-label="Annuler">' + ico('back', 22, '#4A3226', 2) + '</button><div><p class="script" style="font-size:22px">' +
      (id === 'brouillon' ? 'Recette importée' : neuf ? 'Ma nouvelle recette' : 'Modifier') + '</p><h1 style="font-size:22px">' + (id === 'brouillon' ? 'Vérifier et enregistrer' : neuf ? 'Ajouter ma recette' : esc(e.titre || 'Recette')) + '</h1></div></div>' +
      (e.a_verifier && e.a_verifier.length ? '<div class="alerte"><b>À vérifier :</b> ' + esc(e.a_verifier.join(', ')) + '.<br>Complète ce qui manque, puis enregistre.</div>' : '') +
      (id === 'brouillon' && e.source_nom ? '<div class="info petit">Source : ' + esc(e.source_nom) + (e.source_url ? ' — le lien est gardé dans la fiche.' : '') + '</div>' : '') +
      '<div class="ligne" style="gap:14px;align-items:flex-start"><button class="' + classePhoto(e.photo) + '" ' + fondPhoto(e.photo, e.titre || 'x', 'width:110px;height:110px;border-radius:16px;border:0;flex-shrink:0') + ' data-act="photo-principale" aria-label="Choisir la photo principale">' +
      (e.photo ? '' : '<span style="position:absolute;bottom:8px;font-size:11px;font-weight:800;color:var(--brun)">+ Photo</span>') + '</button>' +
      '<label class="champ" style="flex:1"><span>Titre</span><input type="text" data-champ="titre" value="' + esc(e.titre) + '" placeholder="Ex. Tarte aux pommes de mamie"></label></div>' +
      '<div class="grille g2"><label class="champ"><span>Catégorie</span><select data-champ="categorie"><option value="">—</option>' +
      cats.concat(e.categorie && cats.indexOf(e.categorie) < 0 ? [e.categorie] : []).map(function (c) { return '<option' + (c === e.categorie ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
      '<label class="champ"><span>Difficulté</span><select data-champ="difficulte">' + ['Très facile', 'Facile', 'Moyen', 'Difficile'].map(function (d) { return '<option' + (d === e.difficulte ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label></div>' +
      (function () {
        const subs = sousCategories(e.categorie).concat(e.sous_categorie && sousCategories(e.categorie).indexOf(e.sous_categorie) < 0 ? [e.sous_categorie] : []);
        if (!subs.length) return '';
        return '<label class="champ"><span>Sous-catégorie</span><select data-champ="sous_categorie"><option value="">— (aucune)</option>' +
          subs.map(function (c) { return '<option' + (c === e.sous_categorie ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>';
      })() +
      '<div class="grille g3"><label class="champ"><span>Personnes</span><input type="number" inputmode="numeric" min="1" data-champ="personnes" value="' + esc(e.personnes) + '"></label>' +
      '<label class="champ"><span>Prépa (min)</span><input type="number" inputmode="numeric" min="0" data-champ="prep_min" value="' + esc(e.prep_min) + '"></label>' +
      '<label class="champ"><span>Cuisson (min)</span><input type="number" inputmode="numeric" min="0" data-champ="cuisson_min" value="' + esc(e.cuisson_min) + '"></label></div>' +
      '<div class="grille g2"><label class="champ"><span>Température</span><input type="text" data-champ="temperature" value="' + esc(e.temperature) + '" placeholder="180 °C"></label>' +
      '<label class="champ"><span>Mode de cuisson</span><select data-champ="mode_cuisson">' + ['Four', 'Plaque', 'Four + plaque', 'Cocotte', 'Vapeur', 'Air fryer', 'Barbecue', 'Micro-ondes', 'Sans cuisson'].map(function (d) { return '<option' + (d === e.mode_cuisson ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label></div>' +
      '<label class="champ"><span>Ingrédients — un par ligne (ex. « 200 g de farine »)</span><textarea data-champ="_ingTexte" style="min-height:170px" placeholder="400 g de pâtes&#10;2 escalopes de poulet&#10;20 cl de crème liquide">' + esc(e._ingTexte) + '</textarea></label>' +
      '<div class="champ"><span>Étapes</span><div id="etapes-edit" style="display:flex;flex-direction:column;gap:10px">' + e.etapes.map(function (et, i) {
        return '<div class="etape-edit"><span class="num">' + (i + 1) + '</span><textarea data-etape="' + i + '" aria-label="Étape ' + (i + 1) + '" placeholder="Décris l\'étape…">' + esc(et.texte) + '</textarea>' +
          '<div class="outils"><button class="ico-btn" data-act="photo-etape" data-i="' + i + '" aria-label="Photo de l\'étape" style="width:40px;height:40px' + (et.photo ? ';background:' + esc(cssUrl(et.photo)) + ' center/cover' : '') + '">' + (et.photo ? '' : ico('camera', 18)) + '</button>' +
          '<button class="ico-btn" data-act="suppr-etape" data-i="' + i + '" aria-label="Supprimer l\'étape" style="width:40px;height:40px">' + ico('trash', 18) + '</button></div></div>';
      }).join('') + '</div><button class="btn clair" data-act="ajout-etape">' + ico('plus', 18) + 'Ajouter une étape</button></div>' +
      '<div class="champ"><span>Collections</span><div class="puces wrap" style="flex-wrap:wrap">' + collectionsTriees().map(function (c) {
        const on = e.collections.indexOf(c.id) >= 0;
        return '<button class="puce ' + (on ? 'on' : '') + '" data-act="col-edit" data-id="' + esc(c.id) + '" aria-pressed="' + on + '">' + esc(c.nom) + '</button>';
      }).join('') + '</div></div>' +
      '<label class="champ"><span>Mes astuces</span><textarea data-champ="astuces" placeholder="Le secret de la recette…">' + esc(e.astuces) + '</textarea></label>' +
      '<label class="champ"><span>Notes et commentaires</span><textarea data-champ="notes" placeholder="Testée le…, les enfants ont adoré…">' + esc(e.notes) + '</textarea></label>' +
      '<label class="champ"><span>Lien de la vidéo (facultatif)</span><input type="url" data-champ="video_url" value="' + esc(e.video_url) + '" placeholder="https://…"></label>' +
      '<div class="champ"><span>Galerie (photos des ingrédients, du plat…)</span><div class="ligne wrap" style="flex-wrap:wrap">' + (e.photos || []).map(function (p, i) {
        return '<button data-act="suppr-galerie" data-i="' + i + '" style="border:0;padding:0;background:none" aria-label="Retirer cette photo"><img class="vignette" src="' + esc(p) + '" alt=""></button>';
      }).join('') + '<button class="ico-btn" data-act="ajout-galerie" style="width:64px;height:64px;border-radius:10px" aria-label="Ajouter des photos">' + ico('plus', 22) + '</button></div></div>' +
      '</div><div class="cta-bas"><button class="btn grand bloc" data-act="enregistrer">' + ico('check', 22, '#fff', 2.2) + (id === 'brouillon' ? 'Valider et enregistrer' : 'Enregistrer') + '</button></div>';
    $app.innerHTML = h;
  }
  function lireFormulaire() {
    const e = S.edit; if (!e) return;
    $app.querySelectorAll('[data-champ]').forEach(function (el) { e[el.dataset.champ] = el.value; });
    $app.querySelectorAll('[data-etape]').forEach(function (el) { const i = +el.dataset.etape; if (e.etapes[i]) e.etapes[i].texte = el.value; });
  }
  function enregistrerEdition() {
    lireFormulaire();
    const e = S.edit;
    if (!String(e.titre || '').trim()) { toast('Donne un titre à la recette.'); return; }
    const pour = e._pour;
    const r = JSON.parse(JSON.stringify(e));
    delete r._pour; delete r._ingTexte;
    r.titre = r.titre.trim();
    r.ingredients = String(e._ingTexte || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(P.lireIngredient).filter(Boolean);
    r.etapes = r.etapes.map(function (x) { return { texte: String(x.texte || '').trim(), photo: x.photo || '' }; }).filter(function (x) { return x.texte || x.photo; });
    r.personnes = num(r.personnes) || 4;
    r.prep_min = num(r.prep_min); r.cuisson_min = num(r.cuisson_min);
    r.a_verifier = [];
    if (!r.id || pour === 'nouveau' || pour === 'brouillon') { r.id = r.id || uid(); r.cree_le = r.cree_le || maintenant(); }
    r.modifie_le = maintenant();
    sauver('Recettes', r);
    S.edit = null; S.brouillon = null;
    toast('Recette enregistrée');
    location.replace('#/recette/' + r.id);
  }

  // ------------------------------------------------------------------
  // Écran : importer
  // ------------------------------------------------------------------
  function vImporter(q) {
    const mode = q.m || 'lien';
    let h = '<div class="page">' + deco('leaf', 'right:-10px;top:calc(-12px + var(--safe-t));width:60px') +
      '<div class="ligne"><a class="ico-btn" href="#/accueil" aria-label="Retour">' + ico('back', 22, '#4A3226', 2) + '</a><div><h1 style="font-size:24px">Importer une recette</h1><p class="doux petit" style="margin:0">Elle devient une fiche claire, que tu vérifies</p></div></div>' +
      '<div class="seg" role="tablist">' + [['lien', 'Lien'], ['texte', 'Texte'], ['photo', 'Capture'], ['video', 'Vidéo']].map(function (t) {
        return '<button role="tab" aria-selected="' + (mode === t[0]) + '" class="' + (mode === t[0] ? 'on' : '') + '" data-act="mode-import" data-m="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>';
    if (mode === 'lien' || mode === 'video') {
      h += '<label class="champ"><span>' + (mode === 'video' ? 'Lien de la vidéo (YouTube, TikTok, Instagram, Facebook)' : 'Lien de la recette (Instagram, TikTok, Facebook, Pinterest, YouTube, site, blog)') + '</span>' +
        '<input type="url" id="lien" inputmode="url" placeholder="https://…" autocomplete="off"></label>' +
        '<div class="grille g2"><button class="btn clair" data-act="coller">Coller</button><button class="btn terra" data-act="analyser-lien">Analyser</button></div>' +
        '<div class="info petit">Sur Instagram ou TikTok : touche « Partager » puis « Copier le lien », reviens ici et touche « Coller ».' +
        (mode === 'video' ? '<br>La vidéo reste sur la plateforme d\'origine : la fiche garde son lien.' : '') + '</div>' +
        '<p class="petit doux" style="margin:0;line-height:1.5">Les sites de recettes (Marmiton, 750g, blogs…) sont lus en entier. Pour les réseaux sociaux, on récupère la photo et la légende quand la publication est publique. Compte privé ou légende vide ? Utilise « Capture » ou « Texte ».</p>';
    } else if (mode === 'texte') {
      h += '<label class="champ"><span>Colle le texte de la recette</span><textarea id="texte" style="min-height:260px" placeholder="Titre&#10;&#10;Ingrédients :&#10;- 200 g de farine&#10;- 3 œufs&#10;&#10;Préparation :&#10;1. Mélanger…"></textarea></label>' +
        '<button class="btn terra grand" data-act="analyser-texte">Créer la fiche</button>' +
        '<p class="petit doux" style="margin:0">Astuce : les titres « Ingrédients » et « Préparation » aident beaucoup le découpage.</p>';
    } else {
      h += '<div class="carte" style="display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center">' + ico('camera', 40, '#A9532F', 1.4) +
        '<p style="margin:0">Choisis une ou plusieurs captures d\'écran de la recette.<br><span class="petit doux">Le texte est lu automatiquement, la première image peut devenir la photo de la fiche.</span></p>' +
        '<label class="ligne petit" style="font-weight:700"><input type="checkbox" id="garder-photo" checked style="width:20px;height:20px"> Utiliser la 1re image comme photo</label>' +
        '<button class="btn terra" data-act="analyser-photo">Choisir les captures</button></div>' +
        '<p class="petit doux" style="margin:0">Autre solution sur iPhone : ouvre la capture dans Photos, touche longuement le texte, « Tout sélectionner », « Copier », puis colle-le dans l\'onglet « Texte ».</p>';
    }
    h += '</div>' + nav('');
    $app.innerHTML = h;
  }
  const MOTS_CAT = [
    ['Gâteaux', ['gateau', 'cake', 'moelleux', 'fondant', 'brownie', 'cheesecake', 'quatre-quarts', 'genoise', 'muffin', 'cupcake', 'madeleine']],
    ['Pâtisseries', ['tarte', 'eclair', 'macaron', 'chou', 'croissant', 'feuillete', 'pate a choux', 'cookie', 'sable', 'biscuit', 'financier']],
    ['Desserts', ['dessert', 'mousse', 'tiramisu', 'creme brulee', 'panna cotta', 'crumble', 'clafoutis', 'glace', 'flan', 'riz au lait', 'compote']],
    ['Petit-déjeuner', ['pancake', 'crepe', 'gaufre', 'granola', 'porridge', 'brioche', 'smoothie', 'petit-dejeuner', 'petit dejeuner']],
    ['Soupes', ['soupe', 'veloute', 'potage', 'gaspacho', 'bouillon', 'minestrone']],
    ['Salades', ['salade', 'taboule', 'coleslaw', 'poke']],
    ['Apéritifs', ['apero', 'aperitif', 'verrine', 'toast', 'tapenade', 'houmous', 'dip', 'bouchee', 'feuillete apero', 'tapas']],
    ['Pâtes', ['pates', 'spaghetti', 'tagliatelle', 'lasagne', 'penne', 'gnocchi', 'ravioli', 'carbonara', 'bolognaise', 'linguine', 'fusilli', 'mac and cheese']],
    ['Riz', ['riz', 'risotto', 'paella', 'biryani']],
    ['Plats mijotés', ['tajine', 'mijote', 'bourguignon', 'blanquette', 'curry', 'pot-au-feu', 'daube', 'chili', 'ragout', 'couscous', 'cassoulet', 'navarin']],
    ['Poissons', ['saumon', 'poisson', 'cabillaud', 'crevette', 'thon', 'dorade', 'moule', 'colin', 'bar ', 'saint-jacques', 'lieu']],
    ['Viandes', ['poulet', 'boeuf', 'porc', 'agneau', 'veau', 'dinde', 'canard', 'steak', 'roti', 'burger', 'escalope', 'saucisse']],
    ['Légumes', ['legume', 'gratin', 'courgette', 'aubergine', 'ratatouille', 'poelee', 'champignon', 'quiche', 'tian', 'potiron', 'chou-fleur']]
  ];
  function devinerCategorie(titre) {
    const t = ' ' + norm(titre) + ' ';
    const cats = categories();
    for (let i = 0; i < MOTS_CAT.length; i++) {
      if (cats.indexOf(MOTS_CAT[i][0]) < 0) continue;
      if (MOTS_CAT[i][1].some(function (m) { return t.indexOf(m) >= 0; })) return MOTS_CAT[i][0];
    }
    return '';
  }
  function verifierManques(b) {
    const m = [];
    if (!b.titre) m.push('titre');
    if (!b.ingredients.length) m.push('ingrédients');
    if (!b.etapes.filter(function (e) { return e.texte; }).length) m.push('étapes');
    if (!num(b.personnes)) m.push('nombre de personnes');
    if (!num(b.prep_min) && !num(b.cuisson_min)) m.push('temps');
    if (!b.photo) m.push('photo');
    if (!b.categorie) m.push('catégorie');
    return m;
  }
  function brouillonDepuisTexte(texte, extra) {
    const p = P.lireTexte(texte || '');
    const b = brouillonVide();
    Object.assign(b, extra || {});
    b.titre = (extra && extra.titre) || p.titre || '';
    if (p.titre && extra && extra.titre && extra.titre.length > 80) b.titre = p.titre;
    b.ingredients = p.ingredients;
    b.etapes = p.etapes.map(function (t) { return { texte: t }; });
    if (!b.etapes.length) b.etapes = [{ texte: '' }];
    b.personnes = p.personnes || '';
    b.prep_min = p.prep_min || ''; b.cuisson_min = p.cuisson_min || '';
    b.temperature = p.temperature || '';
    b.notes = p.notes.join('\n');
    b.categorie = devinerCategorie(b.titre + ' ' + p.ingredients.map(function (i) { return i.nom; }).join(' '));
    b.a_verifier = verifierManques(b);
    return b;
  }
  function brouillonDepuisLien(res) {
    let b;
    const extra = { source_nom: res.source_nom || '', source_url: res.source_url || '', video_url: res.video_url || '', photo: res.photo || '' };
    if (res.recette && (res.recette.ingredients.length || res.recette.etapes.length)) {
      const rc = res.recette;
      b = brouillonVide();
      Object.assign(b, extra);
      b.titre = rc.titre || res.titre || '';
      b.ingredients = rc.ingredients.map(P.lireIngredient).filter(Boolean);
      b.etapes = rc.etapes.map(function (t) { return { texte: t }; });
      b.personnes = rc.personnes || '';
      b.prep_min = rc.prep_min || (rc.total_min && !rc.cuisson_min ? rc.total_min : '') || '';
      b.cuisson_min = rc.cuisson_min || '';
      const temp = /(\d{2,3})\s*°/.exec(rc.etapes.join(' '));
      if (temp) b.temperature = temp[1] + ' °C';
      b.categorie = categories().indexOf(rc.categorie) >= 0 ? rc.categorie : devinerCategorie(b.titre);
      if (rc.description) b.notes = rc.description;
      b.a_verifier = verifierManques(b);
    } else {
      const titre = (res.titre || '').replace(/\s*[|–-]\s*(Instagram|TikTok|Facebook|YouTube|Pinterest).*$/i, '').replace(/ on Instagram:.*$/i, '').trim();
      b = brouillonDepuisTexte(res.texte || '', Object.assign(extra, { titre: titre.length <= 80 ? titre : '' }));
    }
    if (!b.photo && res.image) b.photo = res.image;
    b.a_verifier = verifierManques(b);
    return b;
  }
  async function analyserLien() {
    const url = (document.getElementById('lien').value || '').trim();
    if (!/^https?:\/\//i.test(url)) { toast('Colle un lien qui commence par https://'); return; }
    chargement(true, 'Lecture de la recette…');
    try {
      const res = await api('importUrl', { url: url });
      chargement(false);
      if (res.avertissement && !res.texte && !res.recette) {
        fenetre('<h2>Lecture impossible</h2><p style="margin:0;line-height:1.5">' + esc(res.avertissement) + '</p><div class="grille g2"><button class="btn clair" data-fermer>Fermer</button><a class="btn terra" href="#/importer?m=photo" data-fermer>Capture</a></div>');
        return;
      }
      S.brouillon = brouillonDepuisLien(res); S.edit = null;
      location.hash = '#/editer/brouillon';
    } catch (e) { chargement(false); erreur(e); }
  }
  async function analyserPhotos() {
    const files = await choisirFichiers(true);
    if (!files.length) return;
    const garder = document.getElementById('garder-photo') && document.getElementById('garder-photo').checked;
    chargement(true, 'Lecture du texte…');
    try {
      const textes = [];
      for (let i = 0; i < files.length; i++) {
        const d = await lireImage(files[i], 1800, 0.85);
        const r = await api('ocr', { dataUrl: d });
        textes.push(r.texte || '');
      }
      let photo = '';
      if (garder) { try { photo = await envoyerPhoto(files[0], 'capture'); } catch (e) { /* pas de photo */ } }
      chargement(false);
      S.brouillon = brouillonDepuisTexte(textes.join('\n'), { photo: photo, source_nom: 'Capture d\'écran' }); S.edit = null;
      location.hash = '#/editer/brouillon';
    } catch (e) { chargement(false); erreur(e); }
  }

  // ------------------------------------------------------------------
  // Écran : je cuisine
  // ------------------------------------------------------------------
  function vChoisirCuisine() {
    choisirRecette('Que cuisines-tu ?', function (r) { location.hash = '#/cuisine/' + r.id; }, function () { history.back(); });
  }
  function vCuisine(id, q) {
    const r = recette(id);
    if (!r) { location.hash = '#/recettes'; return; }
    const etapes = r.etapes.filter(function (e) { return (e.texte || '').trim() || e.photo; });
    if (S.cuisson == null || S.cuisson.id !== id) S.cuisson = { id: id, i: 0, coches: {} };
    const c = S.cuisson;
    const n = etapes.length;
    c.i = Math.max(0, Math.min(c.i, Math.max(0, n - 1)));
    const e = etapes[c.i] || { texte: 'Cette recette n\'a pas encore d\'étapes.' };
    const estSection = /^—.*—$/.test((e.texte || '').trim());
    const photo = e.photo || r.photo;
    const pct = n ? Math.round((c.i + 1) / n * 100) : 0;
    const durees = P.dureesEtape(e.texte);
    const base = num(r.personnes) || 4, pers = S.portions[id] || base;
    let h = '<div class="page cuisine">' + deco('spoon', 'right:0;bottom:calc(84px + var(--safe-b));width:150px;position:fixed;opacity:.9') +
      '<div class="ligne"><button class="ico-btn" data-act="quitter-cuisine" data-id="' + esc(id) + '" aria-label="Quitter le mode cuisine">' + ico('close', 20, '#4A3226', 2) + '</button>' +
      '<div style="flex:1;min-width:0"><p class="script" style="font-size:22px">Je cuisine</p><h1 style="font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.titre) + '</h1></div>' +
      '<button class="puce" data-act="ingredients-cuisine" data-id="' + esc(id) + '">Ingrédients · ' + pers + ' p.</button></div>' +
      '<div><div class="ligne entre petit doux" style="font-weight:700;margin-bottom:6px"><span>Étape ' + (n ? c.i + 1 : 0) + ' sur ' + n + '</span><span>' + pct + ' %</span></div><div class="barre-prog"><div style="width:' + pct + '%"></div></div></div>' +
      (photo ? '<div class="etape-photo photo" ' + fondPhoto(photo) + '></div>' : '') +
      '<div style="min-height:90px"><div class="petit" style="font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--terra);margin-bottom:6px">' + (estSection ? 'Partie' : 'Étape ' + (c.i + 1)) + '</div>' +
      '<p class="etape-texte">' + esc(estSection ? e.texte.replace(/—/g, '').trim() : e.texte) + '</p></div>' +
      (durees.length ? '<div class="puces">' + durees.map(function (d) { return '<button class="puce" data-act="minuteur" data-sec="' + d.sec + '" data-label="' + esc(d.label) + '">' + ico('timer', 16) + 'Minuteur ' + esc(d.label) + '</button>'; }).join('') + '</div>' : '') +
      '<div id="minuteurs" style="display:flex;flex-direction:column;gap:8px"></div>' +
      '<div class="grille g2"><button class="btn clair" data-act="lire-etape">' + ico('speaker', 20, '#5E7752') + 'Lire l\'étape</button>' +
      '<button class="btn clair" data-act="voix" id="btn-voix" style="' + (S.voix ? 'background:var(--sauge-c);border-color:#C9D4B8;color:var(--sauge-f)' : '') + '">' + ico('mic', 20, '#3E5233') + (S.voix ? 'J\'écoute…' : 'Mode voix') + '</button></div>' +
      (S.voix ? '<p class="petit doux" style="margin:0">Dis « suivant », « précédent », « répète » ou « minuteur ».</p>' : '') +
      '</div><div class="nav-etapes"><button class="btn ligne-b grand" style="white-space:nowrap;font-size:15px;padding:0 10px" data-act="etape" data-d="-1"' + (c.i === 0 ? ' disabled' : '') + '>‹ Précédente</button>' +
      '<button class="btn grand" data-act="etape" data-d="1">' + (c.i >= n - 1 ? 'Terminé !' : 'Suivante ›') + '</button></div>';
    $app.innerHTML = h;
    majMinuteurs();
    garderEcranAllume(true);
  }
  function etapesCuisson() {
    const r = recette(S.cuisson.id);
    return r ? r.etapes.filter(function (e) { return (e.texte || '').trim() || e.photo; }) : [];
  }
  function changerEtape(d) {
    const ets = etapesCuisson();
    if (d > 0 && S.cuisson.i >= ets.length - 1) {
      const id = S.cuisson.id; S.cuisson = null; arreterVoix(); garderEcranAllume(false);
      toast('Bon appétit !'); location.replace('#/recette/' + id); return;
    }
    S.cuisson.i = Math.max(0, Math.min(ets.length - 1, S.cuisson.i + d));
    vCuisine(S.cuisson.id, {});
    if (S.voix) lireEtape();
  }
  function lireEtape() {
    if (!('speechSynthesis' in window)) { toast('Lecture vocale non disponible sur cet appareil.'); return; }
    const e = etapesCuisson()[S.cuisson.i]; if (!e) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance('Étape ' + (S.cuisson.i + 1) + '. ' + (e.texte || '').replace(/—/g, ''));
    u.lang = 'fr-FR'; u.rate = 0.95;
    const v = speechSynthesis.getVoices().find(function (x) { return /^fr/i.test(x.lang); }); if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  function basculerVoix() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast('Commande vocale non disponible ici. Utilise Safari ou Chrome.', 3500); return; }
    if (S.voix) { arreterVoix(); vCuisine(S.cuisson.id, {}); return; }
    const rec = new SR(); rec.lang = 'fr-FR'; rec.continuous = true; rec.interimResults = false;
    rec.onresult = function (ev) {
      const t = norm(ev.results[ev.results.length - 1][0].transcript);
      if (/suivant|suite|apres/.test(t)) changerEtape(1);
      else if (/precedent|retour|avant/.test(t)) changerEtape(-1);
      else if (/repete|relis|lis/.test(t)) lireEtape();
      else if (/minuteur|chrono|timer/.test(t)) { const d = P.dureesEtape((etapesCuisson()[S.cuisson.i] || {}).texte)[0]; if (d) lancerMinuteur(d.sec, d.label); }
    };
    rec.onend = function () { if (S.voix === rec) { try { rec.start(); } catch (e) { /* ignore */ } } };
    rec.onerror = function (ev) { if (ev.error === 'not-allowed') { toast('Autorise le micro pour la commande vocale.'); arreterVoix(); } };
    try { rec.start(); S.voix = rec; vCuisine(S.cuisson.id, {}); toast('Je t\'écoute : dis « suivant »'); } catch (e) { toast('Micro indisponible.'); }
  }
  function arreterVoix() { if (S.voix) { const v = S.voix; S.voix = null; try { v.stop(); } catch (e) { /* ignore */ } } }
  async function garderEcranAllume(on) {
    try {
      if (on && 'wakeLock' in navigator && !S.wakeLock) { S.wakeLock = await navigator.wakeLock.request('screen'); S.wakeLock.addEventListener('release', function () { S.wakeLock = null; }); }
      if (!on && S.wakeLock) { S.wakeLock.release(); S.wakeLock = null; }
    } catch (e) { /* non supporté */ }
  }
  // minuteurs
  function lancerMinuteur(sec, label) {
    S.minuteurs.push({ id: uid(), fin: Date.now() + sec * 1000, total: sec, label: label, fini: false });
    debloquerSon(); majMinuteurs(); toast('Minuteur lancé : ' + label);
  }
  let audioCtx = null;
  function debloquerSon() { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) { /* ignore */ } }
  function bip() {
    try {
      debloquerSon();
      [0, 0.35, 0.7].forEach(function (t) {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
        g.gain.setValueAtTime(0.0001, audioCtx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.4, audioCtx.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + t + 0.28); o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + 0.3);
      });
    } catch (e) { /* ignore */ }
    if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
  }
  function fmtTemps(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(x).padStart(2, '0');
  }
  function majMinuteurs() {
    const box = document.getElementById('minuteurs');
    S.minuteurs.forEach(function (t) {
      const reste = t.fin - Date.now();
      if (reste <= 0 && !t.fini) { t.fini = true; bip(); toast('⏰ ' + t.label + ' : c\'est prêt !', 5000); t.bipDernier = Date.now(); }
      else if (t.fini && Date.now() - (t.bipDernier || 0) > 8000 && Date.now() - t.fin < 60000) { bip(); t.bipDernier = Date.now(); }
    });
    if (!box) return;
    box.innerHTML = S.minuteurs.map(function (t) {
      const reste = t.fin - Date.now();
      return '<div class="carte minuteur' + (t.fini ? ' fini' : '') + '">' + ico('timer', 30, '#A9532F', 1.6) + '<div style="flex:1"><div class="temps">' + (t.fini ? 'Terminé' : fmtTemps(reste)) + '</div><div class="petit doux">' + esc(t.label) + '</div></div>' +
        '<button class="btn ' + (t.fini ? 'terra' : 'clair') + '" data-act="stop-minuteur" data-id="' + t.id + '">' + (t.fini ? 'OK' : 'Arrêter') + '</button></div>';
    }).join('');
  }
  setInterval(function () { if (S.minuteurs.length) majMinuteurs(); }, 500);

  // ------------------------------------------------------------------
  // Choisir une recette (fenêtre)
  // ------------------------------------------------------------------
  function choisirRecette(titre, ok, annule, extraHtml) {
    const v = fenetre('<div class="ligne entre"><h2>' + esc(titre) + '</h2><button class="ico-btn" data-fermer aria-label="Fermer">' + ico('close', 18) + '</button></div>' + (extraHtml || '') +
      '<div class="recherche">' + ico('search', 18, '#7A5C48') + '<input type="search" id="ch-rech" aria-label="Chercher une recette" placeholder="Chercher une recette…"></div><div id="ch-liste" style="display:flex;flex-direction:column;gap:8px"></div>',
    function (f, close) {
      const liste = f.querySelector('#ch-liste'), inp = f.querySelector('#ch-rech');
      const rendre = function () {
        const res = chercher(inp.value, trier(S.data.Recettes, 'az')).slice(0, 60);
        liste.innerHTML = res.length ? res.map(function (r) {
          return '<button class="carte-rec" data-id="' + esc(r.id) + '" style="text-align:left;width:100%"><span class="' + classePhoto(r.photo) + '" ' + fondPhoto(r.photo, r.titre, 'width:64px;height:54px;border-radius:10px;flex-shrink:0') + '></span><span style="flex:1;min-width:0"><span class="nom" style="display:block;font-size:15px">' + esc(r.titre) + '</span><span class="meta" style="display:block">' + esc(metaRecette(r)) + '</span></span></button>';
        }).join('') : '<div class="vide-msg">Aucune recette.</div>';
      };
      liste.onclick = function (e) { const b = e.target.closest('[data-id]'); if (b) { close(); ok(recette(b.dataset.id)); } };
      inp.oninput = rendre; rendre();
    });
    v.addEventListener('click', function (e) { if ((e.target === v || e.target.closest('[data-fermer]')) && annule) annule(); });
    return v;
  }

  // ------------------------------------------------------------------
  // Écran : mes menus
  // ------------------------------------------------------------------
  function vMenus() {
    const l = lundi(S.semaine);
    const jours = [];
    for (let i = 0; i < 7; i++) { const d = new Date(l); d.setDate(l.getDate() + i); jours.push(d); }
    const fin = jours[6];
    const auj = iso(new Date());
    const titreSem = 'Semaine du ' + l.getDate() + (l.getMonth() !== fin.getMonth() ? ' ' + MOIS[l.getMonth()] : '') + ' au ' + fin.getDate() + ' ' + MOIS[fin.getMonth()];
    let h = '<div class="page">' + deco('sprig', 'right:-6px;top:calc(2px + var(--safe-t));width:150px') + deco('leaf', 'right:128px;top:calc(-8px + var(--safe-t));width:62px') +
      '<div><p class="script">Mon organisateur</p><h1>Mes menus</h1></div>' +
      '<div class="carte ligne entre" style="padding:4px;border-radius:24px"><button class="ico-btn" style="border:0" data-act="semaine" data-d="-1" aria-label="Semaine précédente">' + ico('back', 20, '#A9532F', 2) + '</button>' +
      '<b style="font-size:14px;text-align:center">' + titreSem + '</b><button class="ico-btn" style="border:0;transform:scaleX(-1)" data-act="semaine" data-d="1" aria-label="Semaine suivante">' + ico('back', 20, '#A9532F', 2) + '</button></div>' +
      '<div class="jour petit" style="font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--doux);margin-bottom:-8px"><span></span><span style="padding-left:4px">Midi</span><span style="padding-left:4px">Soir</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:7px">' + jours.map(function (d, i) {
        const ds = iso(d);
        return '<div class="jour"><div class="date' + (ds === auj ? ' auj' : '') + '"><span>' + JOURS[i] + '</span><b>' + d.getDate() + '</b></div>' + ['midi', 'soir'].map(function (mo) {
          const m = S.data.Menus.find(function (x) { return String(x.date) === ds && x.moment === mo; });
          const r = m && m.recette_id && recette(m.recette_id);
          if (!m) return '<button class="creneau vide" data-act="creneau" data-date="' + ds + '" data-mo="' + mo + '">+ Ajouter</button>';
          return '<button class="creneau" data-act="creneau" data-date="' + ds + '" data-mo="' + mo + '">' + (r ? '<span class="mini ' + classePhoto(r.photo) + '" ' + fondPhoto(r.photo, r.titre) + '></span>' : '') +
            '<span>' + esc(r ? r.titre : m.texte) + (m.occasion || num(m.personnes) ? '<small>' + esc([m.occasion, num(m.personnes) ? num(m.personnes) + ' pers.' : ''].filter(Boolean).join(' · ')) + '</small>' : '') + '</span></button>';
        }).join('') + '</div>';
      }).join('') + '</div>' +
      '<button class="btn grand" data-act="courses-semaine">' + ico('cart', 20, '#fff') + 'Générer la liste de la semaine</button>' +
      '<p class="petit doux" style="margin:0;text-align:center">Touche une case pour choisir une recette, écrire un repas ou demander une idée.</p></div>' + nav('menus');
    $app.innerHTML = h;
  }
  function idees(n, exclure) {
    const deja = exclure || [];
    let pool = S.data.Recettes.filter(function (r) { return deja.indexOf(r.id) < 0; });
    pool = pool.sort(function () { return Math.random() - 0.5; });
    pool.sort(function (a, b) { return (b.favori ? 1 : 0) - (a.favori ? 1 : 0) + (Math.random() - 0.5); });
    return pool.slice(0, n || 3);
  }
  function editerCreneau(date, moment) {
    const ex = S.data.Menus.find(function (x) { return String(x.date) === date && x.moment === moment; });
    const d = new Date(date + 'T12:00:00');
    const semaineIds = S.data.Menus.map(function (m) { return m.recette_id; }).filter(Boolean);
    const sug = idees(3, semaineIds);
    const st = { recette_id: ex ? ex.recette_id : '', texte: ex ? ex.texte : '', personnes: ex && num(ex.personnes) ? num(ex.personnes) : '', occasion: ex ? ex.occasion || '' : '' };
    fenetre('<div class="ligne entre"><h2>' + JOURS[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' · ' + (moment === 'midi' ? 'Midi' : 'Soir') + '</h2><button class="ico-btn" data-fermer aria-label="Fermer">' + ico('close', 18) + '</button></div>' +
      '<div id="cr-choix" class="carte" style="display:flex;gap:10px;align-items:center"></div>' +
      '<div class="grille g2"><button class="btn clair" id="cr-livre">' + ico('book', 18) + 'Mes recettes</button><button class="btn clair" id="cr-idee">' + ico('ai', 18) + 'Une idée</button></div>' +
      (sug.length ? '<div><div class="petit doux" style="font-weight:700;margin-bottom:6px">Idées de ton carnet</div><div class="puces" id="cr-sug">' + sug.map(function (r) { return '<button class="puce" data-id="' + esc(r.id) + '">' + esc(r.titre) + '</button>'; }).join('') + '</div></div>' : '') +
      '<label class="champ"><span>Ou écris le repas</span><input type="text" id="cr-texte" placeholder="Restes, pizza, chez mamie…" value="' + esc(ex && !ex.recette_id ? ex.texte : '') + '"></label>' +
      '<div class="grille g2"><label class="champ"><span>Personnes</span><input type="number" id="cr-pers" inputmode="numeric" min="1" value="' + esc(st.personnes) + '" placeholder="auto"></label>' +
      '<label class="champ"><span>Occasion</span><select id="cr-occ">' + ['', 'Réception', 'Fête', 'Anniversaire', 'Week-end'].map(function (o) { return '<option value="' + o + '"' + (o === st.occasion ? ' selected' : '') + '>' + (o || '—') + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="grille g2">' + (ex ? '<button class="btn danger" id="cr-suppr">Retirer</button>' : '<button class="btn clair" data-fermer>Annuler</button>') + '<button class="btn" id="cr-ok">Enregistrer</button></div>',
    function (f, close) {
      const choix = f.querySelector('#cr-choix');
      const rendre = function () {
        const r = st.recette_id && recette(st.recette_id);
        choix.innerHTML = r ? '<span class="' + classePhoto(r.photo) + '" ' + fondPhoto(r.photo, r.titre, 'width:54px;height:48px;border-radius:10px;flex-shrink:0') + '></span><b style="flex:1">' + esc(r.titre) + '</b><button class="ico-btn" id="cr-x" aria-label="Retirer la recette" style="width:36px;height:36px">' + ico('close', 16) + '</button>'
          : '<span class="doux">Aucune recette choisie</span>';
        choix.style.display = r ? 'flex' : 'none';
        const x = f.querySelector('#cr-x'); if (x) x.onclick = function () { st.recette_id = ''; rendre(); };
      };
      rendre();
      f.querySelector('#cr-livre').onclick = function () {
        choisirRecette('Choisir une recette', function (r) { st.recette_id = r.id; f.querySelector('#cr-texte').value = ''; rendre(); });
      };
      f.querySelector('#cr-idee').onclick = function () { const r = idees(1, semaineIds.concat([st.recette_id]))[0]; if (r) { st.recette_id = r.id; rendre(); } else toast('Ajoute d\'abord des recettes à ton carnet.'); };
      const s = f.querySelector('#cr-sug'); if (s) s.onclick = function (e) { const b = e.target.closest('[data-id]'); if (b) { st.recette_id = b.dataset.id; rendre(); } };
      f.querySelector('#cr-ok').onclick = function () {
        const texte = f.querySelector('#cr-texte').value.trim();
        if (texte) st.recette_id = '';
        if (!st.recette_id && !texte) { toast('Choisis une recette ou écris le repas.'); return; }
        sauver('Menus', { id: ex ? ex.id : uid(), date: date, moment: moment, recette_id: st.recette_id, texte: texte, personnes: num(f.querySelector('#cr-pers').value) || '', occasion: f.querySelector('#cr-occ').value });
        close(); vMenus();
      };
      const sup = f.querySelector('#cr-suppr'); if (sup) sup.onclick = function () { supprimer('Menus', ex.id); close(); vMenus(); };
    });
  }

  // ------------------------------------------------------------------
  // Courses
  // ------------------------------------------------------------------
  function listeCourante() {
    const id = localStorage.getItem(LS.liste);
    let l = S.data.Listes.find(function (x) { return x.id === id; });
    if (!l) l = S.data.Listes.slice().sort(function (a, b) { return String(b.cree_le).localeCompare(String(a.cree_le)); })[0];
    return l;
  }
  function nouvelleListe(nom) {
    const l = { id: uid(), nom: nom || 'Ma liste', cree_le: maintenant() };
    sauver('Listes', l); localStorage.setItem(LS.liste, l.id); return l;
  }
  function articlesDe(listeId) { return S.data.Articles.filter(function (a) { return a.liste_id === listeId; }); }
  // ajoute des ingrédients à une liste en regroupant les identiques
  function ajouterIngredients(liste, ings, recetteId, facteur) {
    const existants = articlesDe(liste.id);
    const nouveaux = [], modifies = [];
    ings.forEach(function (ing) {
      if (!ing) return;
      const nom = ing.nom || ing.texte || '';
      const cle = P.cleNom(nom);
      if (!cle) return;
      const b = P.versBase(ing.q != null ? ing.q * (facteur || 1) : null, ing.u || '');
      const pareil = existants.concat(nouveaux).find(function (a) {
        if (a.coche || P.cleNom(a.nom || a.texte) !== cle) return false;
        const ab = P.versBase(a.q, a.u || '');
        return (ab.u || '') === (b.u || '') && ((ab.q == null) === (b.q == null));
      });
      if (pareil) {
        if (pareil.q != null && b.q != null) { const ab = P.versBase(pareil.q, pareil.u || ''); pareil.q = ab.q + b.q; pareil.u = ab.u; }
        const ids = String(pareil.recette_id || '').split(',').filter(Boolean);
        if (recetteId && ids.indexOf(recetteId) < 0) { ids.push(recetteId); pareil.recette_id = ids.join(','); }
        if (nouveaux.indexOf(pareil) < 0 && modifies.indexOf(pareil) < 0) modifies.push(pareil);
      } else {
        nouveaux.push({ id: uid(), liste_id: liste.id, texte: ing.texte || nom, q: b.q, u: b.u, nom: nom, rayon: ing.rayon || P.rayon(nom), coche: false, recette_id: recetteId || '', ordre: Date.now() + nouveaux.length });
      }
    });
    sauverPlusieurs('Articles', nouveaux.concat(modifies));
    return nouveaux.length + modifies.length;
  }
  function ajouterRecetteAuxCourses(id) {
    const r = recette(id); if (!r) return;
    const base = num(r.personnes) || 4, f = (S.portions[id] || base) / base;
    let l = listeCourante() || nouvelleListe('Ma liste');
    const n = ajouterIngredients(l, r.ingredients, r.id, f);
    toast(n ? n + ' ingrédient' + (n > 1 ? 's' : '') + ' ajouté' + (n > 1 ? 's' : '') + ' à « ' + l.nom + ' »' : 'Pas d\'ingrédient à ajouter');
  }
  function coursesSemaine() {
    const l = lundi(S.semaine), jours = [];
    for (let i = 0; i < 7; i++) { const d = new Date(l); d.setDate(l.getDate() + i); jours.push(iso(d)); }
    const menus = S.data.Menus.filter(function (m) { return jours.indexOf(String(m.date)) >= 0 && m.recette_id && recette(m.recette_id); });
    if (!menus.length) { toast('Aucune recette au menu cette semaine.'); return; }
    const liste = nouvelleListe('Semaine du ' + l.getDate() + ' ' + MOIS[l.getMonth()]);
    menus.forEach(function (m) {
      const r = recette(m.recette_id), base = num(r.personnes) || 4;
      ajouterIngredients(liste, r.ingredients, r.id, (num(m.personnes) || base) / base);
    });
    toast('Liste créée avec ' + menus.length + ' recette' + (menus.length > 1 ? 's' : ''));
    location.hash = '#/courses';
  }
  const ILLU = { 'Fruits et légumes': ['illu_tomates', 'top:38px'], 'Boucherie / Poissonnerie': ['illu_poulet', 'top:30px'], 'Produits frais': ['illu_fromage', 'top:40px'], 'Épicerie': ['illu_pates', 'bottom:0;top:auto'] };
  function vCourses(q) {
    const l = listeCourante();
    const vue = q.vue || 'rayon';
    let h = '<div class="page">' + deco('leaf', 'right:64px;top:calc(-6px + var(--safe-t));width:70px') +
      '<div class="entete"><div class="titres"><p class="script">' + esc(l ? l.nom : 'Mes courses') + '</p><h1>Liste de courses</h1></div>' +
      (l ? '<button class="ico-btn" data-act="menu-liste" aria-label="Options de la liste">' + ico('dots', 22, '#5A3A28', 3) + '</button>' : '') + '</div>';
    if (S.data.Listes.length > 1 || l) {
      h += '<div class="puces">' + S.data.Listes.slice().sort(function (a, b) { return String(b.cree_le).localeCompare(String(a.cree_le)); }).map(function (x) {
        return '<button class="puce ' + (l && x.id === l.id ? 'on' : '') + '" data-act="choisir-liste" data-id="' + esc(x.id) + '">' + esc(x.nom) + '</button>';
      }).join('') + '<button class="puce" data-act="nouvelle-liste">+ Nouvelle liste</button></div>';
    }
    if (!l) {
      h += '<div class="carte vide-msg" style="display:flex;flex-direction:column;gap:12px;align-items:center"><h2>Pas encore de liste</h2><p style="margin:0">Ajoute les ingrédients d\'une recette, génère la liste depuis tes menus, ou crée une liste vide.</p>' +
        '<button class="btn" data-act="nouvelle-liste">Créer une liste</button><a class="btn clair" href="#/menus">Depuis mes menus</a></div>';
    } else {
      const arts = articlesDe(l.id);
      const faits = arts.filter(function (a) { return a.coche; }).length;
      h += '<div class="ligne entre"><div class="seg" style="flex:1">' + [['rayon', 'Par rayon'], ['recette', 'Par recette']].map(function (t) {
        return '<button class="' + (vue === t[0] ? 'on' : '') + '" data-act="vue-courses" data-v="' + t[0] + '" aria-pressed="' + (vue === t[0]) + '">' + t[1] + '</button>';
      }).join('') + '</div><b class="petit" style="white-space:nowrap">' + faits + ' / ' + arts.length + ' achetés</b></div>' +
        '<button class="btn clair" data-act="ajout-recette-courses">' + ico('book', 18) + 'Ajouter une recette</button>';
      if (!arts.length) h += '<div class="vide-msg">Liste vide. Touche « + » pour ajouter un produit.</div>';
      const groupes = {};
      arts.forEach(function (a) {
        let cles = [a.rayon || 'Divers'];
        if (vue === 'recette') {
          const ids = String(a.recette_id || '').split(',').filter(Boolean);
          cles = ids.length ? ids.map(function (i) { const r = recette(i); return r ? r.titre : 'Autres'; }) : ['Ajoutés à la main'];
        }
        cles.forEach(function (k) { (groupes[k] = groupes[k] || []).push(a); });
      });
      const ordre = vue === 'rayon' ? P.RAYONS_ORDRE.concat(Object.keys(groupes).filter(function (k) { return P.RAYONS_ORDRE.indexOf(k) < 0; })) : Object.keys(groupes);
      ordre.forEach(function (k) {
        const g = groupes[k]; if (!g) return;
        g.sort(function (a, b) { return (a.coche - b.coche) || (num(a.ordre) || 0) - (num(b.ordre) || 0); });
        const illu = vue === 'rayon' && ILLU[k];
        h += '<section class="carte rayon">' + (illu ? '<img class="illu" src="assets/deco/' + illu[0] + '.png" alt="" style="' + illu[1] + '">' : '') +
          '<h2><span>' + esc(k) + '</span><span class="petit doux" style="font-family:var(--sans)">' + g.length + ' article' + (g.length > 1 ? 's' : '') + '</span></h2>' +
          g.map(function (a) {
            const aff = P.afficher({ q: a.q, u: a.u, nom: a.nom || a.texte }, 1);
            return '<div class="article"><button class="coche ' + (a.coche ? 'on' : '') + '" role="checkbox" aria-checked="' + a.coche + '" data-act="cocher" data-id="' + esc(a.id) + '"><span class="case">' + (a.coche ? ico('check', 14, '#fff', 3) : '') + '</span><span class="txt">' + (aff.qte ? '<b>' + esc(aff.qte) + '</b> ' : '') + esc(aff.reste) + '</span></button>' +
              '<button class="suppr" data-act="suppr-article" data-id="' + esc(a.id) + '" aria-label="Supprimer">' + ico('close', 16) + '</button></div>';
          }).join('') + '</section>';
      });
    }
    h += '</div>' + (l ? '<button class="fab" data-act="ajout-article" aria-label="Ajouter un article">' + ico('plus', 26, '#fff', 2) + '</button>' : '') + nav('courses');
    $app.innerHTML = h;
  }
  function ajouterArticle() {
    const l = listeCourante() || nouvelleListe();
    fenetre('<h2>Ajouter à « ' + esc(l.nom) + ' »</h2><label class="champ"><span>Produit (avec quantité si tu veux)</span><input type="text" id="art" placeholder="Ex. 1 kg de pommes, papier toilette…" autocomplete="off"></label>' +
      '<label class="champ"><span>Rayon</span><select id="art-rayon"><option value="">Automatique</option>' + P.RAYONS_ORDRE.map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select></label>' +
      '<div class="grille g2"><button class="btn clair" data-fermer>Fermer</button><button class="btn" id="art-ok">Ajouter</button></div>',
    function (f, close) {
      const inp = f.querySelector('#art'); setTimeout(function () { inp.focus(); }, 50);
      const ok = function () {
        const t = inp.value.trim(); if (!t) return;
        const ing = P.lireIngredient(t); const ray = f.querySelector('#art-rayon').value;
        if (ray) ing.rayon = ray; else if (ing.rayon === 'Épicerie' && !/[0-9]/.test(t) && P.rayon(t) === 'Épicerie') ing.rayon = P.rayon(t);
        ajouterIngredients(l, [ing], '', 1); inp.value = ''; toast('Ajouté : ' + t); vCourses({});
      };
      f.querySelector('#art-ok').onclick = ok;
      inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); ok(); } };
    });
  }

  // ------------------------------------------------------------------
  // Écran : assistant (sans IA, gratuit)
  // ------------------------------------------------------------------
  function vAssistant(q) {
    const o = q.o || 'frigo';
    if (!S.frigo.length) { try { S.frigo = JSON.parse(localStorage.getItem(LS.frigo) || '[]'); } catch (e) { S.frigo = []; } }
    let h = '<div class="page">' + deco('spoon', 'right:0;bottom:calc(var(--nav-h) + 10px + var(--safe-b));width:150px;position:fixed;opacity:.85') +
      '<div class="ligne"><span style="width:48px;height:48px;border-radius:24px;background:var(--sauge);display:flex;align-items:center;justify-content:center;flex-shrink:0">' + ico('ai', 26, '#fff', 1.6) + '</span>' +
      '<div><h1 style="font-size:24px">Mon assistant culinaire</h1><p class="doux petit" style="margin:0">Il cherche dans tes ' + S.data.Recettes.length + ' recettes</p></div></div>' +
      '<div class="seg" role="tablist">' + [['frigo', 'Mon frigo'], ['remplacer', 'Remplacer'], ['idees', 'Idées']].map(function (t) {
        return '<button role="tab" aria-selected="' + (o === t[0]) + '" class="' + (o === t[0] ? 'on' : '') + '" data-act="onglet-assist" data-o="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>';
    if (o === 'frigo') {
      h += '<div class="bulle lui">Dis-moi ce que tu as sous la main, je te montre ce que tu peux cuisiner avec tes recettes.</div>' +
        '<form id="f-frigo" class="ligne"><input type="text" id="frigo-in" aria-label="Ingrédient" placeholder="Ex. courgettes, poulet, crème…" autocomplete="off"><button class="btn terra" type="submit" style="flex-shrink:0">Ajouter</button></form>' +
        '<div class="puces" style="flex-wrap:wrap">' + S.frigo.map(function (x, i) { return '<button class="puce on" data-act="frigo-suppr" data-i="' + i + '">' + esc(x) + ' ✕</button>'; }).join('') +
        (S.frigo.length ? '<button class="puce" data-act="frigo-vider">Tout effacer</button>' : '') + '</div>';
      if (S.frigo.length) {
        const res = recettesAvec(S.frigo);
        h += res.length ? '<div style="display:flex;flex-direction:column;gap:10px">' + res.slice(0, 12).map(function (x) {
          return '<a class="carte-rec" href="#/recette/' + esc(x.r.id) + '" style="align-items:flex-start"><span class="' + classePhoto(x.r.photo) + '" ' + fondPhoto(x.r.photo, x.r.titre) + '></span><span style="flex:1;min-width:0"><span class="nom" style="display:block">' + esc(x.r.titre) + '</span>' +
            '<span class="meta" style="display:block">' + (x.manque.length ? 'Il te manque : ' + esc(x.manque.slice(0, 4).join(', ')) + (x.manque.length > 4 ? '…' : '') : 'Tu as tout !') + '</span><span class="jauge" style="display:block"><span style="display:block;height:6px;background:var(--sauge);width:' + Math.round(x.score * 100) + '%"></span></span></span></a>';
        }).join('') + '</div>' : '<div class="vide-msg">Aucune recette de ton carnet n\'utilise ces ingrédients.</div>';
      }
    } else if (o === 'remplacer') {
      const t = norm(q.q || '');
      const subs = S.data.Substitutions.filter(function (s) { return !t || norm(s.ingredient + ' ' + s.remplacement).indexOf(t) >= 0; });
      h += '<div class="bulle lui">Il te manque un ingrédient ? Cherche-le ici.</div>' +
        '<div class="recherche">' + ico('search', 18, '#7A5C48') + '<input type="search" id="sub-rech" aria-label="Chercher un ingrédient" value="' + esc(q.q || '') + '" placeholder="Crème fraîche, œuf, beurre…"></div>' +
        '<div style="display:flex;flex-direction:column;gap:8px">' + subs.map(function (s) {
          return '<div class="carte" style="padding:12px"><b>' + esc(s.ingredient) + '</b><div class="petit" style="margin-top:4px;line-height:1.45">' + esc(s.remplacement) + '</div></div>';
        }).join('') + (subs.length ? '' : '<div class="vide-msg">Rien trouvé. Ajoute ta propre astuce ci-dessous.</div>') + '</div>' +
        '<button class="btn clair" data-act="ajout-sub">' + ico('plus', 18) + 'Ajouter un remplacement</button>';
    } else {
      const rapides = S.data.Recettes.filter(function (r) { return totalMin(r) && totalMin(r) <= 30; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3);
      const favs = S.data.Recettes.filter(function (r) { return r.favori; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3);
      const tester = S.data.Collections.find(function (c) { return /tester/i.test(c.nom); });
      const aTester = tester ? S.data.Recettes.filter(function (r) { return r.collections.indexOf(tester.id) >= 0; }).slice(0, 3) : [];
      const bloc = function (titre, liste) { return liste.length ? '<h2>' + titre + '</h2><div class="liste-cartes" style="display:flex;flex-direction:column;gap:10px;margin-top:-4px">' + liste.map(carteRecette).join('') + '</div>' : ''; };
      h += '<div class="bulle lui">Voici quelques idées tirées de ton carnet.</div>' +
        bloc('Vite fait (30 min max)', rapides) + bloc('Tes favorites', favs) + bloc('À tester', aTester) +
        (S.data.Recettes.length ? '<button class="btn clair" data-act="autres-idees">' + ico('shuffle', 18) + 'D\'autres idées</button>' : '<div class="vide-msg">Ajoute des recettes pour recevoir des idées.</div>');
    }
    h += '</div>' + nav('assistant');
    $app.innerHTML = h;
    const ff = document.getElementById('f-frigo');
    if (ff) ff.onsubmit = function (e) {
      e.preventDefault();
      const v = document.getElementById('frigo-in').value.split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (!v.length) return;
      S.frigo = S.frigo.concat(v); localStorage.setItem(LS.frigo, JSON.stringify(S.frigo)); vAssistant({ o: 'frigo' });
      const i = document.getElementById('frigo-in'); if (i) i.focus();
    };
    const sr = document.getElementById('sub-rech');
    if (sr) { let t; sr.oninput = function () { clearTimeout(t); t = setTimeout(function () { vAssistant({ o: 'remplacer', q: sr.value }); const i = document.getElementById('sub-rech'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); }; }
  }
  function recettesAvec(frigo) {
    const dispo = frigo.map(function (x) { return P.cleNom(x); }).filter(Boolean);
    const aDans = function (cle) {
      return dispo.some(function (d) { return cle.indexOf(d) >= 0 || d.indexOf(cle) >= 0 || cle.split(' ').some(function (w) { return w.length > 3 && d.split(' ').indexOf(w) >= 0; }); });
    };
    return S.data.Recettes.map(function (r) {
      const ings = r.ingredients.map(function (i) { return { cle: P.cleNom(i.nom || i.texte), nom: (i.nom || i.texte || '').replace(/^(de la |de l'|du |des |de |d')/i, '') }; })
        .filter(function (i) { return i.cle && !BASIQUES.some(function (b) { return i.cle === b || i.cle.indexOf(b + ' ') === 0 || i.cle.split(',')[0] === b; }) && !/^sel|^poivre/.test(i.cle); });
      if (!ings.length) return null;
      const ok = ings.filter(function (i) { return aDans(i.cle); });
      if (!ok.length) return null;
      return { r: r, score: ok.length / ings.length, manque: ings.filter(function (i) { return !aDans(i.cle); }).map(function (i) { return i.nom; }) };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score || a.manque.length - b.manque.length; });
  }

  // ------------------------------------------------------------------
  // Écran : réglages
  // ------------------------------------------------------------------
  function vReglages() {
    let h = '<div class="page"><div class="ligne"><a class="ico-btn" href="#/accueil" aria-label="Retour">' + ico('back', 22, '#4A3226', 2) + '</a><h1 style="font-size:24px">Réglages</h1></div>' +
      '<div class="carte" style="display:flex;flex-direction:column;gap:8px"><h2>Connexion</h2>' +
      (MODE_ESSAI ? '<p style="margin:0" class="petit">Mode essai : les recettes restent sur cet appareil. Pour les partager entre vos téléphones, colle l\'adresse de ton script Google dans le fichier config.js (voir tuto).</p>'
        : '<p style="margin:0" class="petit">Relié à Google. Les recettes sont dans ton Google Sheets et les photos dans ton Google Drive.</p><button class="btn clair" data-act="deconnexion">Changer de code familial</button>') + '</div>' +
      '<div class="carte" style="display:flex;flex-direction:column;gap:8px"><h2>Catégories et sous-catégories</h2><p class="petit doux" style="margin:0;line-height:1.45">Une catégorie par ligne. Pour une sous-catégorie, commence la ligne par un tiret « - » sous sa catégorie. Exemple :<br>Desserts<br>- Desserts de Noël<br>- Desserts healthy</p>' +
      '<textarea id="cats" style="min-height:260px">' + esc(categories().map(function (c) { return [c].concat(sousCategories(c).map(function (x) { return '- ' + x; })).join('\n'); }).join('\n')) + '</textarea><button class="btn" data-act="sauver-cats">Enregistrer les catégories</button></div>' +
      '<div class="carte" style="display:flex;flex-direction:column;gap:8px"><h2>Mes données</h2>' +
      '<button class="btn clair" data-act="export">Télécharger une sauvegarde</button>' +
      '<button class="btn clair" data-act="livre-tout">Livre PDF de toutes mes recettes</button>' +
      '<button class="btn clair" data-act="exemples">Ajouter les 3 recettes d\'exemple</button></div>' +
      '<p class="petit doux" style="text-align:center">Mon Carnet Gourmand · version ' + VERSION + '</p></div>' + nav('');
    $app.innerHTML = h;
  }
  function exporter() {
    const blob = new Blob([JSON.stringify(S.data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'mon-carnet-gourmand-' + iso(new Date()) + '.json'; document.body.appendChild(a); a.click(); a.remove();
    toast('Sauvegarde téléchargée');
  }

  // livre PDF (impression)
  function livrePdf(recs, titre) {
    if (!recs.length) { toast('Aucune recette à mettre dans le livre.'); return; }
    const L = document.getElementById('livre');
    L.innerHTML = '<div class="rec" style="text-align:center;padding-top:30vh"><div style="font-family:var(--serif);font-size:40px;color:#5A3A28">Mon Carnet</div><div style="font-family:var(--script);font-size:80px;color:#5A3A28">Gourmand</div><div style="font-size:18px;color:#7A5C48">' + esc(titre || '') + '</div></div>' +
      recs.map(function (r) {
        return '<div class="rec">' + (r.photo ? '<div style="height:240px;border-radius:12px;background:' + esc(cssUrl(r.photo)) + ' center/cover;-webkit-print-color-adjust:exact;print-color-adjust:exact"></div>' : '') +
          '<h1 style="margin:14px 0 4px">' + esc(r.titre) + '</h1><p style="color:#7A5C48;margin:0 0 10px">' + esc(metaRecette(r)) + '</p><h2>Ingrédients</h2><ul>' +
          r.ingredients.map(function (i) { const a = P.afficher(i, 1); return '<li>' + (a.qte ? '<b>' + esc(a.qte) + '</b> ' : '') + esc(a.reste) + '</li>'; }).join('') + '</ul><h2>Préparation</h2><ol>' +
          r.etapes.map(function (e) { return '<li style="margin-bottom:6px">' + esc(e.texte) + '</li>'; }).join('') + '</ol>' + (r.astuces ? '<h2>Astuces</h2><p>' + esc(r.astuces) + '</p>' : '') + '</div>';
      }).join('');
    document.body.classList.add('mode-livre');
    setTimeout(function () { window.print(); }, 300);
  }
  window.addEventListener('afterprint', function () { document.body.classList.remove('mode-livre', 'print-tout'); document.getElementById('livre').innerHTML = ''; });

  // recettes d'exemple
  function ajouterExemples() {
    const c = function (nom) { const x = S.data.Collections.find(function (k) { return k.nom === nom; }); return x ? [x.id] : []; };
    const L = function (t) { return t.split('\n').map(P.lireIngredient); };
    const E = function (t) { return t.split('\n').map(function (x) { return { texte: x }; }); };
    const ex = [
      { titre: 'Pâtes crémeuses au poulet', categorie: 'Pâtes', photo: 'assets/exemples/pates_hero.jpg', personnes: 4, prep_min: 15, cuisson_min: 20, difficulte: 'Facile', mode_cuisson: 'Plaque', favori: true,
        collections: c('Recettes faciles'), source_nom: 'Exemple',
        ingredients: L('400 g de tagliatelles\n2 escalopes de poulet\n20 cl de crème liquide\n1 oignon\n2 gousses d\'ail\n80 g de parmesan râpé\n1 c. à soupe d\'huile d\'olive\nSel, poivre, persil frais'),
        etapes: E('Faites bouillir une grande casserole d\'eau salée.\nCoupez le poulet en lanières, émincez l\'oignon et l\'ail.\nFaites dorer le poulet 6 min dans l\'huile d\'olive bien chaude.\nAjoutez l\'oignon et l\'ail, laissez fondre 3 min.\nFaites cuire les pâtes 9 min, égouttez-les en gardant une louche d\'eau.\nVersez la crème et le parmesan, mélangez avec les pâtes et parsemez de persil.'),
        astuces: 'Un zeste de citron à la fin réveille la sauce.' },
      { titre: 'Gâteau moelleux au citron', categorie: 'Gâteaux', photo: 'assets/exemples/gateau.jpg', personnes: 8, prep_min: 15, cuisson_min: 35, temperature: '180 °C', difficulte: 'Facile', mode_cuisson: 'Four',
        collections: c('Mes desserts préférés').concat(c('Recettes de famille')), source_nom: 'Exemple',
        ingredients: L('3 œufs\n150 g de sucre\n1 yaourt nature\n200 g de farine\n1 sachet de levure chimique\n10 cl d\'huile neutre\n2 citrons'),
        etapes: E('Préchauffez le four à 180 °C.\nFouettez les œufs et le sucre jusqu\'à ce que le mélange blanchisse.\nAjoutez le yaourt, le zeste et le jus des citrons, puis l\'huile.\nIncorporez la farine et la levure.\nVersez dans un moule beurré et enfournez 35 min.') },
      { titre: 'Salade méditerranéenne', categorie: 'Salades', photo: 'assets/exemples/salade_med.jpg', personnes: 4, prep_min: 15, difficulte: 'Très facile', mode_cuisson: 'Sans cuisson',
        collections: c('Recettes faciles'), source_nom: 'Exemple',
        ingredients: L('4 tomates\n1 concombre\n200 g de feta\n1 oignon rouge\n100 g d\'olives noires\n3 c. à soupe d\'huile d\'olive\n1 citron\nSel, poivre, origan'),
        etapes: E('Coupez les tomates, le concombre et l\'oignon en morceaux.\nAjoutez la feta en dés et les olives.\nArrosez d\'huile d\'olive et de jus de citron, salez, poivrez, parsemez d\'origan.') }
    ];
    const rows = ex.map(function (r, i) {
      return Object.assign(brouillonVide(), r, { id: uid(), photos: [], cree_le: new Date(Date.now() - (3 - i) * 1000).toISOString(), modifie_le: maintenant(), a_verifier: [] });
    });
    sauverPlusieurs('Recettes', rows);
    toast('3 recettes d\'exemple ajoutées');
    router();
  }

  // ------------------------------------------------------------------
  // Actions (clics)
  // ------------------------------------------------------------------
  function hashQuery() {
    const h = location.hash.replace(/^#\/?/, '');
    const i = h.indexOf('?');
    const q = {};
    if (i >= 0) h.slice(i + 1).split('&').forEach(function (p) { const kv = p.split('='); if (kv[0]) q[kv[0]] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); });
    return { chemin: i >= 0 ? h.slice(0, i) : h, q: q };
  }
  function allerQ(chemin, q) { location.hash = '#/' + chemin + (qs(q) ? '?' + qs(q) : ''); }

  const ACT = {
    'favori': function (el) { const r = recette(el.dataset.id); if (!r) return; r.favori = !r.favori; r.modifie_le = maintenant(); sauver('Recettes', r); router(); },
    'exemples': ajouterExemples,
    'onglet-rec': function (el) { allerQ('recettes', { onglet: el.dataset.o }); },
    'filtre': function (el) {
      const hq = hashQuery(); const q = hq.q; const k = el.dataset.k;
      if (k === 'fav') q.fav = q.fav ? '' : '1';
      if (k === 'rapide') q.rapide = q.rapide ? '' : '1';
      if (k === 'diff') { const d = ['', 'Très facile', 'Facile', 'Moyen', 'Difficile']; q.diff = d[(d.indexOf(q.diff || '') + 1) % d.length]; }
      if (k === 'tri') q.tri = q.tri === 'az' ? '' : 'az';
      if (!q.col && !q.cat && !q.onglet) q.onglet = 'toutes';
      allerQ('recettes', q);
    },
    'nouvelle-collection': function () {
      fenetre('<h2>Nouvelle collection</h2><input type="text" id="col-nom" placeholder="Ex. Recettes de Noël"><div class="grille g2"><button class="btn clair" data-fermer>Annuler</button><button class="btn" id="col-ok">Créer</button></div>', function (f, close) {
        f.querySelector('#col-ok').onclick = function () {
          const n = f.querySelector('#col-nom').value.trim(); if (!n) return;
          sauver('Collections', { id: uid(), nom: n, couverture: '', ordre: S.data.Collections.length }); close(); router();
        };
      });
    },
    'menu-collection': function (el) {
      const c = collection(el.dataset.id); if (!c) return;
      const recs = S.data.Recettes.filter(function (r) { return r.collections.indexOf(c.id) >= 0; });
      fenetre('<h2>' + esc(c.nom) + '</h2><button class="btn clair" id="c-ren">' + ico('edit', 18) + 'Renommer</button><button class="btn clair" id="c-cov">' + ico('camera', 18) + 'Photo de couverture</button>' +
        '<button class="btn clair" id="c-part">' + ico('share', 18) + 'Partager la collection</button><button class="btn clair" id="c-pdf">' + ico('print', 18) + 'Livre PDF de la collection</button>' +
        '<button class="btn danger" id="c-sup">' + ico('trash', 18) + 'Supprimer la collection</button><button class="btn" data-fermer>Fermer</button>', function (f, close) {
        f.querySelector('#c-ren').onclick = function () { const n = prompt('Nouveau nom', c.nom); if (n && n.trim()) { c.nom = n.trim(); sauver('Collections', c); close(); router(); } };
        f.querySelector('#c-cov').onclick = async function () {
          const fs = await choisirFichiers(false); if (!fs.length) return;
          chargement(true, 'Envoi de la photo…');
          try { c.couverture = await envoyerPhoto(fs[0], 'couverture'); sauver('Collections', c); chargement(false); close(); router(); } catch (e) { chargement(false); erreur(e); }
        };
        f.querySelector('#c-part').onclick = function () { close(); partagerTexte(c.nom, c.nom + '\n\n' + recs.map(function (r) { return texteRecette(r); }).join('\n\n———\n\n')); };
        f.querySelector('#c-pdf').onclick = function () { close(); livrePdf(recs, c.nom); };
        f.querySelector('#c-sup').onclick = function () {
          close();
          confirmer('Supprimer « ' + c.nom + ' » ? Les recettes restent dans ton carnet.', function () {
            recs.forEach(function (r) { r.collections = r.collections.filter(function (x) { return x !== c.id; }); });
            sauverPlusieurs('Recettes', recs); supprimer('Collections', c.id); location.hash = '#/recettes?onglet=collections';
          });
        };
      });
    },
    'retour': revenir,
    'accueil': function () { location.hash = '#/accueil'; },
    'onglet-fiche': function (el) { const hq = hashQuery(); allerQ(hq.chemin, Object.assign(hq.q, { o: el.dataset.o })); },
    'portions': function (el) {
      const r = recette(el.dataset.id); const base = num(r.personnes) || 4;
      S.portions[r.id] = Math.max(1, Math.min(40, (S.portions[r.id] || base) + (+el.dataset.d))); router();
    },
    'partager': function (el) { const r = recette(el.dataset.id); const base = num(r.personnes) || 4; partagerTexte(r.titre, texteRecette(r, (S.portions[r.id] || base) / base)); },
    'menu-recette': function (el) {
      const r = recette(el.dataset.id);
      fenetre('<h2>' + esc(r.titre) + '</h2>' +
        '<a class="btn clair" href="#/editer/' + esc(r.id) + '" data-fermer>' + ico('edit', 18) + 'Modifier</a>' +
        '<button class="btn clair" id="m-dup">' + ico('copy', 18) + 'Dupliquer (variante)</button>' +
        '<button class="btn clair" id="m-col">' + ico('book', 18) + 'Collections</button>' +
        '<button class="btn clair" id="m-print">' + ico('print', 18) + 'Imprimer / PDF</button>' +
        '<button class="btn danger" id="m-sup">' + ico('trash', 18) + 'Supprimer</button><button class="btn" data-fermer>Fermer</button>', function (f, close) {
        f.querySelector('#m-dup').onclick = function () {
          close(); const c = JSON.parse(JSON.stringify(r)); c.id = ''; c.titre = r.titre + ' (variante)'; c.favori = false; c.cree_le = ''; c.a_verifier = [];
          S.brouillon = c; S.edit = null; location.hash = '#/editer/brouillon';
        };
        f.querySelector('#m-col').onclick = function () { close(); choisirCollections(r); };
        f.querySelector('#m-print').onclick = function () { close(); livrePdf([r], r.titre); };
        f.querySelector('#m-sup').onclick = function () { close(); confirmer('Supprimer « ' + r.titre + ' » ?', function () { supprimer('Recettes', r.id); toast('Recette supprimée'); location.hash = '#/recettes'; }); };
      });
    },
    'vers-courses': function (el) { ajouterRecetteAuxCourses(el.dataset.id); },
    'vers-menu': function (el) {
      const r = recette(el.dataset.id);
      fenetre('<h2>Ajouter au menu</h2><label class="champ"><span>Jour</span><input type="date" id="vm-d" value="' + iso(new Date()) + '"></label>' +
        '<div class="seg"><button class="on" data-m="midi" id="vm-midi">Midi</button><button data-m="soir" id="vm-soir">Soir</button></div>' +
        '<div class="grille g2"><button class="btn clair" data-fermer>Annuler</button><button class="btn" id="vm-ok">Ajouter</button></div>', function (f, close) {
        let mo = 'midi';
        ['midi', 'soir'].forEach(function (m) { f.querySelector('#vm-' + m).onclick = function () { mo = m; f.querySelectorAll('.seg button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m); }); }; });
        f.querySelector('#vm-ok').onclick = function () {
          const d = f.querySelector('#vm-d').value; if (!d) return;
          const ex = S.data.Menus.find(function (x) { return String(x.date) === d && x.moment === mo; });
          sauver('Menus', { id: ex ? ex.id : uid(), date: d, moment: mo, recette_id: r.id, texte: '', personnes: S.portions[r.id] || '', occasion: ex ? ex.occasion : '' });
          close(); toast('Ajoutée au menu');
        };
      });
    },
    'annuler-edit': function () { S.edit = null; revenir(); },
    'enregistrer': enregistrerEdition,
    'ajout-etape': function () { lireFormulaire(); S.edit.etapes.push({ texte: '' }); vEditeur(S.edit._pour); const t = $app.querySelectorAll('[data-etape]'); t[t.length - 1].focus(); },
    'suppr-etape': function (el) { lireFormulaire(); S.edit.etapes.splice(+el.dataset.i, 1); if (!S.edit.etapes.length) S.edit.etapes.push({ texte: '' }); vEditeur(S.edit._pour); },
    'col-edit': function (el) { lireFormulaire(); const c = S.edit.collections, i = c.indexOf(el.dataset.id); if (i >= 0) c.splice(i, 1); else c.push(el.dataset.id); vEditeur(S.edit._pour); },
    'photo-principale': async function () {
      lireFormulaire(); const fs = await choisirFichiers(false); if (!fs.length) return;
      chargement(true, 'Envoi de la photo…');
      try { S.edit.photo = await envoyerPhoto(fs[0], 'plat'); chargement(false); vEditeur(S.edit._pour); } catch (e) { chargement(false); erreur(e); }
    },
    'photo-etape': async function (el) {
      lireFormulaire(); const i = +el.dataset.i;
      if (S.edit.etapes[i].photo) { S.edit.etapes[i].photo = ''; vEditeur(S.edit._pour); toast('Photo de l\'étape retirée'); return; }
      const fs = await choisirFichiers(false); if (!fs.length) return;
      chargement(true, 'Envoi de la photo…');
      try { S.edit.etapes[i].photo = await envoyerPhoto(fs[0], 'etape'); chargement(false); vEditeur(S.edit._pour); } catch (e) { chargement(false); erreur(e); }
    },
    'ajout-galerie': async function () {
      lireFormulaire(); const fs = await choisirFichiers(true); if (!fs.length) return;
      chargement(true, 'Envoi des photos…');
      try { for (let i = 0; i < fs.length; i++) S.edit.photos.push(await envoyerPhoto(fs[i], 'galerie')); chargement(false); vEditeur(S.edit._pour); } catch (e) { chargement(false); erreur(e); }
    },
    'suppr-galerie': function (el) { lireFormulaire(); S.edit.photos.splice(+el.dataset.i, 1); vEditeur(S.edit._pour); },
    'mode-import': function (el) { allerQ('importer', { m: el.dataset.m }); },
    'coller': function () {
      if (!navigator.clipboard || !navigator.clipboard.readText) { toast('Touche longuement le champ puis « Coller ».'); return; }
      navigator.clipboard.readText().then(function (t) { document.getElementById('lien').value = (t || '').trim(); }, function () { toast('Touche longuement le champ puis « Coller ».'); });
    },
    'analyser-lien': analyserLien,
    'analyser-texte': function () {
      const t = document.getElementById('texte').value; if (!t.trim()) { toast('Colle d\'abord le texte de la recette.'); return; }
      S.brouillon = brouillonDepuisTexte(t, {}); S.edit = null; location.hash = '#/editer/brouillon';
    },
    'analyser-photo': analyserPhotos,
    'quitter-cuisine': function (el) { arreterVoix(); garderEcranAllume(false); if ('speechSynthesis' in window) speechSynthesis.cancel(); S.cuisson = null; location.replace('#/recette/' + el.dataset.id); },
    'etape': function (el) { changerEtape(+el.dataset.d); },
    'lire-etape': lireEtape,
    'voix': basculerVoix,
    'minuteur': function (el) { lancerMinuteur(+el.dataset.sec, el.dataset.label); },
    'stop-minuteur': function (el) { S.minuteurs = S.minuteurs.filter(function (t) { return t.id !== el.dataset.id; }); majMinuteurs(); },
    'ingredients-cuisine': function (el) {
      const r = recette(el.dataset.id); const base = num(r.personnes) || 4; const f = (S.portions[r.id] || base) / base;
      const c = S.cuisson.coches;
      fenetre('<div class="ligne entre"><h2>Ingrédients · ' + (S.portions[r.id] || base) + ' pers.</h2><button class="ico-btn" data-fermer aria-label="Fermer">' + ico('close', 18) + '</button></div><div id="ing-c">' +
        r.ingredients.map(function (ing, i) {
          const a = P.afficher(ing, f);
          return '<button class="coche ' + (c[i] ? 'on' : '') + '" role="checkbox" aria-checked="' + !!c[i] + '" data-i="' + i + '"><span class="case">' + (c[i] ? ico('check', 14, '#fff', 3) : '') + '</span><span class="txt">' + (a.qte ? '<b>' + esc(a.qte) + '</b> ' : '') + esc(a.reste) + '</span></button>';
        }).join('') + '</div><button class="btn" data-fermer>C\'est bon</button>', function (fen) {
        fen.querySelector('#ing-c').onclick = function (e) {
          const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; c[i] = !c[i];
          b.classList.toggle('on', c[i]); b.setAttribute('aria-checked', c[i]); b.querySelector('.case').innerHTML = c[i] ? ico('check', 14, '#fff', 3) : '';
        };
      });
    },
    'semaine': function (el) { S.semaine += +el.dataset.d; vMenus(); },
    'creneau': function (el) { editerCreneau(el.dataset.date, el.dataset.mo); },
    'courses-semaine': coursesSemaine,
    'choisir-liste': function (el) { localStorage.setItem(LS.liste, el.dataset.id); router(); },
    'nouvelle-liste': function () {
      fenetre('<h2>Nouvelle liste</h2><input type="text" id="l-nom" placeholder="Ex. Courses du samedi"><div class="grille g2"><button class="btn clair" data-fermer>Annuler</button><button class="btn" id="l-ok">Créer</button></div>', function (f, close) {
        f.querySelector('#l-ok').onclick = function () { nouvelleListe(f.querySelector('#l-nom').value.trim() || 'Ma liste'); close(); router(); };
      });
    },
    'vue-courses': function (el) { allerQ('courses', { vue: el.dataset.v }); },
    'cocher': function (el) { const a = S.data.Articles.find(function (x) { return x.id === el.dataset.id; }); if (!a) return; a.coche = !a.coche; sauver('Articles', a); router(); },
    'suppr-article': function (el) { supprimer('Articles', el.dataset.id); router(); },
    'ajout-article': ajouterArticle,
    'ajout-recette-courses': function () { choisirRecette('Ajouter les ingrédients de…', function (r) { ajouterRecetteAuxCourses(r.id); router(); }); },
    'menu-liste': function () {
      const l = listeCourante(); if (!l) return;
      const arts = articlesDe(l.id);
      fenetre('<h2>' + esc(l.nom) + '</h2><button class="btn clair" id="l-part">' + ico('share', 18) + 'Partager la liste</button><button class="btn clair" id="l-ren">' + ico('edit', 18) + 'Renommer</button>' +
        '<button class="btn clair" id="l-coch">' + ico('check', 18) + 'Retirer les produits cochés</button><button class="btn danger" id="l-sup">' + ico('trash', 18) + 'Supprimer la liste</button><button class="btn" data-fermer>Fermer</button>', function (f, close) {
        f.querySelector('#l-part').onclick = function () {
          close();
          const parRayon = {};
          arts.filter(function (a) { return !a.coche; }).forEach(function (a) { const aff = P.afficher({ q: a.q, u: a.u, nom: a.nom || a.texte }, 1); (parRayon[a.rayon || 'Divers'] = parRayon[a.rayon || 'Divers'] || []).push('- ' + (aff.qte ? aff.qte + ' ' : '') + aff.reste); });
          partagerTexte(l.nom, l.nom + '\n' + Object.keys(parRayon).map(function (k) { return '\n' + k.toUpperCase() + '\n' + parRayon[k].join('\n'); }).join('\n'));
        };
        f.querySelector('#l-ren').onclick = function () { const n = prompt('Nom de la liste', l.nom); if (n && n.trim()) { l.nom = n.trim(); sauver('Listes', l); close(); router(); } };
        f.querySelector('#l-coch').onclick = function () { supprimer('Articles', arts.filter(function (a) { return a.coche; }).map(function (a) { return a.id; })); close(); router(); };
        f.querySelector('#l-sup').onclick = function () { close(); confirmer('Supprimer la liste « ' + l.nom + ' » ?', function () { supprimer('Articles', arts.map(function (a) { return a.id; })); supprimer('Listes', l.id); localStorage.removeItem(LS.liste); router(); }); };
      });
    },
    'onglet-assist': function (el) { allerQ('assistant', { o: el.dataset.o }); },
    'frigo-suppr': function (el) { S.frigo.splice(+el.dataset.i, 1); localStorage.setItem(LS.frigo, JSON.stringify(S.frigo)); vAssistant({ o: 'frigo' }); },
    'frigo-vider': function () { S.frigo = []; localStorage.setItem(LS.frigo, '[]'); vAssistant({ o: 'frigo' }); },
    'ajout-sub': function () {
      fenetre('<h2>Ajouter un remplacement</h2><label class="champ"><span>Ingrédient</span><input type="text" id="s-i" placeholder="Ex. ricotta"></label><label class="champ"><span>Remplacé par</span><input type="text" id="s-r" placeholder="Ex. fromage frais + un peu de crème"></label>' +
        '<div class="grille g2"><button class="btn clair" data-fermer>Annuler</button><button class="btn" id="s-ok">Ajouter</button></div>', function (f, close) {
        f.querySelector('#s-ok').onclick = function () {
          const i = f.querySelector('#s-i').value.trim(), r = f.querySelector('#s-r').value.trim(); if (!i || !r) return;
          sauver('Substitutions', { id: uid(), ingredient: i, remplacement: r }); close(); vAssistant({ o: 'remplacer', q: i });
        };
      });
    },
    'autres-idees': function () { vAssistant({ o: 'idees' }); },
    'deconnexion': function () { localStorage.removeItem(LS.code); localStorage.removeItem(LS.cache); vCode(); },
    'sauver-cats': function () {
      const cats = [], sous = {};
      document.getElementById('cats').value.split('\n').forEach(function (l) {
        if (!l.trim()) return;
        const estSous = /^\s+/.test(l) || /^\s*[-–•*]/.test(l);
        const nom = l.replace(/^\s*[-–•*]?\s*/, '').trim();
        if (!nom) return;
        if (estSous && cats.length) { const c = cats[cats.length - 1]; (sous[c] = sous[c] || []).push(nom); }
        else if (cats.indexOf(nom) < 0) cats.push(nom);
      });
      if (!cats.length) return;
      sauver('Reglages', { id: 'categories', valeur: cats });
      sauver('Reglages', { id: 'sous_categories', valeur: sous });
      toast('Catégories enregistrées'); vReglages();
    },
    'export': exporter,
    'livre-tout': function () { livrePdf(trier(S.data.Recettes, 'az'), 'Toutes mes recettes'); }
  };
  // retour à l'écran précédent, sans repasser par « Je cuisine » ni par un formulaire
  function revenir() {
    const base = function (h) { return String(h || '').split('?')[0]; };
    const cur = base(location.hash);
    for (let i = S.pile.length - 1; i >= 0; i--) {
      const h = S.pile[i];
      if (base(h) === cur || /^#\/(cuisine|editer)\//.test(h)) continue;
      S.pile.length = i; location.hash = h; return;
    }
    S.pile = []; location.hash = '#/accueil';
  }
  function choisirCollections(r) {
    fenetre('<h2>Collections</h2><div class="puces" style="flex-wrap:wrap" id="cc">' + collectionsTriees().map(function (c) {
      const on = r.collections.indexOf(c.id) >= 0;
      return '<button class="puce ' + (on ? 'on' : '') + '" data-id="' + esc(c.id) + '" aria-pressed="' + on + '">' + esc(c.nom) + '</button>';
    }).join('') + '</div><button class="btn" data-fermer>Terminé</button>', function (f) {
      f.querySelector('#cc').onclick = function (e) {
        const b = e.target.closest('[data-id]'); if (!b) return;
        const i = r.collections.indexOf(b.dataset.id); if (i >= 0) r.collections.splice(i, 1); else r.collections.push(b.dataset.id);
        b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0); sauver('Recettes', r);
      };
      f.parentNode.addEventListener('click', function (e) { if (e.target === f.parentNode || e.target.closest('[data-fermer]')) router(); });
    });
  }

  $app.addEventListener('click', function (e) {
    const el = e.target.closest('[data-act]');
    if (!el || !ACT[el.dataset.act]) return;
    e.preventDefault();
    try { const r = ACT[el.dataset.act](el, e); if (r && r.catch) r.catch(erreur); } catch (err) { erreur(err); }
  });
  $app.addEventListener('input', function (e) {
    if (S.edit && e.target.matches('[data-champ],[data-etape]')) {
      if (e.target.dataset.champ) S.edit[e.target.dataset.champ] = e.target.value;
      else if (S.edit.etapes[+e.target.dataset.etape]) S.edit.etapes[+e.target.dataset.etape].texte = e.target.value;
    }
  });
  $app.addEventListener('change', function (e) {
    if (S.edit && e.target.matches('select[data-champ]')) {
      S.edit[e.target.dataset.champ] = e.target.value;
      if (e.target.dataset.champ === 'categorie') {
        lireFormulaire(); S.edit.sous_categorie = '';
        const y = window.scrollY; vEditeur(S.edit._pour); window.scrollTo(0, y);
      }
    }
  });

  // ------------------------------------------------------------------
  // Navigation
  // ------------------------------------------------------------------
  function router() {
    const hq = hashQuery();
    const parts = hq.chemin.split('/');
    const v = parts[0] || 'accueil';
    if (v !== 'cuisine' && S.cuisson) { arreterVoix(); garderEcranAllume(false); }
    if (v !== 'editer') S.edit = null;
    const h0 = location.hash || '#/accueil';
    if (S.pile[S.pile.length - 1] !== h0) { S.pile.push(h0); if (S.pile.length > 60) S.pile.shift(); }
    const memeVue = S.vue === hq.chemin;
    S.vue = hq.chemin;
    document.querySelectorAll('.voile').forEach(function (x) { x.remove(); });
    switch (v) {
      case 'accueil': vAccueil(); break;
      case 'recettes': vRecettes(hq.q); break;
      case 'recette': vRecette(parts[1], hq.q); break;
      case 'editer': vEditeur(parts[1] || 'nouveau'); break;
      case 'importer': vImporter(hq.q); break;
      case 'je-cuisine': vAccueil(); vChoisirCuisine(); break;
      case 'cuisine': vCuisine(parts[1], hq.q); break;
      case 'menus': vMenus(); break;
      case 'courses': vCourses(hq.q); break;
      case 'assistant': vAssistant(hq.q); break;
      case 'reglages': vReglages(); break;
      default: vAccueil();
    }
    if (!memeVue) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', router);

  // Partage depuis l'iPhone (Raccourci) : https://…/?import=<lien ou texte>
  function lireImportPartage() {
    try {
      const p = new URLSearchParams(location.search);
      const v = p.get('import') || p.get('url') || p.get('texte');
      if (v) { sessionStorage.setItem('cg_import', v); history.replaceState(null, '', location.pathname + '#/importer'); }
    } catch (e) { /* ignore */ }
  }
  function traiterImportPartage() {
    let v = null;
    try { v = sessionStorage.getItem('cg_import'); sessionStorage.removeItem('cg_import'); } catch (e) { v = null; }
    if (!v) return false;
    const m = /https?:\/\/[^\s"'<>]+/.exec(v);
    if (m) {
      history.replaceState(null, '', location.pathname + '#/importer'); router();
      const i = document.getElementById('lien');
      if (i) { i.value = m[0].replace(/[).,;!?»]+$/, ''); analyserLien(); }
    } else {
      history.replaceState(null, '', location.pathname + '#/importer?m=texte'); router();
      const t = document.getElementById('texte'); if (t) t.value = v;
    }
    return true;
  }

  function demarrer() {
    if (!MODE_ESSAI && !localStorage.getItem(LS.code)) { vCode(); return; }
    let cache = null;
    if (!MODE_ESSAI) { try { cache = JSON.parse(localStorage.getItem(LS.cache) || 'null'); } catch (e) { cache = null; } }
    if (cache) { S.data = normaliserDonnees(cache); router(); }
    else chargement(true, 'Ouverture du carnet…');
    api('getAll').then(function (d) {
      chargement(false);
      S.data = normaliserDonnees(d); cacheSauver();
      if (traiterImportPartage()) return;
      if (S.vue && S.vue.indexOf('editer') === 0 && cache) return; // ne pas effacer un formulaire en cours
      router();
    }, function (e) {
      chargement(false);
      if (e.code === 'CODE') { localStorage.removeItem(LS.code); vCode('Le code familial a changé : tape le nouveau.'); return; }
      if (!cache) $app.innerHTML = '<div class="accueil-code"><h1>Pas de connexion</h1><p class="doux">' + esc(e.message) + '</p><button class="btn" onclick="location.reload()">Réessayer</button></div>';
      else toast('Hors connexion : affichage de la dernière version.', 3500);
    });
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && S.cuisson && location.hash.indexOf('#/cuisine') === 0) garderEcranAllume(true);
  });
  lireImportPartage();
  demarrer();
})();
