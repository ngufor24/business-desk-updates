'use strict';
// Hotel Desk on the owner's phone: a read-only page. The computer of the hotel sends its figures, sealed with
// a key that is only in the link (after the "#", which a browser never sends) and then on this phone, locked by the PIN.
(() => {
  const API = 'AIzaSyCPG_Xa4UKuATlWyWAMBfhJUaRJN_pt8wo', PROJECT = 'hotel-desk-ceb5f';
  const DOCS = `projects/${PROJECT}/databases/(default)/documents`, DB = `https://firestore.googleapis.com/v1/${DOCS}`;
  const TRIES = 10, LOCK_MS = 3 * 60000, REFRESH_MS = 5 * 60000, ITER = 310000;
  if (window.top !== window.self) return;   // never inside another site

  // ---------- language ----------
  const FR = {
    'Your hotel on your phone': 'Votre hôtel sur votre téléphone',
    'On the computer, open Hotel Desk, then Administration → Results on the phone → Link a phone. Scan the square code with the camera of this phone.': "Sur l'ordinateur, ouvrez Hotel Desk, puis Administration → Résultats sur le téléphone → Lier un téléphone. Scannez le code carré avec l'appareil photo de ce téléphone.",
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
    'Open the Hotel Desk icon and paste the link.': "Ouvrez l'icône Hotel Desk et collez le lien.", 'Copy the link': 'Copier le lien', 'Link copied': 'Lien copié', 'Use it in the browser instead': 'Utiliser plutôt le navigateur',
    'Enter your PIN': 'Entrez votre code PIN', 'Open': 'Ouvrir', 'Wrong PIN. {n} tries left.': 'PIN incorrect. Il reste {n} essais.', 'Forgot the PIN?': 'PIN oublié ?',
    'Too many wrong PINs. This phone was cleared. Link it again on the computer.': "Trop de codes PIN incorrects. Ce téléphone a été effacé. Liez-le à nouveau sur l'ordinateur.",
    'Remove the hotel from this phone? To see it again, make a new link on the computer.': "Retirer l'hôtel de ce téléphone ? Pour la revoir, faites un nouveau lien sur l'ordinateur.",
    'Remove from this phone': 'Retirer de ce téléphone', 'Keep it': 'Garder', 'Lock': 'Verrouiller', 'Refresh': 'Actualiser',
    'This phone was removed on the computer. The figures were erased.': "Ce téléphone a été retiré sur l'ordinateur. Les chiffres ont été effacés.",
    'Waiting for the first figures…': 'En attente des premiers chiffres…',
    'Last figures from the computer: {t} ({a})': "Derniers chiffres de l'ordinateur : {t} ({a})", 'just now': "à l'instant", '{n} min ago': 'il y a {n} min', '{n} h ago': 'il y a {n} h', '{n} days ago': 'il y a {n} jours',
    'No internet on this phone. These are the last figures it received.': "Pas d'internet sur ce téléphone. Voici les derniers chiffres reçus.",
    'The computer has not sent anything for more than an hour. It may be off or without internet.': "L'ordinateur n'a rien envoyé depuis plus d'une heure. Il est peut-être éteint ou sans internet.",
    'The Hotel Desk package has ended. New figures come again when it is renewed.': 'La formule Hotel Desk est terminée. Les nouveaux chiffres reviendront après le renouvellement.',
    'This phone can no longer read the figures. If it lasts, link it again on the computer.': "Ce téléphone ne peut plus lire les chiffres. Si cela dure, liez-le à nouveau sur l'ordinateur.",
    'Install on this phone': 'Installer sur ce téléphone', 'Hotel Desk opens like an app, from its own icon. It uses almost no space.': "Hotel Desk s'ouvre comme une application, avec sa propre icône. Elle ne prend presque pas de place.", 'Install': 'Installer', 'Not now': 'Plus tard', 'Back': 'Retour',
    'Touch the three dots ⋮ of the browser, at the top or at the bottom.': 'Touchez les trois points ⋮ du navigateur, en haut ou en bas.', 'Touch "Install app" or "Add to Home screen".': "Touchez « Installer l'application » ou « Ajouter à l'écran d'accueil ».", 'Open the Hotel Desk icon and type your PIN.': "Ouvrez l'icône Hotel Desk et tapez votre code PIN.",
    'If the icon is already on this phone, there is nothing to do.': "Si l'icône est déjà sur ce téléphone, il n'y a rien à faire.",
    'On an iPhone, the installed page must be linked once more.': "Sur iPhone, la page installée doit être liée encore une fois.", 'On the computer, make a new link and open it on this iPhone. It shows you the steps.': "Sur l'ordinateur, faites un nouveau lien et ouvrez-le sur cet iPhone. Il vous montre les étapes.",
    'Results': 'Résultats', 'Rooms': 'Chambres', 'Show as a list': 'Voir en liste', 'Touch a bar to see the day.': 'Touchez une barre pour voir le jour.',
    'Today': "Aujourd'hui", 'Yesterday': 'Hier', '7 days': '7 jours', 'This month': 'Ce mois', 'Last month': 'Mois dernier', 'This year': 'Cette année',
    'Hotel': 'Hôtel', 'All hotels': 'Tous les hôtels', 'Hotels': 'Hôtels', 'Closed': 'Fermé', 'data of {t}': 'données de {t}', 'nothing received yet': 'rien reçu encore',
    'Money received': 'Argent reçu', 'Net': 'Net', 'Expenses': 'Dépenses', 'Received per day': 'Reçu par jour', 'Cash of the day': 'Caisse du jour', 'Cash in minus cash out': 'Entrées moins sorties de caisse',
    'Check-ins: {n}': 'Arrivées : {n}', 'Nights sold: {n}': 'Nuits vendues : {n}', '{a} received, {b} spent': '{a} reçus, {b} dépensés',
    'Money received in the last 14 days': 'Argent reçu des 14 derniers jours', 'By department': 'Par service', 'spent {m}': 'dépensé {m}', 'By payment method': 'Par moyen de paiement', 'Nothing received in this period.': 'Rien reçu pendant cette période.', 'Nothing in this period.': 'Rien pendant cette période.',
    'Still to be paid': 'Reste à payer', 'Guests in house': 'Clients présents', 'Guests who left without paying everything': 'Clients partis sans tout payer', 'Restaurant, bar, hall and other services': 'Restaurant, bar, salle et autres services', 'You owe suppliers': 'Vous devez aux fournisseurs', 'Room {n}': 'Chambre {n}', '1 bill': '1 note', '{n} bills': '{n} notes',
    'Cash counts': 'Comptages de caisse', 'Expected {a}, counted {b}': 'Attendu {a}, compté {b}', 'exact': 'exact', 'Yesterday was not closed on the computer.': "La journée d'hier n'a pas été clôturée sur l'ordinateur.",
    'Low stock': 'Stock bas', 'minimum {n}': 'minimum {n}', 'and {n} more on the computer': "et {n} autres sur l'ordinateur", 'Bills and stock are those of the last figures, whatever the period.': 'Les notes et le stock sont ceux des derniers chiffres, quelle que soit la période.',
    'Rooms taken tonight': 'Chambres prises cette nuit', 'Rooms taken on the night of {d}': 'Chambres prises la nuit du {d}', '{a} of {b} rooms': '{a} chambres sur {b}', 'Free': 'Libres', 'Stays in house': 'Séjours en cours', 'Arrivals due': 'Arrivées prévues', 'Departures due': 'Départs prévus', 'To be cleaned': 'À nettoyer', 'In maintenance': 'En maintenance',
    'Rooms booked, next 14 nights': 'Chambres réservées, 14 prochaines nuits', 'Nights sold': 'Nuits vendues', '{n} % of the rooms': '{n} % des chambres', 'No room is recorded.': "Aucune chambre n'est enregistrée.", 'Rooms are those of the last figures.': 'Les chambres sont celles des derniers chiffres.',
    'Restaurant': 'Restaurant', 'Bar': 'Bar', 'Hall': 'Salle', 'Gym': 'Gym', 'Pool': 'Piscine', 'Car rental': 'Location de voitures', 'General': 'Général',
    'Halls': 'Salles', 'Totals': 'Totaux', 'Tickets: {n}': 'Tickets : {n}', 'Bookings: {n}': 'Réservations : {n}', 'Packages sold: {n}': 'Abonnements vendus : {n}', 'Rentals: {n}': 'Locations : {n}',
    'Right now': 'En ce moment', 'Open tickets': 'Tickets ouverts', 'Bookings in the next 14 days': 'Réservations des 14 prochains jours', 'Active members': 'Membres actifs', 'Vehicles out': 'Véhicules sortis', '{a} of {b} vehicles': '{a} véhicules sur {b}', 'Late returns': 'Retours en retard',
    'Still to be paid to {d}': 'Reste à payer à {d}', 'Nothing is owed.': 'Rien à payer.', 'Money received per day, last 14 days': 'Argent reçu par jour, 14 derniers jours',
    'Received from rooms': 'Reçu pour les chambres', 'Figures of each department come with the next Hotel Desk update on the computer.': "Les chiffres de chaque service arrivent avec la prochaine mise à jour de Hotel Desk sur l'ordinateur.",
    'Cash': 'Espèces', 'Bank transfer': 'Virement bancaire', 'Card': 'Carte', 'Cheque': 'Chèque', 'Other': 'Autre'
  };
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => localStorage.setItem(k, v), del: k => { try { localStorage.removeItem(k); } catch { } } };
  let lang = LS.get('hdp-lang') || (/^fr/i.test(navigator.language || '') ? 'fr' : 'en');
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
    LS.set('hdp-box', JSON.stringify({ salt: b64(me.salt), iter: me.iter, iv: b64(iv), ct: b64(ct) }));
  }
  async function openFigures(text) {
    const b = un64(text), k = await crypto.subtle.importKey('raw', un64(me.box.key), 'AES-GCM', false, ['decrypt']);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: enc.encode(me.box.id) }, k, b.subarray(12))));
  }
  const wipe = () => { ['hdp-box', 'hdp-last', 'hdp-tries'].forEach(LS.del); me = null; data = null; };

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
  let me = null, tok = null, data = null, sentAt = 0, problem = '', loading = false, period = 'day', branch = '*', picked = '', hiddenAt = 0, page = 'rooms';
  const phoneKind = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? 'Android' : 'Browser'; };
  const isApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const readLink = s => { const m = String(s || '').trim().match(/#p=([0-9a-f]{32})\.([A-Za-z0-9_-]{43})$/); return m ? { id: m[1], key: m[2], url: `${location.origin}${location.pathname}${m[0]}` } : null; };

  // ---------- install ----------
  // Android's browser hands over its own install window; without it (already refused, other browser) the steps are shown.
  let ask = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  window.addEventListener('appinstalled', () => { ask = null; hideInstall(); if (me && data) show(); });
  const hideInstall = () => { try { LS.set('hdp-noinst', '1'); } catch { } };
  async function install(back) {
    if (!ask) { installHelp(back); return; }
    const e = ask; ask = null;   // it can be used only once
    try { await e.prompt(); const c = await e.userChoice; if (c && c.outcome === 'accepted') { hideInstall(); if (me && data) show(); } } catch { installHelp(back); }
  }
  function installHelp(back) {
    again = () => installHelp(back); const ios = /iPhone|iPad/.test(phoneKind());
    screen(`<h1>${t('Install on this phone')}</h1>${ios ? `<p>${t('On an iPhone, the installed page must be linked once more.')} ${t('On the computer, make a new link and open it on this iPhone. It shows you the steps.')}</p>` : `<ol><li>${t('Touch the three dots ⋮ of the browser, at the top or at the bottom.')}</li><li>${t('Touch "Install app" or "Add to Home screen".')}</li><li>${t('Open the Hotel Desk icon and type your PIN.')}</li></ol><p>${t('If the icon is already on this phone, there is nothing to do.')}</p>`}<button class="btn" type="button" id="bk">${t('Back')}</button>`);
    $('#bk').onclick = back;
  }

  // ---------- screens before the figures ----------
  function screen(html) {
    app.innerHTML = `<div class="start"><img src="icon-192.png" alt="">${html}<p class="foot"><button class="lang" type="button">${lang === 'fr' ? 'English' : 'Français'}</button></p></div>`;
    $('.lang').onclick = () => { swapLang(); again(); };
  }
  function swapLang() { lang = lang === 'fr' ? 'en' : 'fr'; try { LS.set('hdp-lang', lang); } catch { } document.documentElement.lang = lang; }
  let again = () => { };
  function noLink(msg) {
    again = () => noLink(msg);
    screen(`<h1>${t('Your hotel on your phone')}</h1>${msg ? `<p class="note">${esc(t(msg))}</p>` : ''}<p>${t('On the computer, open Hotel Desk, then Administration → Results on the phone → Link a phone. Scan the square code with the camera of this phone.')}</p>
    <form><label>${t('Or paste the link here')}<input name="u" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><div class="err" role="alert"></div><button class="btn">${t('Continue')}</button></form>`);
    $('form').onsubmit = e => { e.preventDefault(); const l = readLink(e.target.u.value); if (!l) { $('.err').textContent = t('This link is not complete. Copy it again.'); return; } choosePin(l); };
  }
  function iosFirst(l) {
    again = () => iosFirst(l);
    screen(`<h1>${t('On an iPhone, do this first')}</h1><p>${t('Without this, the iPhone can forget the page after 7 days.')}</p><ol><li>${t('Touch "Copy the link" below.')}</li><li>${t('Touch Share, then "Add to Home Screen".')}</li><li>${t('Open the Hotel Desk icon and paste the link.')}</li></ol>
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
    LS.del('hdp-tries'); show();
  }
  function askPin(msg) {
    again = () => askPin(msg);
    screen(`<h1>${t('Enter your PIN')}</h1><form>${pinField('a', t('PIN (6 digits)'))}<div class="err" role="alert">${msg || ''}</div><button class="btn">${t('Open')}</button></form><p class="foot"><button class="lang" type="button" id="fg">${t('Forgot the PIN?')}</button></p>`);
    const f = $('form'); let busy = false;
    f.onsubmit = async e => {
      e.preventDefault(); if (busy) return; const pin = f.a.value; if (!/^\d{6}$/.test(pin)) { $('.err').textContent = t('The PIN has 6 digits.'); return; }
      busy = true; $('.btn').disabled = true;
      const used = Number(LS.get('hdp-tries') || 0) + 1; LS.set('hdp-tries', String(used));   // counted before the check
      try {
        const x = JSON.parse(LS.get('hdp-box')), salt = un64(x.salt), lock = await pinKey(pin, salt, x.iter);
        const box = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(x.iv) }, lock, un64(x.ct))));
        me = { salt, iter: x.iter, lock, box }; LS.del('hdp-tries');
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
    screen(`<h1>${t('Remove from this phone')}</h1><p>${t('Remove the hotel from this phone? To see it again, make a new link on the computer.')}</p><button class="btn" type="button" id="y">${t('Remove from this phone')}</button><button class="btn ghost" type="button" id="n">${t('Keep it')}</button>`);
    $('#y').onclick = () => { wipe(); tok = null; noLink(); }; $('#n').onclick = back;
  }

  // ---------- figures ----------
  // Kept on the phone exactly as received (still sealed), to be shown without internet.
  async function cached() { try { const x = JSON.parse(LS.get('hdp-last')); data = await openFigures(x.d); sentAt = x.at; } catch { data = null; sentAt = 0; } }
  async function load(first) {
    const f = (await req(`${DB}/bdphone/${me.box.id}`, null, await token())).fields || {};
    if (f.gone && f.gone.booleanValue) { if (first) throw Object.assign(new Error('gone'), { status: 403 }); wipe(); tok = null; noLink('This phone was removed on the computer. The figures were erased.'); return false; }
    const text = f.data.stringValue; data = await openFigures(text); sentAt = new Date(f.at.timestampValue).getTime();
    try { LS.set('hdp-last', JSON.stringify({ d: text, at: sentAt })); } catch { }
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
  const sumDays = (list, a, b) => { const o = [0, 0, 0, 0, 0]; for (const x of list) for (const d in x.days) if (d >= a && d <= b) x.days[d].forEach((v, i) => { o[i] += v; }); return o; };
  const DEPT = { rooms: 'Rooms', restaurant: 'Restaurant', bar: 'Bar', hall: 'Hall', gym: 'Gym', pool: 'Pool', cars: 'Car rental', general: 'General' };
  const nDays = (a, z) => Math.round((parse(z) - parse(a)) / 864e5) + 1;
  // One bar a day; a touch shows its value. say: the value in words, title: what the bars are.
  function chart(title, days, v, say) {
    const W = 340, H = 120, top = 8, base = H - 18, max = Math.max(1, ...v), w = W / days.length, bw = Math.min(16, w - 4), end = days.length - 1;
    const bars = days.map((d, i) => {
      const h = v[i] > 0 ? Math.max(3, v[i] / max * (base - top)) : 0, x = i * w + (w - bw) / 2, y = base - h, r = Math.min(4, h);
      return `${h ? `<path class="b${picked === d ? ' on' : ''}" d="M${x} ${base}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${base}z"/>` : ''}${i % 3 === end % 3 ? `<text x="${i === end ? W : i * w + w / 2}" y="${H - 4}" text-anchor="${i === end ? 'end' : 'middle'}">${esc(day(d, { day: 'numeric', month: 'short' }))}</text>` : ''}<rect class="hit" data-d="${d}" x="${i * w}" y="0" width="${w}" height="${H}"/>`;
    }).join('');
    const pd = days.includes(picked) ? picked : '';
    return `<div class="card"><h2>${t(title)}</h2><p class="pick" aria-live="polite">${pd ? `${esc(day(pd))}: <b>${say(v[days.indexOf(pd)])}</b>` : `<span class="mute">${t('Touch a bar to see the day.')}</span>`}</p>
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t(title)}"><line x1="0" x2="${W}" y1="${base}" y2="${base}"/>${bars}</svg>
    <details><summary>${t('Show as a list')}</summary><table>${days.map((d, i) => `<tr><td>${esc(day(d))}</td><td class="num">${say(v[i])}</td></tr>`).join('')}</table></details></div>`;
  }
  const signed = (n, plus) => `<span class="${n < 0 ? 'bad' : 'ok'}">${plus && n > 0 ? '+' : ''}${money(n)}</span>`;
  const seen = b => b.closed ? t('Closed') : b.own ? '' : b.last ? t('data of {t}', { t: new Date(b.last).toLocaleString(loc(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }) : t('nothing received yet');
  const sel = many => many ? `<label class="sel">${t('Hotel')}<select id="br"><option value="*">${t('All hotels')}</option>${data.br.map(b => `<option value="${esc(b.id)}" ${branch === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>` : '';
  const each = many => many && branch === '*';   // several hotels shown together: say which one a line belongs to

  // ---------- one department ----------
  // Pages, in this order: Rooms, then each service, then the totals of the hotel.
  const SVCS = ['restaurant', 'bar', 'hall', 'gym', 'pool', 'cars'];
  const TAB = { rooms: 'Rooms', restaurant: 'Restaurant', bar: 'Bar', hall: 'Halls', gym: 'Gym', pool: 'Pool', cars: 'Car rental', money: 'Totals' };
  const v2 = () => (data.v || 1) >= 2;   // the computer sends each department's own figures since Hotel Desk 3.8
  const pages = () => ['rooms', ...SVCS.filter(k => !v2() || data.br.some(b => (b.has || []).includes(k) || Object.values(b.dept).some(x => x[k] && (x[k][0] || x[k][1])))), 'money'];
  const COUNT = { restaurant: 'Tickets: {n}', bar: 'Tickets: {n}', hall: 'Bookings: {n}', gym: 'Packages sold: {n}', pool: 'Packages sold: {n}', cars: 'Rentals: {n}' };
  // "Today" and "Yesterday" are said only when they are true on this phone too: the last figures may be older.
  function periodTabs() {
    const now = ymd(new Date()), fresh = data.today === now;
    const name = k => !fresh && (k === 'day' || k === 'prev') ? esc(day(range(k)[0])) : !fresh && data.today.slice(0, 7) !== now.slice(0, 7) && (k === 'month' || k === 'last') ? esc(day(range(k)[0], { month: 'long' })) : t(PER[k]);
    return `<div class="tabs">${Object.keys(PER).map(k => `<button type="button" data-p="${k}" aria-pressed="${period === k}">${name(k)}</button>`).join('')}</div>`;
  }
  // [received, spent, count] of one department between two days
  const deptSum = (list, k, a, z) => { const o = [0, 0, 0]; for (const b of list) for (const d in b.dept) if (d >= a && d <= z && b.dept[d][k]) b.dept[d][k].forEach((v, i) => { if (i < 3) o[i] += v; }); return o; };
  function deptPage(k, list, many) {
    const [a, z] = range(period), one = a === z, x = deptSum(list, k, a, z), net = x[0] - x[1], rooms = k === 'rooms', s = rooms ? sumDays(list, a, z) : null;
    const days = Array.from({ length: 14 }, (_, i) => add(data.today, i - 13)).filter(d => d >= data.from);
    const span = esc(one ? day(a) : `${day(a, { day: 'numeric', month: 'short' })} – ${day(z, { day: 'numeric', month: 'short' })}`);
    const small = rooms ? `${t('Check-ins: {n}', { n: num(s[3]) })} · ${t('Nights sold: {n}', { n: num(s[4]) })}` : v2() ? t(COUNT[k], { n: num(x[2]) }) : '';
    const tot = f => list.reduce((y, b) => y + f(b), 0), now = f => tot(b => v2() && b.now ? f(b.now) || 0 : 0);
    let live = '';
    if (!rooms && v2()) {
      const row = (l, v, cls) => `<tr><td>${t(l)}</td><td class="num"><b class="${cls || ''}">${v}</b></td></tr>`;
      const cars = [0, 1, 2].map(i => now(n => (n.cars || [])[i]));
      live = `<div class="card"><h2>${t('Right now')}</h2><table>${k === 'restaurant' || k === 'bar' ? row('Open tickets', num(now(n => n[k])))
        : k === 'hall' ? row('Bookings in the next 14 days', num(now(n => n.hall))) : k === 'cars' ? row('Vehicles out', t('{a} of {b} vehicles', { a: num(cars[0]), b: num(cars[1]) })) + row('Late returns', num(cars[2]), cars[2] ? 'bad' : '')
        : row('Active members', num(now(n => n[k])))}</table></div>`;
    }
    const owed = rooms ? null : [tot(b => ((b.svcD || {})[k] || [0])[0]), tot(b => ((b.svcD || {})[k] || [0, 0])[1])];
    const low = rooms ? [] : list.flatMap(b => b.low.filter(l => l[3] === k).map(l => [...l, b.name])).sort((p, q) => p[1] - q[1]);
    return `${sel(many)}${periodTabs()}
      <div class="card big"><span>${rooms ? t('Received from rooms') : `${t(TAB[k])} · ${t('Money received')}`} · ${span}</span><b>${money(x[0])}</b>${small ? `<small>${small}</small>` : ''}
        <div class="grid"><div><span>${t('Net')}</span><b class="${net < 0 ? 'bad' : 'ok'}">${money(net)}</b></div><div><span>${t('Expenses')}</span><b>${money(x[1])}</b></div>${one ? '' : `<div><span>${t('Received per day')}</span><b>${money(x[0] / nDays(a, z))}</b></div>`}</div></div>
      ${each(many) ? `<div class="card"><h2>${t('Hotels')}</h2><table><tr><th>${t('Hotel')}</th><th class="num">${t('Money received')} / ${t('Net')}</th></tr>${data.br.map(b => { const y = deptSum([b], k, a, z), n = seen(b); return `<tr><td>${esc(b.name)}${n ? `<small>${esc(n)}</small>` : ''}</td><td class="num"><b>${money(y[0])}</b><small class="${y[0] - y[1] < 0 ? 'bad' : ''}">${money(y[0] - y[1])}</small></td></tr>`; }).join('')}</table></div>` : ''}
      ${live}
      ${owed && v2() ? `<div class="card"><h2>${t('Still to be paid to {d}', { d: t(TAB[k]) })}</h2>${owed[1] ? `<table><tr><td><b>${owed[1] === 1 ? t('1 bill') : t('{n} bills', { n: num(owed[1]) })}</b></td><td class="num"><b>${money(owed[0])}</b></td></tr></table>` : `<p class="mute">${t('Nothing is owed.')}</p>`}</div>` : ''}
      ${chart('Money received per day, last 14 days', days, days.map(d => deptSum(list, k, d, d)[0]), money)}
      ${low.length ? `<div class="card"><h2>${t('Low stock')} (${low.length})</h2><table>${low.map(([n, q, m, , b]) => `<tr><td>${esc(n)}${each(many) ? `<small>${esc(b)}</small>` : ''}</td><td class="num"><b class="${q <= 0 ? 'bad' : ''}">${num(q)}</b><small>${t('minimum {n}', { n: num(m) })}</small></td></tr>`).join('')}</table></div>` : ''}
      ${!rooms && !v2() ? `<p class="when">${t('Figures of each department come with the next Hotel Desk update on the computer.')}</p>` : ''}`;
  }

  // ---------- rooms ----------
  function roomsPage(list, many) {
    const R = k => list.reduce((x, b) => x + (b.rooms[k] || 0), 0), use = R('use'), occ = R('occ'), pct = n => use ? Math.round(n / use * 100) : 0;
    const days = Array.from({ length: 14 }, (_, i) => add(data.today, i)), next = days.map((_, i) => list.reduce((x, b) => x + (b.next[i] || 0), 0));
    // Nights already slept: until yesterday. Tonight can still change.
    const [m0] = range('month'), [l0, l1] = range('last'), y = add(data.today, -1), sold = (a, z) => { const n = sumDays(list, a, z)[4]; return `<b>${num(n)}</b><small>${t('{n} % of the rooms', { n: use ? Math.round(n / (use * nDays(a, z)) * 100) : 0 })}</small>`; };
    return `${deptPage('rooms', list, many)}
      <div class="card big"><span>${data.today === ymd(new Date()) ? t('Rooms taken tonight') : t('Rooms taken on the night of {d}', { d: esc(day(data.today)) })}</span><b>${use ? `${pct(occ)} %` : '—'}</b><small>${use ? t('{a} of {b} rooms', { a: num(occ), b: num(use) }) : t('No room is recorded.')}</small><span class="meter"><i data-w="${Math.min(100, pct(occ))}"></i></span>
        <div class="grid"><div><span>${t('Free')}</span><b>${num(Math.max(0, use - occ))}</b></div><div><span>${t('Stays in house')}</span><b>${num(R('inn'))}</b></div><div><span>${t('Arrivals due')}</span><b>${num(R('arr'))}</b></div><div><span>${t('Departures due')}</span><b>${num(R('dep'))}</b></div><div><span>${t('To be cleaned')}</span><b>${num(R('dirty'))}</b></div><div><span>${t('In maintenance')}</span><b>${num(R('mnt'))}</b></div></div></div>
      ${each(many) ? `<div class="card"><h2>${t('Hotels')}</h2><table>${data.br.map(b => { const n = seen(b); return `<tr><td>${esc(b.name)}${n ? `<small>${esc(n)}</small>` : ''}</td><td class="num"><b>${b.rooms.use ? Math.round(b.rooms.occ / b.rooms.use * 100) : 0} %</b><small>${t('{a} of {b} rooms', { a: num(b.rooms.occ), b: num(b.rooms.use) })}</small></td></tr>`; }).join('')}</table></div>` : ''}
      ${chart('Rooms booked, next 14 nights', days, next, n => `${t('{a} of {b} rooms', { a: num(n), b: num(use) })} · ${pct(n)} %`)}
      <div class="card"><h2>${t('Nights sold')}</h2><table>${y >= m0 ? `<tr><td>${t('This month')}</td><td class="num">${sold(m0, y)}</td></tr>` : ''}<tr><td>${t('Last month')}</td><td class="num">${sold(l0, l1)}</td></tr></table></div>
      <p class="when">${t('Rooms are those of the last figures.')}</p>`;
  }

  // ---------- money ----------
  function moneyPage(list, many) {
    const [a, z] = range(period), s = sumDays(list, a, z), one = a === z, net = s[0] - s[1], tot = f => list.reduce((x, b) => x + f(b), 0);
    const fresh = data.today === ymd(new Date());
    const pay = {}, dep = {};
    for (const b of list) {
      for (const d in b.pay) if (d >= a && d <= z) for (const m in b.pay[d]) pay[m] = (pay[m] || 0) + b.pay[d][m];
      for (const d in b.dept) if (d >= a && d <= z) for (const k in b.dept[d]) { const o = dep[k] || (dep[k] = [0, 0]); o[0] += b.dept[d][k][0]; o[1] += b.dept[d][k][1]; }
    }
    const pays = Object.entries(pay).filter(x => x[1]).sort((x, y) => y[1] - x[1]), deps = Object.keys(DEPT).filter(k => dep[k] && (dep[k][0] || dep[k][1]));
    const days = Array.from({ length: 14 }, (_, i) => add(data.today, i - 13)).filter(d => d >= data.from);
    const bills = list.flatMap(b => b.bills.map(([r, v]) => [r, v, b.name])).sort((x, y) => y[1] - x[1]).slice(0, 12), bill = n => n === 1 ? t('1 bill') : t('{n} bills', { n: num(n) });
    const line = (k, f) => { const v = tot(b => b[f][0]), n = tot(b => b[f][1]); return n ? `<tr><td><b>${t(k)}</b><small>${bill(n)}</small></td><td class="num"><b>${money(v)}</b></td></tr>` : ''; };
    const owe = line('Guests in house', 'owe'), rest = line('Guests who left without paying everything', 'left') + line('Restaurant, bar, hall and other services', 'svc'), sup = tot(b => b.sup);
    const cl = list.flatMap(b => b.cl.map(c => [...c, b.name])).sort((x, y) => y[0].localeCompare(x[0])).slice(0, 7), yst = add(data.today, -1), open = list.filter(b => b.own && b.cl.length && !b.cl.some(c => c[0] >= yst));
    const low = list.flatMap(b => b.low.map(l => [...l, b.name])).sort((x, y) => x[1] - y[1]), lowN = tot(b => b.lowN);
    return `${sel(many)}
      ${periodTabs()}
      <div class="card big"><span>${t('Money received')} · ${esc(one ? day(a) : `${day(a, { day: 'numeric', month: 'short' })} – ${day(z, { day: 'numeric', month: 'short' })}`)}</span><b>${money(s[0])}</b><small>${t('Check-ins: {n}', { n: num(s[3]) })} · ${t('Nights sold: {n}', { n: num(s[4]) })}</small>
        <div class="grid"><div><span>${t('Net')}</span><b class="${net < 0 ? 'bad' : 'ok'}">${money(net)}</b></div><div><span>${t('Expenses')}</span><b>${money(s[1])}</b></div><div><span>${t(one ? 'Cash of the day' : 'Cash in minus cash out')}</span><b class="${s[2] < 0 ? 'bad' : ''}">${money(s[2])}</b></div>${one ? '' : `<div><span>${t('Received per day')}</span><b>${money(s[0] / nDays(a, z))}</b></div>`}</div></div>
      ${each(many) ? `<div class="card"><h2>${t('Hotels')}</h2><table><tr><th>${t('Hotel')}</th><th class="num">${t('Money received')} / ${t('Net')}</th></tr>${data.br.map(b => { const x = sumDays([b], a, z), n = seen(b); return `<tr><td>${esc(b.name)}${n ? `<small>${esc(n)}</small>` : ''}</td><td class="num"><b>${money(x[0])}</b><small class="${x[0] - x[1] < 0 ? 'bad' : ''}">${money(x[0] - x[1])}</small></td></tr>`; }).join('')}</table></div>` : ''}
      ${chart('Money received in the last 14 days', days, days.map(d => sumDays(list, d, d)[0]), money)}
      <div class="card"><h2>${t('By department')}</h2>${deps.length ? `<table>${deps.map(k => `<tr><td>${t(DEPT[k])}${dep[k][1] ? `<small>${t('spent {m}', { m: money(dep[k][1]) })}</small>` : ''}</td><td class="num">${money(dep[k][0])}</td></tr>`).join('')}</table>` : `<p class="mute">${t('Nothing in this period.')}</p>`}</div>
      <div class="card"><h2>${t('By payment method')}</h2>${pays.length ? `<table>${pays.map(([m, v]) => `<tr><td>${esc(t(m))}</td><td class="num">${money(v)}</td></tr>`).join('')}</table>` : `<p class="mute">${t('Nothing received in this period.')}</p>`}</div>
      <div class="card"><h2>${t('This year')}</h2><table><tr><td>${t('Net')}<small>${t('{a} received, {b} spent', { a: money(tot(b => b.year[0])), b: money(tot(b => b.year[1])) })}</small></td><td class="num"><b>${signed(tot(b => b.year[0] - b.year[1]))}</b></td></tr></table></div>
      <div class="card"><h2>${t('Still to be paid')}</h2><table>${owe || `<tr><td><b>${t('Guests in house')}</b></td><td class="num"><b>${money(0)}</b></td></tr>`}${bills.map(([r, v, n]) => `<tr><td>${t('Room {n}', { n: esc(r) })}${each(many) ? `<small>${esc(n)}</small>` : ''}</td><td class="num">${money(v)}</td></tr>`).join('')}${rest}<tr><td><b>${t('You owe suppliers')}</b></td><td class="num"><b>${money(sup)}</b></td></tr></table></div>
      ${cl.length ? `<div class="card"><h2>${t('Cash counts')}</h2>${open.length && fresh ? `<p class="mute">${t('Yesterday was not closed on the computer.')}</p>` : ''}<table>${cl.map(([d, e, c, f, n]) => `<tr><td>${esc(day(d))}<small>${each(many) ? `${esc(n)} · ` : ''}${t('Expected {a}, counted {b}', { a: money(e), b: money(c) })}</small></td><td class="num"><b>${f ? signed(f, true) : t('exact')}</b></td></tr>`).join('')}</table></div>` : ''}
      ${low.length ? `<div class="card"><h2>${t('Low stock')} (${lowN})</h2><table>${low.map(([n, q, m, k, b]) => `<tr><td>${esc(n)}<small>${t(DEPT[k] || 'General')}${each(many) ? ` · ${esc(b)}` : ''}</small></td><td class="num"><b class="${q <= 0 ? 'bad' : ''}">${num(q)}</b><small>${t('minimum {n}', { n: num(m) })}</small></td></tr>`).join('')}</table>${lowN > low.length ? `<p class="mute">${t('and {n} more on the computer', { n: lowN - low.length })}</p>` : ''}</div>` : ''}
      <p class="when">${t('Bills and stock are those of the last figures, whatever the period.')}</p>`;
  }
  function show() {
    again = show;
    const head = `<header><div class="row"><h1>${esc(data ? data.name : 'Hotel Desk')}</h1><button id="lg" type="button" aria-label="${lang === 'fr' ? 'English' : 'Français'}">${lang === 'fr' ? 'EN' : 'FR'}</button><button id="rf" type="button" aria-label="${t('Refresh')}" ${loading ? 'disabled' : ''}>⟳</button></div></header>`;
    const foot = `<p class="foot"><button class="btn ghost" type="button" id="lk">${t('Lock')}</button>${isApp() ? '' : `<button class="btn ghost" type="button" id="in2">${t('Install on this phone')}</button>`}<button class="lang" type="button" id="fg">${t('Remove from this phone')}</button></p>`;
    const warn = m => `<p class="note" role="status">${t(m)}</p>`;
    let body;
    if (!data) body = problem ? warn(problem === 'offline' ? 'No internet. Check the connection and try again.' : 'This phone can no longer read the figures. If it lasts, link it again on the computer.') : `<p class="mute">${t('Waiting for the first figures…')}</p>`;
    else {
      const many = data.br.length > 1; if (branch !== '*' && !data.br.some(b => b.id === branch)) branch = '*'; if (!pages().includes(page)) page = 'rooms';
      const list = branch === '*' ? data.br : data.br.filter(b => b.id === branch), age = Date.now() - sentAt;
      const time = new Date(sentAt).toLocaleString(loc(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      body = `<p class="when">${t('Last figures from the computer: {t} ({a})', { t: `<b>${esc(time)}</b>`, a: ago(age) })}</p>
      ${problem === 'offline' ? warn('No internet on this phone. These are the last figures it received.') : problem ? warn('This phone can no longer read the figures. If it lasts, link it again on the computer.') : data.paid === false ? warn('The Hotel Desk package has ended. New figures come again when it is renewed.') : age > 65 * 60000 ? warn('The computer has not sent anything for more than an hour. It may be off or without internet.') : ''}
      ${isApp() || LS.get('hdp-noinst') ? '' : `<div class="card" id="inst"><h2>${t('Install on this phone')}</h2><p class="mute">${t('Hotel Desk opens like an app, from its own icon. It uses almost no space.')}</p><div class="two"><button class="btn ghost" type="button" id="in0">${t('Not now')}</button><button class="btn" type="button" id="in1">${t('Install')}</button></div></div>`}
      <nav class="seg" aria-label="${t('Results')}">${pages().map(k => `<button type="button" data-pg="${k}" aria-pressed="${page === k}">${t(TAB[k])}</button>`).join('')}</nav>
      ${page === 'rooms' ? roomsPage(list, many) : page === 'money' ? moneyPage(list, many) : deptPage(page, list, many)}`;
    }
    const y = window.scrollY, open = !!$('details[open]'), tx = $('.tabs') ? $('.tabs').scrollLeft : 0, sx = $('.seg') ? $('.seg').scrollLeft : 0; app.innerHTML = head + `<main>${body}${foot}</main>`; if (open && $('details')) $('details').open = true; if ($('.tabs')) $('.tabs').scrollLeft = tx; if ($('.seg')) { $('.seg').scrollLeft = sx; const on = $('.seg [aria-pressed=true]'); if (on && (on.offsetLeft < $('.seg').scrollLeft || on.offsetLeft + on.offsetWidth > $('.seg').scrollLeft + $('.seg').clientWidth)) on.scrollIntoView({ inline: 'center', block: 'nearest' }); } window.scrollTo(0, y);
    $('#lg').onclick = () => { swapLang(); show(); }; $('#rf').onclick = refresh; $('#lk').onclick = lockNow; $('#fg').onclick = () => forget(show);
    app.querySelectorAll('[data-w]').forEach(b => { b.style.width = `${b.dataset.w}%`; });   // set here: the page allows no style in the HTML
    const sg = $('.seg'); if (sg) { const fade = () => sg.classList.toggle('more', sg.scrollLeft + sg.clientWidth < sg.scrollWidth - 4); sg.onscroll = fade; fade(); }   // a faded edge: more departments to the right
    app.querySelectorAll('[data-pg]').forEach(b => { b.onclick = () => { page = b.dataset.pg; picked = ''; show(); window.scrollTo(0, 0); }; });
    if ($('#in0')) $('#in0').onclick = () => { hideInstall(); show(); };
    for (const i of ['#in1', '#in2']) if ($(i)) $(i).onclick = () => install(show);
    if ($('#br')) $('#br').onchange = e => { branch = e.target.value; show(); };
    app.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { period = b.dataset.p; show(); }; });
    app.querySelectorAll('[data-d]').forEach(b => { const go = () => { if (picked !== b.dataset.d) { picked = b.dataset.d; show(); } }; b.onclick = go; });
  }
  function lockNow() { me = null; tok = null; data = null; picked = ''; problem = ''; page = 'rooms'; askPin(); window.scrollTo(0, 0); }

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
    else if (LS.get('hdp-box')) askPin(); else noLink();
  }
  window.addEventListener('hashchange', () => { if (readLink(location.hash)) { me = null; tok = null; data = null; start(); } });
  start();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
