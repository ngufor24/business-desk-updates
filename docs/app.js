'use strict';
// Business Desk on the owner's phone: a read-only page. The computer of the business sends its figures, sealed with
// a key that is only in the link (after the "#", which a browser never sends) and then on this phone, locked by the PIN.
(() => {
  const API = 'AIzaSyCPG_Xa4UKuATlWyWAMBfhJUaRJN_pt8wo', PROJECT = 'hotel-desk-ceb5f';
  const DOCS = `projects/${PROJECT}/databases/(default)/documents`, DB = `https://firestore.googleapis.com/v1/${DOCS}`;
  const TRIES = 10, LOCK_MS = 3 * 60000, REFRESH_MS = 5 * 60000, ITER = 310000;
  if (window.top !== window.self) return;   // never inside another site

  // ---------- language ----------
  const FR = {
    'Your business on your phone': 'Votre entreprise sur votre téléphone',
    'On the computer, open Business Desk, then Administration → Results on the phone → Link a phone. Scan the square code with the camera of this phone.': "Sur l'ordinateur, ouvrez Business Desk, puis Administration → Résultats sur le téléphone → Lier un téléphone. Scannez le code carré avec l'appareil photo de ce téléphone.",
    'Or paste the link here': 'Ou collez le lien ici', 'Continue': 'Continuer', 'This link is not complete. Copy it again.': "Ce lien n'est pas complet. Copiez-le à nouveau.",
    'Choose a PIN': 'Choisissez un code PIN', 'You will type these 6 digits each time you open the page. Do not use your Mobile Money PIN.': "Vous taperez ces 6 chiffres à chaque ouverture de la page. N'utilisez pas votre code Mobile Money.",
    'PIN (6 digits)': 'Code PIN (6 chiffres)', 'Type the PIN again': 'Tapez le PIN à nouveau', 'Link this phone': 'Lier ce téléphone', 'Linking…': 'Liaison…',
    'The PIN has 6 digits.': 'Le code PIN a 6 chiffres.', 'The two PINs are not the same.': 'Les deux codes PIN sont différents.', 'This PIN is too easy to guess.': 'Ce code PIN est trop facile à deviner.',
    'This link has expired or was already used. On the computer, make a new one.': "Ce lien a expiré ou a déjà servi. Faites-en un nouveau sur l'ordinateur.",
    'No internet. Check the connection and try again.': "Pas d'internet. Vérifiez la connexion et réessayez.",
    'Something went wrong: {e}': 'Un problème est survenu : {e}',
    'On an iPhone, do this first': "Sur iPhone, faites d'abord ceci",
    'Without this, the iPhone can forget the page after 7 days.': "Sans cela, l'iPhone peut oublier la page après 7 jours.",
    'Touch "Copy the link" below.': 'Touchez « Copier le lien » ci-dessous.', 'Touch Share, then "Add to Home Screen".': "Touchez Partager, puis « Sur l'écran d'accueil ».",
    'Open the Business Desk icon and paste the link.': "Ouvrez l'icône Business Desk et collez le lien.", 'Copy the link': 'Copier le lien', 'Link copied': 'Lien copié', 'Use it in the browser instead': 'Utiliser plutôt le navigateur',
    'Enter your PIN': 'Entrez votre code PIN', 'Open': 'Ouvrir', 'Wrong PIN. {n} tries left.': 'PIN incorrect. Il reste {n} essais.', 'Forgot the PIN?': 'PIN oublié ?',
    'Too many wrong PINs. This phone was cleared. Link it again on the computer.': "Trop de codes PIN incorrects. Ce téléphone a été effacé. Liez-le à nouveau sur l'ordinateur.",
    'Remove the business from this phone? To see it again, make a new link on the computer.': "Retirer l'entreprise de ce téléphone ? Pour la revoir, faites un nouveau lien sur l'ordinateur.",
    'Remove from this phone': 'Retirer de ce téléphone', 'Keep it': 'Garder', 'Lock': 'Verrouiller', 'Refresh': 'Actualiser',
    'This phone was removed on the computer. The figures were erased.': "Ce téléphone a été retiré sur l'ordinateur. Les chiffres ont été effacés.",
    'Waiting for the first figures…': 'En attente des premiers chiffres…',
    'Last figures from the computer: {t} ({a})': "Derniers chiffres de l'ordinateur : {t} ({a})", 'just now': "à l'instant", '{n} min ago': 'il y a {n} min', '{n} h ago': 'il y a {n} h', '{n} days ago': 'il y a {n} jours',
    'No internet on this phone. These are the last figures it received.': "Pas d'internet sur ce téléphone. Voici les derniers chiffres reçus.",
    'The computer has not sent anything for more than an hour. It may be off or without internet.': "L'ordinateur n'a rien envoyé depuis plus d'une heure. Il est peut-être éteint ou sans internet.",
    'The Business Desk plan has ended. New figures come again when it is renewed.': 'La formule Business Desk est terminée. Les nouveaux chiffres reviendront après le renouvellement.',
    'This phone can no longer read the figures. If it lasts, link it again on the computer.': "Ce téléphone ne peut plus lire les chiffres. Si cela dure, liez-le à nouveau sur l'ordinateur.",
    'Install on this phone': 'Installer sur ce téléphone', 'Business Desk opens like an app, from its own icon. It uses almost no space.': "Business Desk s'ouvre comme une application, avec sa propre icône. Elle ne prend presque pas de place.", 'Install': 'Installer', 'Not now': 'Plus tard', 'Back': 'Retour',
    'Touch the three dots ⋮ of the browser, at the top or at the bottom.': 'Touchez les trois points ⋮ du navigateur, en haut ou en bas.', 'Touch "Install app" or "Add to Home screen".': "Touchez « Installer l'application » ou « Ajouter à l'écran d'accueil ».", 'Open the Business Desk icon and type your PIN.': "Ouvrez l'icône Business Desk et tapez votre code PIN.",
    'If the icon is already on this phone, there is nothing to do.': "Si l'icône est déjà sur ce téléphone, il n'y a rien à faire.",
    'On an iPhone, the installed page must be linked once more.': "Sur iPhone, la page installée doit être liée encore une fois.", 'On the computer, make a new link and open it on this iPhone. It shows you the steps.': "Sur l'ordinateur, faites un nouveau lien et ouvrez-le sur cet iPhone. Il vous montre les étapes.",
    'Results': 'Résultats', 'Projects': 'Projets', 'Reminders': 'Rappels', 'In progress': 'En cours', 'Future projects': 'Projets à venir', 'On hold': 'En pause',
    'Nothing to remember in the next days.': 'Rien à retenir pour les prochains jours.', 'No projects are open.': "Aucun projet n'est ouvert.", 'Record them on the computer: Projects → New project.': "Enregistrez-les sur l'ordinateur : Projets → Nouveau projet.",
    'Planned start': 'Début prévu', 'End date of the project': 'Date de fin du projet', 'Task': 'Tâche', 'Tasks': 'Tâches', 'Invoice {n} not paid: {m}': 'Facture {n} non payée : {m}', 'Over the budget by {m}': 'Budget dépassé de {m}',
    '1 day late': '1 jour de retard', '{n} days late': '{n} jours de retard', 'today': "aujourd'hui", 'tomorrow': 'demain', 'in {n} days': 'dans {n} jours', 'Show all ({n})': 'Tout afficher ({n})',
    'Start': 'Début', 'End': 'Fin', 'starts {d}': 'début {d}', 'ends {d}': 'fin {d}', 'Tasks done: {a}/{b}': 'Tâches faites : {a}/{b}', 'Led by': 'Responsable', 'Budget': 'Budget', 'Spent': 'Dépensé', '{n} % of the budget spent': '{n} % du budget dépensé', 'Agreed price': 'Prix convenu', 'Invoiced': 'Facturé', 'Still owed by the client': 'Reste dû par le client', 'Profit so far': "Bénéfice à ce jour", 'started': 'commencée', 'and {n} more': 'et {n} autres',
    'Repairs': 'Réparations', 'Alerts': 'Alertes', 'No alert.': 'Aucune alerte.', 'No repair is waiting.': "Aucune réparation en attente.", 'Record them on the computer: Repairs → New repair.': "Enregistrez-les sur l'ordinateur : Réparations → Nouvelle réparation.",
    'Past the promised date': 'Date promise dépassée', 'Promised for {d}': 'Promis pour {d}', 'Estimate not answered for {n} days': 'Devis sans réponse depuis {n} jours', 'Waiting for parts for {n} days': 'En attente de pièces depuis {n} jours', 'Ready for {n} days, not collected': 'Prêt depuis {n} jours, non retiré',
    'Ready for pickup': 'Prêt à retirer', 'Waiting for approval': "En attente d'accord", 'Waiting for parts': 'En attente de pièces', 'Repairing': 'En réparation', 'Checking': 'En vérification', 'Dropped off': 'Déposé', 'Not collected': 'Non retirées',
    'Fault': 'Panne', 'Technician': 'Technicien', 'Promised': 'Promis', 'Price': 'Prix', 'Paid': 'Payé', 'Balance due at pickup': 'Reste à payer au retrait', 'Estimate refused': 'Devis refusé', 'Estimate agreed': 'Devis accepté',
    'Alerts appear here when you open the page.': 'Les alertes apparaissent ici quand vous ouvrez la page.', 'Every branch is counted.': 'Toutes les agences sont comptées.',
    'Projects count every branch.': 'Les projets comptent toutes les agences.', 'Reminders appear here when you open the page.': "Les rappels apparaissent ici quand vous ouvrez la page.",
    'Today': "Aujourd'hui", 'Yesterday': 'Hier', '7 days': '7 jours', 'This month': 'Ce mois', 'Last month': 'Mois dernier',
    'Branch': 'Agence', 'All branches': 'Toutes les agences', 'Branches': 'Agences', 'Closed': 'Fermée', 'data of {t}': 'données de {t}', 'nothing received yet': 'rien reçu encore',
    'Sales': 'Ventes', '{n} receipts': '{n} reçus', '1 receipt': '1 reçu', '{n} items sold': '{n} articles vendus', 'Cash in the till': 'En caisse', 'Cash in minus cash out': 'Entrées moins sorties de caisse', 'Expenses': 'Dépenses', 'Profit': 'Bénéfice', 'Sales per day': 'Ventes par jour',
    'Sales of the last 14 days': 'Ventes des 14 derniers jours', 'Touch a bar to see the day.': 'Touchez une barre pour voir le jour.', 'Show as a list': 'Voir en liste',
    'Money received': 'Argent reçu', 'Nothing received in this period.': 'Rien reçu pendant cette période.', 'Debts': 'Dettes', 'Customers owe you': 'Les clients vous doivent', 'You owe suppliers': 'Vous devez aux fournisseurs', 'No name': 'Sans nom',
    'Low stock': 'Stock bas', 'No product is low.': "Aucun produit n'est bas.", 'minimum {n}': 'minimum {n}', 'and {n} more on the computer': "et {n} autres sur l'ordinateur", 'Debts and stock are those of the last figures, whatever the period.': 'Les dettes et le stock sont ceux des derniers chiffres, quelle que soit la période.',
    'Cash': 'Espèces', 'Bank transfer': 'Virement bancaire', 'Card': 'Carte', 'Cheque': 'Chèque', 'Other': 'Autre',
    'piece': 'pièce', 'bag': 'sac', 'box': 'boîte', 'bottle': 'bouteille', 'carton': 'carton', 'pack': 'paquet', 'dozen': 'douzaine', 'ton': 'tonne', 'metre': 'mètre',
    'sheet': 'feuille', 'roll': 'rouleau', 'plate': 'assiette', 'glass': 'verre', 'hour': 'heure', 'day': 'jour', 'job': 'prestation'
  };
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => localStorage.setItem(k, v), del: k => { try { localStorage.removeItem(k); } catch { } } };
  let lang = LS.get('bdp-lang') || (/^fr/i.test(navigator.language || '') ? 'fr' : 'en');
  const t = (s, v) => { let o = (lang === 'fr' && FR[s]) || s; for (const k in v || {}) o = o.split(`{${k}}`).join(v[k]); return o; };
  const loc = () => lang === 'fr' ? 'fr-FR' : 'en-GB';

  // ---------- helpers ----------
  const app = document.getElementById('app'), $ = s => app.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = b => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pad = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const day = (s, o) => parse(s).toLocaleDateString(loc(), o || { weekday: 'short', day: 'numeric', month: 'short' });
  const num = (n, d = 3) => Number(n || 0).toLocaleString('fr-FR', { maximumFractionDigits: d });
  const money = n => { const c = data.cur, k = ['XAF', 'XOF', 'JPY'].includes(c) ? 0 : 2; return `${Number(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: k, maximumFractionDigits: k })} ${esc(c)}`; };
  const ago = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m < 1 ? t('just now') : m < 60 ? t('{n} min ago', { n: m }) : m < 2880 ? t('{n} h ago', { n: Math.floor(m / 60) }) : t('{n} days ago', { n: Math.floor(m / 1440) }); };

  // ---------- keys ----------
  // The PIN opens a small locked box on this phone: the figures' key and the sign-in of this phone.
  async function pinKey(pin, salt, iter) {
    const k = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function saveBox() {
    const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, me.lock, enc.encode(JSON.stringify(me.box)));
    LS.set('bdp-box', JSON.stringify({ salt: b64(me.salt), iter: me.iter, iv: b64(iv), ct: b64(ct) }));
  }
  async function openFigures(text) {
    const b = un64(text), k = await crypto.subtle.importKey('raw', un64(me.box.key), 'AES-GCM', false, ['decrypt']);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: enc.encode(me.box.id) }, k, b.subarray(12))));
  }
  const wipe = () => { ['bdp-box', 'bdp-last', 'bdp-tries'].forEach(LS.del); me = null; data = null; };

  // ---------- internet ----------
  async function req(url, body, tok, form) {
    let r;
    try {
      r = await fetch(url, { method: body ? 'POST' : 'GET', cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout ? AbortSignal.timeout(25000) : undefined, headers: { ...(body ? { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' } : {}), ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, body });
    } catch { throw Object.assign(new Error('offline'), { offline: true }); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error((j.error && j.error.message) || `HTTP ${r.status}`), { status: r.status });
    return j;
  }
  async function signUp() {
    const j = await req(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API}`, JSON.stringify({ returnSecureToken: true }));
    tok = { id: j.idToken, exp: Date.now() + (Number(j.expiresIn) - 120) * 1000 };
    return { uid: j.localId, rt: j.refreshToken };
  }
  async function token() {
    if (tok && Date.now() < tok.exp) return tok.id;
    const j = await req(`https://securetoken.googleapis.com/v1/token?key=${API}`, new URLSearchParams({ grant_type: 'refresh_token', refresh_token: me.box.rt }).toString(), null, true);
    tok = { id: j.id_token, exp: Date.now() + (Number(j.expires_in) - 120) * 1000 };
    if (j.refresh_token && j.refresh_token !== me.box.rt) { me.box.rt = j.refresh_token; await saveBox(); }
    return tok.id;
  }

  // ---------- state ----------
  let me = null, tok = null, data = null, sentAt = 0, problem = '', loading = false, period = 'day', branch = '*', picked = '', hiddenAt = 0, page = 'money', opened = '', allRem = false;
  const phoneKind = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? 'Android' : 'Browser'; };
  const isApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const readLink = s => { const m = String(s || '').trim().match(/#p=([0-9a-f]{32})\.([A-Za-z0-9_-]{43})$/); return m ? { id: m[1], key: m[2], url: `${location.origin}${location.pathname}${m[0]}` } : null; };

  // ---------- install ----------
  // Android's browser hands over its own install window; without it (already refused, other browser) the steps are shown.
  let ask = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  window.addEventListener('appinstalled', () => { ask = null; hideInstall(); if (me && data) show(); });
  const hideInstall = () => { try { LS.set('bdp-noinst', '1'); } catch { } };
  async function install(back) {
    if (!ask) { installHelp(back); return; }
    const e = ask; ask = null;   // it can be used only once
    try { await e.prompt(); const c = await e.userChoice; if (c && c.outcome === 'accepted') { hideInstall(); if (me && data) show(); } } catch { installHelp(back); }
  }
  function installHelp(back) {
    again = () => installHelp(back); const ios = /iPhone|iPad/.test(phoneKind());
    screen(`<h1>${t('Install on this phone')}</h1>${ios ? `<p>${t('On an iPhone, the installed page must be linked once more.')} ${t('On the computer, make a new link and open it on this iPhone. It shows you the steps.')}</p>` : `<ol><li>${t('Touch the three dots ⋮ of the browser, at the top or at the bottom.')}</li><li>${t('Touch "Install app" or "Add to Home screen".')}</li><li>${t('Open the Business Desk icon and type your PIN.')}</li></ol><p>${t('If the icon is already on this phone, there is nothing to do.')}</p>`}<button class="btn" type="button" id="bk">${t('Back')}</button>`);
    $('#bk').onclick = back;
  }

  // ---------- screens before the figures ----------
  function screen(html) {
    app.innerHTML = `<div class="start"><img src="icon-192.png" alt="">${html}<p class="foot"><button class="lang" type="button">${lang === 'fr' ? 'English' : 'Français'}</button></p></div>`;
    $('.lang').onclick = () => { swapLang(); again(); };
  }
  function swapLang() { lang = lang === 'fr' ? 'en' : 'fr'; try { LS.set('bdp-lang', lang); } catch { } document.documentElement.lang = lang; }
  let again = () => { };
  function noLink(msg) {
    again = () => noLink(msg);
    screen(`<h1>${t('Your business on your phone')}</h1>${msg ? `<p class="note">${esc(t(msg))}</p>` : ''}<p>${t('On the computer, open Business Desk, then Administration → Results on the phone → Link a phone. Scan the square code with the camera of this phone.')}</p>
    <form><label>${t('Or paste the link here')}<input name="u" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><div class="err" role="alert"></div><button class="btn">${t('Continue')}</button></form>`);
    $('form').onsubmit = e => { e.preventDefault(); const l = readLink(e.target.u.value); if (!l) { $('.err').textContent = t('This link is not complete. Copy it again.'); return; } choosePin(l); };
  }
  function iosFirst(l) {
    again = () => iosFirst(l);
    screen(`<h1>${t('On an iPhone, do this first')}</h1><p>${t('Without this, the iPhone can forget the page after 7 days.')}</p><ol><li>${t('Touch "Copy the link" below.')}</li><li>${t('Touch Share, then "Add to Home Screen".')}</li><li>${t('Open the Business Desk icon and paste the link.')}</li></ol>
    <button class="btn" type="button" id="cp">${t('Copy the link')}</button><button class="btn ghost" type="button" id="go">${t('Use it in the browser instead')}</button>`);
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(l.url); $('#cp').textContent = `✓ ${t('Link copied')}`; } catch { prompt(t('Copy the link'), l.url); } };
    $('#go').onclick = () => choosePin(l);
  }
  const pinField = (name, label) => `<label>${label}<input class="pin" name="${name}" type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" required></label>`;
  function choosePin(l) {
    again = () => choosePin(l);
    screen(`<h1>${t('Choose a PIN')}</h1><p>${t('You will type these 6 digits each time you open the page. Do not use your Mobile Money PIN.')}</p>
    <form>${pinField('a', t('PIN (6 digits)'))}<p></p>${pinField('b', t('Type the PIN again'))}<div class="err" role="alert"></div><button class="btn">${t('Link this phone')}</button></form>`);
    $('form').onsubmit = async e => {
      e.preventDefault(); const a = e.target.a.value, b = e.target.b.value, err = m => { $('.err').textContent = m; };
      if (!/^\d{6}$/.test(a)) return err(t('The PIN has 6 digits.'));
      if (/^(\d)\1+$/.test(a) || '0123456789876543210'.includes(a)) return err(t('This PIN is too easy to guess.'));
      if (a !== b) return err(t('The two PINs are not the same.'));
      const btn = $('.btn'); btn.disabled = true; btn.textContent = t('Linking…'); err('');
      try { await link(l, a); } catch (x) {
        btn.disabled = false; btn.textContent = t('Link this phone');
        if (x.used) { noLink('This link has expired or was already used. On the computer, make a new one.'); return; }
        err(x.offline ? t('No internet. Check the connection and try again.') : t('Something went wrong: {e}', { e: x.message }));
      }
    };
  }
  // The first phone that uses the link becomes its owner; the server then refuses every other one.
  async function link(l, pin) {
    if (!l.who) l.who = await signUp();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    me = { salt, iter: ITER, lock: await pinKey(pin, salt, ITER), box: { id: l.id, key: l.key, rt: l.who.rt, uid: l.who.uid } };
    await saveBox();   // before the claim: a phone that cannot keep the box must not use up the link
    try {
      const name = `${DOCS}/bdphone/${l.id}/link/claim`;
      try {
        await req(`${DB}:commit`, JSON.stringify({ writes: [{ update: { name, fields: { uid: { stringValue: l.who.uid }, ua: { stringValue: phoneKind() } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] }), await token());
      } catch (e) { if (e.offline) throw e; }   // perhaps already ours: the read below decides
      await load(true);
    } catch (e) { const used = e.status === 403 || e.status === 404; wipe(); throw used ? Object.assign(new Error('used'), { used }) : e; }
    LS.del('bdp-tries'); show();
  }
  function askPin(msg) {
    again = () => askPin(msg);
    screen(`<h1>${t('Enter your PIN')}</h1><form>${pinField('a', t('PIN (6 digits)'))}<div class="err" role="alert">${msg || ''}</div><button class="btn">${t('Open')}</button></form><p class="foot"><button class="lang" type="button" id="fg">${t('Forgot the PIN?')}</button></p>`);
    const f = $('form'); let busy = false;
    f.onsubmit = async e => {
      e.preventDefault(); if (busy) return; const pin = f.a.value; if (!/^\d{6}$/.test(pin)) { $('.err').textContent = t('The PIN has 6 digits.'); return; }
      busy = true; $('.btn').disabled = true;
      const used = Number(LS.get('bdp-tries') || 0) + 1; LS.set('bdp-tries', String(used));   // counted before the check
      try {
        const x = JSON.parse(LS.get('bdp-box')), salt = un64(x.salt), lock = await pinKey(pin, salt, x.iter);
        const box = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(x.iv) }, lock, un64(x.ct))));
        me = { salt, iter: x.iter, lock, box }; LS.del('bdp-tries');
      } catch {
        if (used >= TRIES) { wipe(); noLink('Too many wrong PINs. This phone was cleared. Link it again on the computer.'); return; }
        askPin(t('Wrong PIN. {n} tries left.', { n: TRIES - used })); $('[name=a]').focus(); return;
      }
      await cached(); show(); refresh();
    };
    f.a.oninput = () => { if (f.a.value.length === 6) f.requestSubmit ? f.requestSubmit() : $('.btn').click(); };
    $('#fg').onclick = () => forget(() => askPin());
  }
  function forget(back) {
    again = () => forget(back);
    screen(`<h1>${t('Remove from this phone')}</h1><p>${t('Remove the business from this phone? To see it again, make a new link on the computer.')}</p><button class="btn" type="button" id="y">${t('Remove from this phone')}</button><button class="btn ghost" type="button" id="n">${t('Keep it')}</button>`);
    $('#y').onclick = () => { wipe(); tok = null; noLink(); }; $('#n').onclick = back;
  }

  // ---------- figures ----------
  // Kept on the phone exactly as received (still sealed), to be shown without internet.
  async function cached() { try { const x = JSON.parse(LS.get('bdp-last')); data = await openFigures(x.d); sentAt = x.at; } catch { data = null; sentAt = 0; } }
  async function load(first) {
    const f = (await req(`${DB}/bdphone/${me.box.id}`, null, await token())).fields || {};
    if (f.gone && f.gone.booleanValue) { if (first) throw Object.assign(new Error('gone'), { status: 403 }); wipe(); tok = null; noLink('This phone was removed on the computer. The figures were erased.'); return false; }
    const text = f.data.stringValue; data = await openFigures(text); sentAt = new Date(f.at.timestampValue).getTime();
    try { LS.set('bdp-last', JSON.stringify({ d: text, at: sentAt })); } catch { }
    return true;
  }
  async function refresh() {
    if (loading || !me) return; loading = true; const who = me; const b = $('#rf'); if (b) b.disabled = true;
    let stay = true;
    try { stay = await load(); problem = ''; } catch (e) { problem = e.offline ? 'offline' : 'refused'; }
    loading = false; if (stay && me === who) show();
  }
  const PER = { day: 'Today', prev: 'Yesterday', week: '7 days', month: 'This month', last: 'Last month' };
  function range(k) {
    const d = data.today, m0 = d.slice(0, 8) + '01';
    return k === 'day' ? [d, d] : k === 'prev' ? [add(d, -1), add(d, -1)] : k === 'week' ? [add(d, -6), d] : k === 'month' ? [m0, d] : [data.from, add(m0, -1)];
  }
  const sumDays = (list, a, b) => { const o = [0, 0, 0, 0, 0, 0]; for (const x of list) for (const d in x.days) if (d >= a && d <= b) x.days[d].forEach((v, i) => { o[i] += v; }); return o; };
  function chart(list) {
    const days = Array.from({ length: 14 }, (_, i) => add(data.today, i - 13)).filter(d => d >= data.from), v = days.map(d => sumDays(list, d, d)[0]);
    const W = 340, H = 120, top = 8, base = H - 18, max = Math.max(1, ...v), w = W / days.length, bw = Math.min(16, w - 4);
    const bars = days.map((d, i) => {
      const h = v[i] > 0 ? Math.max(3, v[i] / max * (base - top)) : 0, x = i * w + (w - bw) / 2, y = base - h, r = Math.min(4, h);
      return `${h ? `<path class="b${picked === d ? ' on' : ''}" d="M${x} ${base}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${base}z"/>` : ''}${i % 3 === (days.length - 1) % 3 ? `<text x="${i === days.length - 1 ? W : i * w + w / 2}" y="${H - 4}" text-anchor="${i === days.length - 1 ? 'end' : 'middle'}">${esc(day(d, { day: 'numeric', month: 'short' }))}</text>` : ''}<rect class="hit" data-d="${d}" x="${i * w}" y="0" width="${w}" height="${H}"/>`;
    }).join('');
    const pd = days.includes(picked) ? picked : '';
    return `<div class="card"><h2>${t('Sales of the last 14 days')}</h2><p class="pick" aria-live="polite">${pd ? `${esc(day(pd))}: <b>${money(v[days.indexOf(pd)])}</b>` : `<span class="mute">${t('Touch a bar to see the day.')}</span>`}</p>
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('Sales of the last 14 days')}"><line x1="0" x2="${W}" y1="${base}" y2="${base}"/>${bars}</svg>
    <details><summary>${t('Show as a list')}</summary><table>${days.map((d, i) => `<tr><td>${esc(day(d))}</td><td class="num">${money(v[i])}</td></tr>`).reverse().join('')}</table></details></div>`;
  }
  // ---------- projects ----------
  // Same rules as the dashboard of the computer, with the date of this phone: right even when the computer is off.
  const daysTo = d => Math.round((parse(d) - parse(ymd(new Date()))) / 864e5);
  const due = d => { const n = daysTo(d); return n < 0 ? t(n === -1 ? '1 day late' : '{n} days late', { n: -n }) : n === 0 ? t('today') : n === 1 ? t('tomorrow') : t('in {n} days', { n }); };
  const future = p => p.st === 'planned' || (p.st === 'active' && p.s > ymd(new Date()));
  function reminders() {
    const out = [], put = (p, d, text, within) => { if (d && daysTo(d) <= within) out.push({ p, d, text }); };
    for (const p of data.proj || []) {
      for (const [d, x] of p.r) put(p, d, `<b>${esc(x)}</b>`, 7);
      if (future(p)) put(p, p.s, t('Planned start'), 14);
      put(p, p.e, t('End date of the project'), 7);
      for (const [x, , d] of p.t) put(p, d, `${t('Task')}: ${esc(x)}`, 7);
      for (const [n, d, m] of p.i) put(p, d, t('Invoice {n} not paid: {m}', { n: esc(n), m: money(m) }), 0);
      if (p.b && p.sp > p.b) out.push({ p, d: '', text: t('Over the budget by {m}', { m: money(p.sp - p.b) }) });
    }
    const now = ymd(new Date()); return out.sort((a, b) => (a.d || now).localeCompare(b.d || now));
  }
  function projectsPage(rem) {
    const list = data.proj, dm = d => esc(day(d, { day: 'numeric', month: 'short', year: 'numeric' }));
    const row = p => {
      const pct = p.b ? Math.round(p.sp / p.b * 100) : 0, on = opened === p.id;
      const line = [p.c && esc(p.c), future(p) ? p.s && t('starts {d}', { d: dm(p.s) }) : p.e && t('ends {d}', { d: dm(p.e) }), p.tn && t('Tasks done: {a}/{b}', { a: p.td, b: p.tn })].filter(Boolean).join(' · ');
      const kv = [['Start', p.s && dm(p.s)], ['End', p.e && dm(p.e)], ['Led by', esc(p.l)], ['Budget', p.b && money(p.b)], ['Spent', p.sp && money(p.sp)], ['Agreed price', p.k && money(p.k)], ['Invoiced', p.inv && money(p.inv)], ['Still owed by the client', p.own > 0 && money(p.own)], ['Profit so far', (p.inv || p.sp) && `<span class="${p.pf < 0 ? 'bad' : 'ok'}">${money(p.pf)}</span>`]].filter(x => x[1]);
      return `<button type="button" class="pj" data-pj="${esc(p.id)}" aria-expanded="${on}"><b>${esc(p.n)}</b><small>${line}</small>${p.b && p.sp ? `<span class="meter"><i class="${pct > 100 ? 'over' : ''}" data-w="${Math.min(100, pct)}"></i></span><small class="${pct > 100 ? 'bad' : ''}">${t('{n} % of the budget spent', { n: num(pct) })}</small>` : ''}</button>
      ${on ? `<div class="det">${p.d ? `<p class="mute">${esc(p.d)}</p>` : ''}<table>${kv.map(([k, v]) => `<tr><td>${t(k)}</td><td class="num">${v}</td></tr>`).join('')}</table>
        ${p.r.length ? `<h2>${t('Reminders')}</h2><table>${p.r.map(([d, x]) => `<tr><td>${esc(x)}</td><td class="num">${dm(d)}<small class="${daysTo(d) < 0 ? 'bad' : ''}">${due(d)}</small></td></tr>`).join('')}</table>` : ''}
        ${p.t.length ? `<h2>${t('Tasks')}</h2><table>${p.t.map(([x, w, d, s]) => `<tr><td>${esc(x)}${w || s ? `<small>${[esc(w), s && t('started')].filter(Boolean).join(' · ')}</small>` : ''}</td><td class="num">${d ? `${dm(d)}<small class="${daysTo(d) < 0 ? 'bad' : ''}">${due(d)}</small>` : ''}</td></tr>`).join('')}</table>${p.tn - p.td > p.t.length ? `<p class="mute">${t('and {n} more on the computer', { n: p.tn - p.td - p.t.length })}</p>` : ''}` : ''}</div>` : ''}`;
    };
    const group = (title, l) => l.length ? `<div class="card"><h2>${t(title)} (${l.length})</h2>${l.map(row).join('')}</div>` : '';
    const shown = allRem ? rem : rem.slice(0, 8);
    return `<div class="card" id="rem"><h2>${t('Reminders')}${rem.length ? ` (${rem.length})` : ''}</h2>${rem.length ? `<table>${shown.map(x => `<tr><td>${x.text}<small>${esc(x.p.n)}</small></td><td class="num">${x.d ? `<b class="${daysTo(x.d) < 0 ? 'bad' : ''}">${due(x.d)}</b><small>${dm(x.d)}</small>` : ''}</td></tr>`).join('')}</table>${rem.length > shown.length ? `<button class="btn ghost" type="button" id="ar">${t('Show all ({n})', { n: rem.length })}</button>` : ''}` : `<p class="mute">${t('Nothing to remember in the next days.')}</p>`}</div>
    ${list.length ? '' : `<div class="card"><p class="mute">${t('No projects are open.')} ${t('Record them on the computer: Projects → New project.')}</p></div>`}
    ${group('In progress', list.filter(p => p.st !== 'hold' && !future(p)))}${group('Future projects', list.filter(future).sort((a, b) => (a.s || '9').localeCompare(b.s || '9')))}${group('On hold', list.filter(p => p.st === 'hold'))}
    ${data.projN > list.length ? `<p class="when">${t('and {n} more on the computer', { n: data.projN - list.length })}</p>` : ''}
    <p class="when">${data.br.length > 1 ? t('Projects count every branch.') + ' ' : ''}${t('Reminders appear here when you open the page.')}</p>`;
  }
  // ---------- repairs (1.3) ----------
  // Same alert rules as the computer (renderer/app.js repAlerts), with the date of this phone.
  const RST = { received: 'Dropped off', checking: 'Checking', approval: 'Waiting for approval', parts: 'Waiting for parts', repairing: 'Repairing', ready: 'Ready for pickup' };
  function repAlerts() {
    const out = [], ago = d => d ? -daysTo(d) : 0;
    for (const r of data.rep || []) {
      if (r.st !== 'ready' && r.p && daysTo(r.p) <= 1) out.push({ r, d: r.p, text: daysTo(r.p) < 0 ? t('Past the promised date') : t('Promised for {d}', { d: due(r.p) }), bad: daysTo(r.p) < 0 });
      if (r.st === 'approval' && ago(r.ak) >= 2) out.push({ r, d: r.ak, text: t('Estimate not answered for {n} days', { n: ago(r.ak) }) });
      if (r.st === 'parts' && r.ps && ago(r.ps) >= 7) out.push({ r, d: r.ps, text: t('Waiting for parts for {n} days', { n: ago(r.ps) }) });
      if (r.st === 'ready' && ago(r.rd) >= 3) out.push({ r, d: r.rd, text: t('Ready for {n} days, not collected', { n: ago(r.rd) }), bad: ago(r.rd) >= 90 });
    }
    return out.sort((a, b) => (b.bad === true) - (a.bad === true) || String(a.d).localeCompare(String(b.d)));
  }
  function repairsPage(al) {
    const list = data.rep, dm = d => esc(day(d, { day: 'numeric', month: 'short', year: 'numeric' }));
    const row = r => {
      const on = opened === 'r' + r.no, bal = r.t - r.pd, late = r.st !== 'ready' && r.p && daysTo(r.p) < 0;
      const line = [esc(r.c), r.p && r.st !== 'ready' ? `<span class="${late ? 'bad' : ''}">${t('Promised for {d}', { d: dm(r.p) })}</span>` : '', bal > 0 && money(bal)].filter(Boolean).join(' · ');
      const kv = [['Fault', esc(r.f)], ['Dropped off', r.r && dm(r.r)], ['Promised', r.p && `${dm(r.p)}${r.st !== 'ready' ? `<small class="${late ? 'bad' : ''}">${due(r.p)}</small>` : ''}`], ['Technician', esc(r.tc)], ['Price', r.t && money(r.t)], ['Paid', r.pd && money(r.pd)], ['Balance due at pickup', bal > 0 && `<b>${money(bal)}</b>`], ['Branch', esc(r.b)]].filter(x => x[1]);
      return `<button type="button" class="pj" data-pj="${esc('r' + r.no)}" aria-expanded="${on}"><b>${esc(r.no)} · ${esc(r.it)}</b><small>${line}</small>${r.ap === 'no' ? `<small class="bad">${t('Estimate refused')}</small>` : ''}</button>
      ${on ? `<div class="det"><table>${kv.map(([k, v]) => `<tr><td>${t(k)}</td><td class="num">${v}</td></tr>`).join('')}</table></div>` : ''}`;
    };
    const group = st => { const l = list.filter(r => r.st === st || (st === 'checking' && r.st === 'received')); return l.length ? `<div class="card"><h2>${t(RST[st])} (${l.length})</h2>${l.map(row).join('')}</div>` : ''; };
    const shown = allRem ? al : al.slice(0, 8), dueAll = list.reduce((a, r) => a + Math.max(0, r.t - r.pd), 0);
    return `<div class="card" id="rem"><h2>${t('Alerts')}${al.length ? ` (${al.length})` : ''}</h2>${al.length ? `<table>${shown.map(x => `<tr><td><span class="${x.bad ? 'bad' : ''}">${x.text}</span><small>${esc(x.r.no)} · ${esc(x.r.c)} · ${esc(x.r.it)}</small></td><td class="num">${x.d ? `<small>${dm(x.d)}</small>` : ''}</td></tr>`).join('')}</table>${al.length > shown.length ? `<button class="btn ghost" type="button" id="ar">${t('Show all ({n})', { n: al.length })}</button>` : ''}` : `<p class="mute">${t('No alert.')}</p>`}</div>
    ${list.length ? `<div class="card big"><span>${t('Not collected')}</span><b>${num(data.repN)}</b><small>${t('Balance due at pickup')}: ${money(dueAll)}</small></div>` : `<div class="card"><p class="mute">${t('No repair is waiting.')} ${t('Record them on the computer: Repairs → New repair.')}</p></div>`}
    ${['ready', 'approval', 'parts', 'repairing', 'checking'].map(group).join('')}
    ${data.repN > list.length ? `<p class="when">${t('and {n} more on the computer', { n: data.repN - list.length })}</p>` : ''}
    <p class="when">${data.br.length > 1 ? t('Every branch is counted.') + ' ' : ''}${t('Alerts appear here when you open the page.')}</p>`;
  }
  function show() {
    again = show;
    const head = `<header><div class="row"><h1>${esc(data ? data.name : 'Business Desk')}</h1><button id="lg" type="button" aria-label="${lang === 'fr' ? 'English' : 'Français'}">${lang === 'fr' ? 'EN' : 'FR'}</button><button id="rf" type="button" aria-label="${t('Refresh')}" ${loading ? 'disabled' : ''}>⟳</button></div></header>`;
    const foot = `<p class="foot"><button class="btn ghost" type="button" id="lk">${t('Lock')}</button>${isApp() ? '' : `<button class="btn ghost" type="button" id="in2">${t('Install on this phone')}</button>`}<button class="lang" type="button" id="fg">${t('Remove from this phone')}</button></p>`;
    const warn = m => `<p class="note" role="status">${t(m)}</p>`;
    let body;
    if (!data) body = problem ? warn(problem === 'offline' ? 'No internet. Check the connection and try again.' : 'This phone can no longer read the figures. If it lasts, link it again on the computer.') : `<p class="mute">${t('Waiting for the first figures…')}</p>`;
    else {
      const many = data.br.length > 1; if (branch !== '*' && !data.br.some(b => b.id === branch)) branch = '*';
      const list = branch === '*' ? data.br : data.br.filter(b => b.id === branch), [a, z] = range(period), s = sumDays(list, a, z), one = a === z, age = Date.now() - sentAt;
      // "Today" and "Yesterday" are said only when they are true on this phone too: the last figures may be older.
      const now = ymd(new Date()), names = { ...PER }; const fresh = data.today === now;
      const name = k => !fresh && (k === 'day' || k === 'prev') ? esc(day(range(k)[0])) : !fresh && data.today.slice(0, 7) !== now.slice(0, 7) && (k === 'month' || k === 'last') ? esc(day(range(k)[0], { month: 'long' })) : t(names[k]);
      const pay = {}; for (const b of list) for (const d in b.pay) if (d >= a && d <= z) for (const m in b.pay[d]) pay[m] = (pay[m] || 0) + b.pay[d][m];
      const pays = Object.entries(pay).filter(x => x[1]).sort((x, y) => y[1] - x[1]);
      const who = {}; for (const b of list) for (const [n, v] of b.debtors) { const k = n.toLowerCase(); (who[k] = who[k] || [n, 0])[1] += v; }
      const debtors = Object.values(who).sort((x, y) => y[1] - x[1]).slice(0, 10), debt = list.reduce((x, b) => x + b.debt, 0), sup = list.reduce((x, b) => x + b.sup, 0);
      const low = list.flatMap(b => b.low.map(l => [...l, b.name])), lowN = list.reduce((x, b) => x + b.lowN, 0);
      if ((page === 'proj' && !data.proj) || (page === 'rep' && !data.rep)) page = 'money'; const rem = data.proj ? reminders() : [], ral = data.rep ? repAlerts() : [];   // a computer before 1.2 (no projects) or 1.3 (no repairs), or a plan without projects
      const time = new Date(sentAt).toLocaleString(loc(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      const seen = b => b.closed ? t('Closed') : b.own ? '' : b.last ? t('data of {t}', { t: new Date(b.last).toLocaleString(loc(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }) : t('nothing received yet');
      body = `<p class="when">${t('Last figures from the computer: {t} ({a})', { t: `<b>${esc(time)}</b>`, a: ago(age) })}</p>
      ${problem === 'offline' ? warn('No internet on this phone. These are the last figures it received.') : problem ? warn('This phone can no longer read the figures. If it lasts, link it again on the computer.') : data.paid === false ? warn('The Business Desk plan has ended. New figures come again when it is renewed.') : age > 65 * 60000 ? warn('The computer has not sent anything for more than an hour. It may be off or without internet.') : ''}
      ${isApp() || LS.get('bdp-noinst') ? '' : `<div class="card" id="inst"><h2>${t('Install on this phone')}</h2><p class="mute">${t('Business Desk opens like an app, from its own icon. It uses almost no space.')}</p><div class="two"><button class="btn ghost" type="button" id="in0">${t('Not now')}</button><button class="btn" type="button" id="in1">${t('Install')}</button></div></div>`}
      ${data.proj || data.rep ? `<div class="seg"><button type="button" data-pg="money" aria-pressed="${page === 'money'}">${t('Results')}</button>${data.proj ? `<button type="button" data-pg="proj" aria-pressed="${page === 'proj'}">${t('Projects')}${rem.length ? ` <em>${rem.length}</em>` : ''}</button>` : ''}${data.rep ? `<button type="button" data-pg="rep" aria-pressed="${page === 'rep'}">${t('Repairs')}${ral.length ? ` <em>${ral.length}</em>` : ''}</button>` : ''}</div>` : ''}
      ${page === 'proj' ? projectsPage(rem) : page === 'rep' ? repairsPage(ral) : `${many ? `<label class="sel">${t('Branch')}<select id="br"><option value="*">${t('All branches')}</option>${data.br.map(b => `<option value="${esc(b.id)}" ${branch === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>` : ''}
      <div class="tabs">${Object.keys(PER).map(k => `<button type="button" data-p="${k}" aria-pressed="${period === k}">${name(k)}</button>`).join('')}</div>
      <div class="card big"><span>${t('Sales')} · ${esc(one ? day(a) : `${day(a, { day: 'numeric', month: 'short' })} – ${day(z, { day: 'numeric', month: 'short' })}`)}</span><b>${money(s[0])}</b><small>${s[1] === 1 ? t('1 receipt') : t('{n} receipts', { n: num(s[1]) })} · ${t('{n} items sold', { n: num(s[2]) })}</small>
        <div class="grid"><div><span>${t('Profit')}</span><b class="${s[5] < 0 ? 'bad' : 'ok'}">${money(s[5])}</b></div><div><span>${t('Expenses')}</span><b>${money(s[4])}</b></div><div><span>${t(one ? 'Cash in the till' : 'Cash in minus cash out')}</span><b class="${s[3] < 0 ? 'bad' : ''}">${money(s[3])}</b></div>${one ? '' : `<div><span>${t('Sales per day')}</span><b>${money(s[0] / (Math.round((parse(z) - parse(a)) / 864e5) + 1))}</b></div>`}</div></div>
      ${many && branch === '*' ? `<div class="card"><h2>${t('Branches')}</h2><table><tr><th>${t('Branch')}</th><th class="num">${t('Sales')} / ${t('Profit')}</th></tr>${data.br.map(b => { const x = sumDays([b], a, z), n = seen(b); return `<tr><td>${esc(b.name)}${n ? `<small>${esc(n)}</small>` : ''}</td><td class="num"><b>${money(x[0])}</b><small class="${x[5] < 0 ? 'bad' : ''}">${money(x[5])}</small></td></tr>`; }).join('')}</table></div>` : ''}
      ${chart(list)}
      <div class="card"><h2>${t('Money received')}</h2>${pays.length ? `<table>${pays.map(([m, v]) => `<tr><td>${esc(t(m))}</td><td class="num">${money(v)}</td></tr>`).join('')}</table>` : `<p class="mute">${t('Nothing received in this period.')}</p>`}</div>
      <div class="card"><h2>${t('Debts')}</h2><table><tr><td><b>${t('Customers owe you')}</b></td><td class="num"><b>${money(debt)}</b></td></tr>${debtors.map(([n, v]) => `<tr><td>${esc(n || t('No name'))}</td><td class="num">${money(v)}</td></tr>`).join('')}<tr><td><b>${t('You owe suppliers')}</b></td><td class="num"><b>${money(sup)}</b></td></tr></table></div>
      <div class="card"><h2>${t('Low stock')}${lowN ? ` (${lowN})` : ''}</h2>${low.length ? `<table>${low.sort((x, y) => x[1] - y[1]).map(([n, q, m, u, b]) => `<tr><td>${esc(n)}${many && branch === '*' ? `<small>${esc(b)}</small>` : ''}</td><td class="num"><b class="${q <= 0 ? 'bad' : ''}">${num(q)}</b> ${esc(t(u))}<small>${t('minimum {n}', { n: num(m) })}</small></td></tr>`).join('')}</table>${lowN > low.length ? `<p class="mute">${t('and {n} more on the computer', { n: lowN - low.length })}</p>` : ''}` : `<p class="mute">${t('No product is low.')}</p>`}</div>
      <p class="when">${t('Debts and stock are those of the last figures, whatever the period.')}</p>`}`;
    }
    const y = window.scrollY, open = !!$('details[open]'), tx = $('.tabs') ? $('.tabs').scrollLeft : 0; app.innerHTML = head + `<main>${body}${foot}</main>`; if (open && $('details')) $('details').open = true; if ($('.tabs')) $('.tabs').scrollLeft = tx; window.scrollTo(0, y);
    $('#lg').onclick = () => { swapLang(); show(); }; $('#rf').onclick = refresh; $('#lk').onclick = lockNow; $('#fg').onclick = () => forget(show);
    app.querySelectorAll('[data-w]').forEach(b => { b.style.width = `${b.dataset.w}%`; });   // set here: the page allows no style in the HTML
    app.querySelectorAll('[data-pg]').forEach(b => { b.onclick = () => { page = b.dataset.pg; show(); window.scrollTo(0, 0); }; });
    app.querySelectorAll('[data-pj]').forEach(b => { b.onclick = () => { opened = opened === b.dataset.pj ? '' : b.dataset.pj; show(); }; });
    if ($('#in0')) $('#in0').onclick = () => { hideInstall(); show(); };
    for (const i of ['#in1', '#in2']) if ($(i)) $(i).onclick = () => install(show);
    if ($('#ar')) $('#ar').onclick = () => { allRem = true; show(); };
    app.querySelectorAll('[data-pg]').forEach(b => { const o = b.onclick; b.onclick = () => { allRem = false; o(); }; });
    if ($('#br')) $('#br').onchange = e => { branch = e.target.value; show(); };
    app.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { period = b.dataset.p; show(); }; });
    app.querySelectorAll('[data-d]').forEach(b => { const go = () => { if (picked !== b.dataset.d) { picked = b.dataset.d; show(); } }; b.onclick = go; });
  }
  function lockNow() { me = null; tok = null; data = null; picked = ''; problem = ''; page = 'money'; opened = ''; allRem = false; askPin(); window.scrollTo(0, 0); }

  // Back after more than 3 minutes: the PIN is asked again. Otherwise the figures are refreshed.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!me || !hiddenAt) return;
    if (Date.now() - hiddenAt > LOCK_MS) lockNow(); else if (Date.now() - hiddenAt > 30000) refresh();
  });
  setInterval(() => { if (me && !document.hidden) refresh(); }, REFRESH_MS);
  window.addEventListener('online', () => { if (me && problem === 'offline') refresh(); });

  // ---------- start ----------
  document.documentElement.lang = lang;
  function start() {
    const l = readLink(location.hash);
    if (location.hash) history.replaceState(null, '', location.pathname);   // the key must not stay in the address or the history
    if (!window.crypto || !crypto.subtle) { noLink(); return; }
    if (l) { if (/iPhone|iPad/.test(phoneKind()) && !isApp()) iosFirst(l); else choosePin(l); }
    else if (LS.get('bdp-box')) askPin(); else noLink();
  }
  window.addEventListener('hashchange', () => { if (readLink(location.hash)) { me = null; tok = null; data = null; start(); } });
  start();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
