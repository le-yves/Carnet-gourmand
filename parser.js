/* Mon Carnet Gourmand — lecture des recettes sans IA (découpage par règles) */
(function (root) {
  'use strict';

  const FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };

  // unités reconnues (ordre : les plus longues d'abord)
  const UNITES = [
    ['cuillères à soupe', 'c. à s.'], ['cuillère à soupe', 'c. à s.'], ['cuillerées à soupe', 'c. à s.'], ['cuillerée à soupe', 'c. à s.'],
    ['cuillères à café', 'c. à c.'], ['cuillère à café', 'c. à c.'], ['cuillerées à café', 'c. à c.'], ['cuillerée à café', 'c. à c.'],
    ['c. à soupe', 'c. à s.'], ['c. à café', 'c. à c.'], ['c.à.s.', 'c. à s.'], ['c.à.s', 'c. à s.'], ['c. à s.', 'c. à s.'], ['c. à s', 'c. à s.'],
    ['c.à.c.', 'c. à c.'], ['c.à.c', 'c. à c.'], ['c. à c.', 'c. à c.'], ['c. à c', 'c. à c.'],
    ['càs', 'c. à s.'], ['cas', 'c. à s.'], ['cs', 'c. à s.'], ['càc', 'c. à c.'], ['cac', 'c. à c.'], ['cc', 'c. à c.'],
    ['kilogrammes', 'kg'], ['kilogramme', 'kg'], ['grammes', 'g'], ['gramme', 'g'], ['kg', 'kg'], ['gr', 'g'], ['mg', 'mg'], ['g', 'g'],
    ['millilitres', 'ml'], ['litres', 'l'], ['litre', 'l'], ['ml', 'ml'], ['cl', 'cl'], ['dl', 'dl'], ['l', 'l'],
    ['pincées', 'pincée'], ['pincée', 'pincée'], ['sachets', 'sachet'], ['sachet', 'sachet'], ['boîtes', 'boîte'], ['boîte', 'boîte'],
    ['tranches', 'tranches'], ['tranche', 'tranche'], ['gousses', 'gousses'], ['gousse', 'gousse'], ['bottes', 'bottes'], ['botte', 'botte'],
    ['bouquets', 'bouquets'], ['bouquet', 'bouquet'], ['brins', 'brins'], ['brin', 'brin'], ['feuilles', 'feuilles'], ['feuille', 'feuille'],
    ['pots', 'pots'], ['pot', 'pot'], ['verres', 'verres'], ['verre', 'verre'], ['tasses', 'tasses'], ['tasse', 'tasse'],
    ['poignées', 'poignées'], ['poignée', 'poignée'], ['morceaux', 'morceaux'], ['morceau', 'morceau'], ['filets', 'filets'], ['filet', 'filet'],
    ['noisettes', 'noisettes'], ['noisette', 'noisette'], ['noix', 'noix'], ['rouleaux', 'rouleaux'], ['rouleau', 'rouleau'],
    ['pavés', 'pavés'], ['pavé', 'pavé'], ['escalopes', 'escalopes'], ['escalope', 'escalope'], ['branches', 'branches'], ['branche', 'branche']
  ];

  const RAYONS = [
    ['Produits frais', ['creme', 'lait', 'beurre', 'oeuf', 'yaourt', 'yogourt', 'fromage', 'parmesan', 'mozzarella', 'feta', 'burrata', 'chevre',
      'emmental', 'gruyere', 'comte', 'mascarpone', 'ricotta', 'pate feuilletee', 'pate brisee', 'pate sablee', 'pate a pizza', 'reblochon',
      'raclette', 'camembert', 'roquefort', 'fromage blanc', 'petit suisse', 'skyr', 'tofu']],
    ['Boucherie / Poissonnerie', ['poulet', 'boeuf', 'veau', 'porc', 'agneau', 'dinde', 'canard', 'jambon', 'lardon', 'saucisse', 'viande',
      'steak', 'escalope', 'saumon', 'thon frais', 'cabillaud', 'crevette', 'poisson', 'moule', 'chorizo', 'bacon', 'merguez', 'lapin',
      'cotelette', 'roti', 'gigot', 'magret', 'blanc de poulet', 'cuisse', 'haché', 'hache', 'dorade', 'bar ', 'colin', 'lieu', 'noix de saint-jacques', 'saint jacques']],
    ['Boulangerie', ['pain', 'baguette', 'brioche', 'feuilles de brick', 'brick', 'tortilla', 'wrap', 'pita']],
    ['Surgelés', ['surgele', 'glace']],
    ['Boissons', ['vin ', 'vin blanc', 'vin rouge', 'biere', 'jus d', 'eau gazeuse', 'cidre', 'porto', 'rhum', 'cognac']],
    ['Fruits et légumes', ['tomate', 'oignon', 'ail', 'echalote', 'carotte', 'courgette', 'aubergine', 'poivron', 'salade', 'laitue',
      'concombre', 'citron', 'orange', 'pomme', 'poire', 'banane', 'fraise', 'framboise', 'myrtille', 'persil', 'basilic', 'coriandre',
      'menthe', 'ciboulette', 'thym', 'romarin', 'champignon', 'pomme de terre', 'patate', 'epinard', 'poireau', 'chou', 'brocoli',
      'potimarron', 'courge', 'avocat', 'gingembre', 'celeri', 'radis', 'fruits rouges', 'herbes', 'lime', 'mangue', 'ananas', 'kiwi',
      'peche', 'abricot', 'cerise', 'raisin', 'melon', 'pasteque', 'betterave', 'navet', 'fenouil', 'asperge', 'haricot vert', 'petits pois',
      'roquette', 'mache', 'aneth', 'estragon', 'laurier', 'citronnelle', 'patate douce', 'butternut', 'artichaut', 'endive', 'rhubarbe']]
  ];

  function sansAccents(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').toLowerCase();
  }

  function nombre(txt) {
    if (txt == null) return null;
    let t = String(txt).trim();
    if (FRACTIONS[t] != null) return FRACTIONS[t];
    let m = /^(\d+)\s*([½¼¾⅓⅔⅛])$/.exec(t);
    if (m) return parseInt(m[1], 10) + FRACTIONS[m[2]];
    m = /^(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(t);
    if (m) return parseInt(m[1], 10) + parseInt(m[2], 10) / parseInt(m[3], 10);
    m = /^(\d+)\s*\/\s*(\d+)$/.exec(t);
    if (m) return parseInt(m[1], 10) / parseInt(m[2], 10);
    m = /^(\d+(?:[.,]\d+)?)\s*(?:-|à|a)\s*(\d+(?:[.,]\d+)?)$/.exec(t); // fourchette 2-3 → 2
    if (m) return parseFloat(m[1].replace(',', '.'));
    t = t.replace(',', '.');
    const v = parseFloat(t);
    return isNaN(v) ? null : v;
  }

  const RE_QTE = /^(\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛]|\d+(?:[.,]\d+)?\s*(?:-|à)\s*\d+(?:[.,]\d+)?)/;
  const PUCES = /^[\s\-–—•*·▪●◦○✓✔✅☑️👉➡️🔸🔹▫️⭐️]+/u;

  function lireIngredient(ligne) {
    const texte = String(ligne || '').replace(PUCES, '').replace(/\s+/g, ' ').trim();
    if (!texte) return null;
    let reste = texte;
    let q = null, u = '';
    const mq = RE_QTE.exec(reste);
    if (mq) {
      q = nombre(mq[1]);
      reste = reste.slice(mq[0].length).trim();
    }
    const low = reste.toLowerCase();
    for (let i = 0; i < UNITES.length; i++) {
      const forme = UNITES[i][0];
      if (low.startsWith(forme)) {
        const apres = reste.charAt(forme.length);
        if (apres === '' || /[\s.)'’]/.test(apres) || forme.endsWith('.')) {
          if (q == null && forme.length <= 2) break; // "l" ou "g" seuls sans quantité : ce n'est pas une unité
          u = UNITES[i][1];
          reste = reste.slice(forme.length).replace(/^\.\s*/, ' ').trim();
          break;
        }
      }
    }
    if (q == null && !u) {
      // « Sel, poivre » ou « 1 pincée » sans chiffre
      return { q: null, u: '', nom: texte, texte: texte, rayon: rayon(texte) };
    }
    return { q: q, u: u, nom: reste, texte: texte, rayon: rayon(reste || texte) };
  }

  function rayon(nom) {
    const n = ' ' + sansAccents(nom).replace(/[^a-z0-9 ]/g, ' ') + ' ';
    for (let i = 0; i < RAYONS.length; i++) {
      const mots = RAYONS[i][1];
      for (let j = 0; j < mots.length; j++) {
        const k = mots[j];
        if (n.indexOf(' ' + k) >= 0) return RAYONS[i][0];
      }
    }
    return 'Épicerie';
  }

  // nom « de base » pour regrouper les ingrédients identiques
  function cleNom(nom) {
    let n = sansAccents(nom)
      .replace(/\([^)]*\)/g, ' ')
      .split(/[,;]| pour | ou /)[0]
      .replace(/^(de la |de l'|de l’|du |des |de |d'|d’)/, '')
      .replace(/[^a-z0-9' ]/g, ' ')
      .replace(/\s+/g, ' ').trim();
    n = n.split(' ').map(function (w) { return w.length > 3 ? w.replace(/(s|x)$/, '') : w; }).join(' ');
    return n;
  }

  const CONV = { g: ['g', 1], kg: ['g', 1000], mg: ['g', 0.001], ml: ['ml', 1], cl: ['ml', 10], dl: ['ml', 100], l: ['ml', 1000] };

  function versBase(q, u) {
    if (q == null) return { q: null, u: u };
    if (CONV[u]) return { q: q * CONV[u][1], u: CONV[u][0] };
    return { q: q, u: u };
  }

  function joliUnite(q, u) {
    if (u === 'g' && q >= 1000) return { q: q / 1000, u: 'kg' };
    if (u === 'ml' && q >= 1000) return { q: q / 1000, u: 'l' };
    if (u === 'ml' && q >= 10 && q % 10 === 0) return { q: q / 10, u: 'cl' };
    return { q: q, u: u };
  }

  function arrondi(q, u) {
    if (q == null) return null;
    if (u === 'g' || u === 'ml') {
      if (q >= 100) return Math.round(q / 5) * 5;
      return Math.round(q);
    }
    if (q >= 10) return Math.round(q);
    if (!u && q >= 2) return Math.round(q);          // 4,5 œufs → 5
    if (!u) return Math.max(0.5, Math.round(q * 2) / 2);
    return Math.round(q * 4) / 4;
  }

  function formatQ(q) {
    if (q == null) return '';
    const ent = Math.floor(q + 1e-9);
    const frac = Math.round((q - ent) * 100) / 100;
    const map = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    if (frac === 0) return String(ent);
    if (map[frac]) return (ent ? ent + ' ' : '') + map[frac];
    return String(Math.round(q * 10) / 10).replace('.', ',');
  }

  // texte affiché pour un ingrédient, avec un facteur (nb personnes)
  function afficher(ing, facteur) {
    if (!ing) return '';
    if (ing.q == null) return { qte: '', reste: ing.nom || ing.texte || '' };
    let q = ing.q * (facteur || 1);
    let u = ing.u || '';
    const b = versBase(q, u);
    let j = joliUnite(b.q, b.u);
    if (!CONV[u]) j = { q: q, u: u };
    else if (u === 'cl' && j.u === 'ml' && j.q < 10) j = { q: q, u: 'cl' };
    const qa = arrondi(j.q, j.u);
    return { qte: formatQ(qa) + (j.u ? ' ' + j.u : ''), reste: ing.nom || '' };
  }

  // ------------------------------------------------------------------
  // Découpage d'un texte libre (légende Instagram, texte copié, OCR)
  // ------------------------------------------------------------------

  const RE_TITRE_ING = /^(ingr[ée]dients?|il vous faut|il te faut|liste des courses|pour la p[âa]te|pour la garniture|pour la sauce|pour le gla[çc]age|pour la cr[èe]me)\b/i;
  const RE_TITRE_ETAPES = /^(pr[ée]paration|[ée]tapes?|instructions?|d[ée]roul[ée]|m[ée]thode|r[ée]alisation|la recette|recette\s*:|progression)\b/i;
  const RE_TITRE_NOTES = /^(astuces?|conseils?|notes?|le petit plus|variante|bon app[ée]tit)\b/i;
  const RE_ETAPE_NUM = /^(?:[ée]tape\s*)?(\d{1,2})\s*[.)\-:–]\s*|^(?:[ée]tape\s*)(\d{1,2})\b\s*/i;
  const RE_EMOJI_NUM = /^[0-9]️?⃣\s*/u;

  function minutes(txt) {
    if (!txt) return null;
    const h = /(\d+)\s*h(?:eures?)?\s*(\d+)?/i.exec(txt);
    if (h) return parseInt(h[1], 10) * 60 + (h[2] ? parseInt(h[2], 10) : 0);
    const m = /(\d+)\s*(?:min|mn|minutes?)/i.exec(txt);
    return m ? parseInt(m[1], 10) : null;
  }

  function nettoyerLegende(texte) {
    let t = String(texte || '');
    // og:description Instagram : « 1 234 J'aime, 12 commentaires - compte le date : "légende" »
    const ig = /^[\d\s.,kKmM]+\s*(?:likes?|J’aime|J'aime)[^:]*:\s*["“](.*)["”]\.?\s*$/s.exec(t);
    if (ig) t = ig[1];
    return t.replace(/\\n/g, '\n').replace(/\r/g, '');
  }

  function ressembleIngredient(l) {
    if (l.length > 90) return false;
    if (RE_QTE.test(l.replace(PUCES, '').trim())) return !/[.!?]$/.test(l) || l.length < 50;
    return false;
  }

  function lireTexte(brut) {
    const texte = nettoyerLegende(brut);
    const lignes = texte.split('\n').map(function (l) { return l.replace(/\s+$/g, '').trim(); });
    const res = { titre: '', ingredients: [], etapes: [], personnes: null, prep_min: null, cuisson_min: null, temperature: '', notes: [] };
    let mode = null;
    let sansSection = [];

    lignes.forEach(function (l, idx) {
      if (!l) return;
      const ln = l.replace(PUCES, '').trim();
      if (/^(#\S+\s*)+$/.test(ln)) return; // ligne de hashtags
      const low = sansAccents(ln);

      // infos générales
      const pers = /(?:pour|for)\s+(\d+)\s*(?:personnes?|pers\.?|parts?|portions?|convives?|gourmands?)?/i.exec(ln) || /(\d+)\s*(?:personnes|pers\.|parts|portions)\b/i.exec(ln);
      if (pers && res.personnes == null && ln.length < 60) res.personnes = parseInt(pers[1], 10);
      if (/pr[ée]paration\s*:?\s*\d/i.test(ln) && res.prep_min == null) res.prep_min = minutes(ln.split(/pr[ée]paration/i)[1]);
      if (/cuisson\s*:?\s*\d/i.test(ln) && res.cuisson_min == null) res.cuisson_min = minutes(ln.split(/cuisson/i)[1]);
      const temp = /(\d{2,3})\s*°\s*C?/i.exec(ln);
      if (temp && !res.temperature) res.temperature = temp[1] + ' °C';
      const th = /\bth(?:ermostat)?\.?\s*(\d)\b/i.exec(ln);
      if (th && !res.temperature) res.temperature = (parseInt(th[1], 10) * 30) + ' °C';
      const estMeta = ln.length < 50 && (/^(pr[ée]paration|cuisson|repos|temps|total)\s*:?\s*\d/i.test(ln) || /^pour\s+\d+/i.test(ln) || /^\d+\s*(personnes|parts|portions)/i.test(ln));
      if (estMeta) return;

      if (RE_TITRE_ING.test(ln) && ln.length < 50) { mode = 'ing'; return; }
      if (RE_TITRE_ETAPES.test(ln) && ln.length < 50) { mode = 'etapes'; return; }
      if (RE_TITRE_NOTES.test(ln) && ln.length < 50) { mode = 'notes'; const r = ln.replace(RE_TITRE_NOTES, '').replace(/^\s*[:\-–]\s*/, ''); if (r) res.notes.push(r); return; }

      if (!res.titre && idx < 3 && ln.length <= 70 && !ressembleIngredient(ln) && !RE_ETAPE_NUM.test(ln) && mode == null) {
        res.titre = ln.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+/gu, '').replace(/\s*[:!]+\s*$/, '').trim();
        return;
      }

      if (mode === 'ing') {
        if (RE_ETAPE_NUM.test(ln) || RE_EMOJI_NUM.test(ln) || ln.length > 110) { mode = 'etapes'; }
        else { const ing = lireIngredient(ln); if (ing) res.ingredients.push(ing); return; }
      }
      if (mode === 'etapes') {
        const e = ln.replace(RE_EMOJI_NUM, '').replace(RE_ETAPE_NUM, '').trim();
        if (e) res.etapes.push(e);
        return;
      }
      if (mode === 'notes') { res.notes.push(ln); return; }
      sansSection.push(ln);
    });

    // pas de sections : on devine ligne par ligne
    sansSection.forEach(function (ln) {
      if (ressembleIngredient(ln)) { const ing = lireIngredient(ln); if (ing) res.ingredients.push(ing); }
      else if (RE_ETAPE_NUM.test(ln) || RE_EMOJI_NUM.test(ln) || ln.length > 40) {
        res.etapes.push(ln.replace(RE_EMOJI_NUM, '').replace(RE_ETAPE_NUM, '').trim());
      } else if (/^[-•*·]/.test(ln)) {
        const ing = lireIngredient(ln); if (ing) res.ingredients.push(ing);
      }
    });

    // une seule longue étape avec plusieurs phrases → on la découpe
    if (res.etapes.length === 1 && res.etapes[0].length > 160) {
      res.etapes = res.etapes[0].split(/(?<=[.!])\s+(?=[A-ZÉÈÀÂÎÔÛ])/).map(function (s) { return s.trim(); }).filter(Boolean);
    }
    return res;
  }

  // durées repérées dans une étape (pour les minuteurs)
  function dureesEtape(texte) {
    const out = [];
    const re = /(\d+)\s*(?:h|heures?)\s*(\d+)?|(\d+)\s*(?:à|-)\s*(\d+)\s*(?:min|mn|minutes?)|(\d+)\s*(?:min|mn|minutes?)|(\d+)\s*(?:s|sec|secondes?)\b/gi;
    let m;
    while ((m = re.exec(texte || ''))) {
      let sec = 0, label = m[0];
      if (m[1]) sec = parseInt(m[1], 10) * 3600 + (m[2] ? parseInt(m[2], 10) * 60 : 0);
      else if (m[4]) sec = parseInt(m[4], 10) * 60;
      else if (m[5]) sec = parseInt(m[5], 10) * 60;
      else if (m[6]) sec = parseInt(m[6], 10);
      if (sec > 0 && sec <= 24 * 3600) out.push({ sec: sec, label: label.trim() });
    }
    return out;
  }

  const api = {
    lireIngredient: lireIngredient, lireTexte: lireTexte, rayon: rayon, cleNom: cleNom, versBase: versBase,
    joliUnite: joliUnite, arrondi: arrondi, formatQ: formatQ, afficher: afficher, sansAccents: sansAccents,
    dureesEtape: dureesEtape, minutes: minutes, nombre: nombre, RAYONS_ORDRE: ['Fruits et légumes', 'Boucherie / Poissonnerie',
      'Produits frais', 'Boulangerie', 'Épicerie', 'Surgelés', 'Boissons', 'Divers']
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CGParser = api;
})(typeof window !== 'undefined' ? window : this);
