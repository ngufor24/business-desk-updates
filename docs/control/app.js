'use strict';
// Desk Control on the vendor's phone: the clients, requests and payments of all the products, to look at only. The phone has its
// own sign-in, which the Firestore rules let read the client lists and never write (see "viewers"). Desk Control on the PC
// lets a phone in and can stop it at any time. What is kept on the phone is locked by the PIN.
(() => {
  const API = 'AIzaSyCPG_Xa4UKuATlWyWAMBfhJUaRJN_pt8wo', PROJECT = 'hotel-desk-ceb5f';
  const DOCS = `projects/${PROJECT}/databases/(default)/documents`, DB = `https://firestore.googleapis.com/v1/${DOCS}`;
  const TRIES = 10, LOCK_MS = 3 * 60000, REFRESH_MS = 10 * 60000, ITER = 310000;
  if (window.top !== window.self) return;   // never inside another site

  // ---------- language ----------
  const FR = {
    'Or paste the link here': 'Ou collez le lien ici',
    'Continue': 'Continuer',
    'This link is not complete. Copy it again.': "Ce lien n'est pas complet. Copiez-le à nouveau.",
    'Choose a PIN': 'Choisissez un code PIN',
    'You will type these 6 digits each time you open the page. Do not use your Mobile Money PIN.': "Vous taperez ces 6 chiffres à chaque ouverture de la page. N'utilisez pas votre code Mobile Money.",
    'PIN (6 digits)': 'Code PIN (6 chiffres)',
    'Type the PIN again': 'Tapez le PIN à nouveau',
    'Link this phone': 'Lier ce téléphone',
    'Linking…': 'Liaison…',
    'The PIN has 6 digits.': 'Le code PIN a 6 chiffres.',
    'The two PINs are not the same.': 'Les deux codes PIN sont différents.',
    'This PIN is too easy to guess.': 'Ce code PIN est trop facile à deviner.',
    'This link has expired or was already used. On the computer, make a new one.': "Ce lien a expiré ou a déjà servi. Faites-en un nouveau sur l'ordinateur.",
    'No internet. Check the connection and try again.': "Pas d'internet. Vérifiez la connexion et réessayez.",
    'Something went wrong: {e}': 'Un problème est survenu : {e}',
    'On an iPhone, do this first': "Sur iPhone, faites d'abord ceci",
    'Without this, the iPhone can forget the page after 7 days.': "Sans cela, l'iPhone peut oublier la page après 7 jours.",
    'Touch "Copy the link" below.': 'Touchez « Copier le lien » ci-dessous.',
    'Touch Share, then "Add to Home Screen".': "Touchez Partager, puis « Sur l'écran d'accueil ».",
    'Copy the link': 'Copier le lien',
    'Link copied': 'Lien copié',
    'Use it in the browser instead': 'Utiliser plutôt le navigateur',
    'Enter your PIN': 'Entrez votre code PIN',
    'Open': 'Ouvrir',
    'Wrong PIN. {n} tries left.': 'PIN incorrect. Il reste {n} essais.',
    'Forgot the PIN?': 'PIN oublié ?',
    'Too many wrong PINs. This phone was cleared. Link it again on the computer.': "Trop de codes PIN incorrects. Ce téléphone a été effacé. Liez-le à nouveau sur l'ordinateur.",
    'Remove from this phone': 'Retirer de ce téléphone',
    'Keep it': 'Garder',
    'Lock': 'Verrouiller',
    'Refresh': 'Actualiser',
    'just now': "à l'instant",
    '{n} min ago': 'il y a {n} min',
    '{n} h ago': 'il y a {n} h',
    '{n} days ago': 'il y a {n} jours',
    'Install on this phone': 'Installer sur ce téléphone',
    'Install': 'Installer',
    'Not now': 'Plus tard',
    'Back': 'Retour',
    'Touch the three dots ⋮ of the browser, at the top or at the bottom.': 'Touchez les trois points ⋮ du navigateur, en haut ou en bas.',
    'Touch "Install app" or "Add to Home screen".': "Touchez « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
    'If the icon is already on this phone, there is nothing to do.': "Si l'icône est déjà sur ce téléphone, il n'y a rien à faire.",
    'On an iPhone, the installed page must be linked once more.': "Sur iPhone, la page installée doit être liée encore une fois.",
    'On the computer, make a new link and open it on this iPhone. It shows you the steps.': "Sur l'ordinateur, faites un nouveau lien et ouvrez-le sur cet iPhone. Il vous montre les étapes.",
    'This month': 'Ce mois',
    'Last month': 'Mois dernier',
    "All your products on your phone": "Tous vos produits sur votre téléphone",
    "On the computer, open Desk Control, then My phone → Link a phone. Scan the square with the camera of this phone.": "Sur l'ordinateur, ouvrez Desk Control, puis Mon téléphone → Lier un téléphone. Scannez le carré avec l'appareil photo de ce téléphone.",
    "Open the Desk Control icon and paste the link.": "Ouvrez l'icône Desk Control et collez le lien.",
    "Open the Desk Control icon and type your PIN.": "Ouvrez l'icône Desk Control et tapez votre code PIN.",
    "Desk Control opens like an app, from its own icon. It uses almost no space.": "Desk Control s'ouvre comme une application, avec sa propre icône. Il ne prend presque pas de place.",
    "The computer did not answer. Keep the window with the square open in Desk Control, with internet, then try again.": "L'ordinateur n'a pas répondu. Gardez ouverte la fenêtre du carré dans Desk Control, avec internet, puis réessayez.",
    "Remove your clients from this phone? To see them again, make a new link on the computer.": "Retirer vos clients de ce téléphone ? Pour les revoir, faites un nouveau lien sur l'ordinateur.",
    "This phone was removed on the computer. The list was erased.": "Ce téléphone a été retiré sur l'ordinateur. La liste a été effacée.",
    "Reading the lists…": "Lecture des listes…",
    "List of {t} ({a})": "Liste du {t} ({a})",
    "No internet on this phone. This is the last list it received.": "Pas d'internet sur ce téléphone. Voici la dernière liste reçue.",
    "The lists cannot be read now. Try again later.": "Les listes ne peuvent pas être lues maintenant. Réessayez plus tard.",
    "Not read: {p}": "Non lu : {p}",
    "To do": "À faire",
    "Clients": "Clients",
    "Payments": "Paiements",
    "Requests": "Demandes",
    "End within 14 days": "Finissent dans 14 jours",
    "Active": "Actifs",
    "Ended": "Terminés",
    "All products": "Tous les produits",
    "All": "Tous",
    "Received this month": "Reçu ce mois-ci",
    "Since the start": "Depuis le début",
    "The products": "Les produits",
    "{n} client(s)": "{n} client(s)",
    "Asks for {p}": "Demande {p}",
    "Nothing to do: no request and no subscription that ends soon.": "Rien à faire : aucune demande et aucun abonnement qui finit bientôt.",
    "{p} until {d}": "{p} jusqu'au {d}",
    "{p}, lifetime": "{p}, à vie",
    "Full licence": "Licence complète",
    "{p} ends {d} ({n} days)": "{p} finit le {d} ({n} jours)",
    "Ended {d}": "Terminé le {d}",
    "No subscription": "Sans abonnement",
    "Code sent: {p}. Not yet received by the PC": "Code envoyé : {p}. Pas encore reçu par le PC",
    "Search a name, a town, a phone…": "Chercher un nom, une ville, un téléphone…",
    "No client here.": "Aucun client ici.",
    "and {n} more: search to find them": "et encore {n} : cherchez pour les trouver",
    "Call": "Appeler",
    "WhatsApp": "WhatsApp",
    "Computer": "Ordinateur",
    "Seen": "Vu",
    "Registered": "Inscrit",
    "Email": "E-mail",
    "Payments of this client": "Paiements de ce client",
    "Month": "Mois",
    "No payment recorded.": "Aucun paiement enregistré.",
    "lifetime": "à vie",
    "This phone can only look. Codes are created in Desk Control on your computer.": "Ce téléphone peut seulement regarder. Les codes se créent dans Desk Control sur votre ordinateur."
  };
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => localStorage.setItem(k, v), del: k => { try { localStorage.removeItem(k); } catch { } } };
  let lang = LS.get('dcp-lang') || (/^fr/i.test(navigator.language || '') ? 'fr' : 'en');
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
  const money = n => `${Math.round(n || 0).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} XAF`;
  const ago = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m < 1 ? t('just now') : m < 60 ? t('{n} min ago', { n: m }) : m < 2880 ? t('{n} h ago', { n: Math.floor(m / 60) }) : t('{n} days ago', { n: Math.floor(m / 1440) }); };

  // ---------- keys ----------
  // The PIN opens a small locked box on this phone: the sign-in of this phone.
  async function pinKey(pin, salt, iter) {
    const k = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function saveBox() {
    const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, me.lock, enc.encode(JSON.stringify(me.box)));
    LS.set('dcp-box', JSON.stringify({ salt: b64(me.salt), iter: me.iter, iv: b64(iv), ct: b64(ct) }));
  }
  async function seal(obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); return `${b64(iv)}.${b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, me.lock, enc.encode(JSON.stringify(obj))))}`; }
  async function unseal(s) { const [iv, ct] = s.split('.').map(un64); return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, me.lock, ct))); }
  const wipe = () => { ['dcp-box', 'dcp-last', 'dcp-tries'].forEach(LS.del); me = null; data = null; };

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
  let me = null, tok = null, data = null, sentAt = 0, problem = '', loading = false, hiddenAt = 0;
  const phoneKind = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? 'Android' : 'Browser'; };
  const isApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const readLink = s => { const m = String(s || '').trim().match(/#p=([0-9a-f]{32})$/); return m ? { id: m[1], url: `${location.origin}${location.pathname}${m[0]}` } : null; };

  // ---------- install ----------
  // Android's browser hands over its own install window; without it (already refused, other browser) the steps are shown.
  let ask = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  window.addEventListener('appinstalled', () => { ask = null; hideInstall(); if (me && data) show(); });
  const hideInstall = () => { try { LS.set('dcp-noinst', '1'); } catch { } };
  async function install(back) {
    if (!ask) { installHelp(back); return; }
    const e = ask; ask = null;   // it can be used only once
    try { await e.prompt(); const c = await e.userChoice; if (c && c.outcome === 'accepted') { hideInstall(); if (me && data) show(); } } catch { installHelp(back); }
  }
  function installHelp(back) {
    again = () => installHelp(back); const ios = /iPhone|iPad/.test(phoneKind());
    screen(`<h1>${t('Install on this phone')}</h1>${ios ? `<p>${t('On an iPhone, the installed page must be linked once more.')} ${t('On the computer, make a new link and open it on this iPhone. It shows you the steps.')}</p>` : `<ol><li>${t('Touch the three dots ⋮ of the browser, at the top or at the bottom.')}</li><li>${t('Touch "Install app" or "Add to Home screen".')}</li><li>${t('Open the Desk Control icon and type your PIN.')}</li></ol><p>${t('If the icon is already on this phone, there is nothing to do.')}</p>`}<button class="btn" type="button" id="bk">${t('Back')}</button>`);
    $('#bk').onclick = back;
  }

  // ---------- screens before the lists ----------
  function screen(html) {
    app.innerHTML = `<div class="start"><img src="icon-192.png" alt="">${html}<p class="foot"><button class="lang" type="button">${lang === 'fr' ? 'English' : 'Français'}</button></p></div>`;
    $('.lang').onclick = () => { swapLang(); again(); };
  }
  function swapLang() { lang = lang === 'fr' ? 'en' : 'fr'; try { LS.set('dcp-lang', lang); } catch { } document.documentElement.lang = lang; }
  let again = () => { };
  function noLink(msg) {
    again = () => noLink(msg);
    screen(`<h1>${t('All your products on your phone')}</h1>${msg ? `<p class="note">${esc(t(msg))}</p>` : ''}<p>${t('On the computer, open Desk Control, then My phone → Link a phone. Scan the square with the camera of this phone.')}</p>
    <form><label>${t('Or paste the link here')}<input name="u" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><div class="err" role="alert"></div><button class="btn">${t('Continue')}</button></form>`);
    $('form').onsubmit = e => { e.preventDefault(); const l = readLink(e.target.u.value); if (!l) { $('.err').textContent = t('This link is not complete. Copy it again.'); return; } choosePin(l); };
  }
  function iosFirst(l) {
    again = () => iosFirst(l);
    screen(`<h1>${t('On an iPhone, do this first')}</h1><p>${t('Without this, the iPhone can forget the page after 7 days.')}</p><ol><li>${t('Touch "Copy the link" below.')}</li><li>${t('Touch Share, then "Add to Home Screen".')}</li><li>${t('Open the Desk Control icon and paste the link.')}</li></ol>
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
        err(x.wait ? t('The computer did not answer. Keep the window with the square open in Desk Control, with internet, then try again.') : x.offline ? t('No internet. Check the connection and try again.') : t('Something went wrong: {e}', { e: x.message }));
      }
    };
  }
  // The first phone that uses the link keeps it; the server refuses every other one. Desk Control then lets this phone read.
  async function link(l, pin) {
    if (!l.who) l.who = await signUp();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    me = { salt, iter: ITER, lock: await pinKey(pin, salt, ITER), box: { rt: l.who.rt, uid: l.who.uid } };
    const claim = `vlinks/${l.id}/link/claim`; let done = false;
    try {
      await saveBox();   // before the claim: a phone that cannot keep the box must not use up the link
      try {
        await req(`${DB}:commit`, JSON.stringify({ writes: [{ update: { name: `${DOCS}/${claim}`, fields: { uid: { stringValue: l.who.uid }, ua: { stringValue: phoneKind() } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] }), await token());
      } catch (e) { if (e.offline) throw e; try { await req(`${DB}/${claim}`, null, await token()); } catch (x) { throw x.offline ? x : Object.assign(new Error('used'), { used: true }); } }   // perhaps already ours, from a cut line
      for (let i = 0; i < 30 && !done; i++) { if (i) await new Promise(r => setTimeout(r, 2500)); done = await allowed(); }
      if (!done) throw Object.assign(new Error('wait'), { wait: true });
    } finally { if (!done) { ['dcp-box', 'dcp-last'].forEach(LS.del); me = null; } }
    LS.del('dcp-tries'); show(); refresh();
  }
  // Does Desk Control let this phone read? A phone that was removed has no entry any more.
  async function allowed() { try { await req(`${DB}/viewers/${me.box.uid}`, null, await token()); return true; } catch (e) { if (e.status === 404 || e.status === 403) return false; throw e; } }
  function askPin(msg) {
    again = () => askPin(msg);
    screen(`<h1>${t('Enter your PIN')}</h1><form>${pinField('a', t('PIN (6 digits)'))}<div class="err" role="alert">${msg || ''}</div><button class="btn">${t('Open')}</button></form><p class="foot"><button class="lang" type="button" id="fg">${t('Forgot the PIN?')}</button></p>`);
    const f = $('form'); let busy = false;
    f.onsubmit = async e => {
      e.preventDefault(); if (busy) return; const pin = f.a.value; if (!/^\d{6}$/.test(pin)) { $('.err').textContent = t('The PIN has 6 digits.'); return; }
      busy = true; $('.btn').disabled = true;
      const used = Number(LS.get('dcp-tries') || 0) + 1; LS.set('dcp-tries', String(used));   // counted before the check
      try {
        const x = JSON.parse(LS.get('dcp-box')), salt = un64(x.salt), lock = await pinKey(pin, salt, x.iter);
        const box = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(x.iv) }, lock, un64(x.ct))));
        me = { salt, iter: x.iter, lock, box }; LS.del('dcp-tries');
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
    screen(`<h1>${t('Remove from this phone')}</h1><p>${t('Remove your clients from this phone? To see them again, make a new link on the computer.')}</p><button class="btn" type="button" id="y">${t('Remove from this phone')}</button><button class="btn ghost" type="button" id="n">${t('Keep it')}</button>`);
    $('#y').onclick = () => { wipe(); tok = null; noLink(); }; $('#n').onclick = back;
  }

  // ---------- the lists ----------
  // [name, collection, plans]
  const PRODUCTS = [
    ['Hotel Desk', 'installs', { essentiel: 'Business Pack', pro: 'Pro Bundle', premium: 'Premium Pack' }],
    ['Business Desk', 'bdinstalls', { starter: 'Starter', business: 'Business', enterprise: 'Enterprise' }],
    ['Health Desk', 'hlinstalls', { clinic: 'Clinic', centre: 'Medical Centre', hospital: 'Hospital' }],
    ['Church Desk', 'chinstalls', { assembly: 'Assembly', parish: 'Parish', head: 'Head Church' }],
    ['School Desk', 'scinstalls', { elementary: 'Elementary', intermediate: 'Intermediate', pro: 'Pro', primary: 'Primary', college: 'College', complex: 'Complex' }],
    ['Cultural Desk', 'cuinstalls', { meeting: 'Meeting', association: 'Association', union: 'Union' }],
    ['Pharmacy Desk', 'phinstalls', { drugstore: 'Drugstore', pharmacy: 'Pharmacy', plus: 'Pharmacy Plus' }],
    ['Gym Desk', 'gyinstalls', { small: 'Small Gym', gym: 'Gym', centre: 'Fitness Centre' }],
    ['Law Desk', 'lwinstalls', { solo: 'Solo', chambers: 'Chambers', firm: 'Law Firm' }]
  ];
  const FIELDS = ['hotelName', 'org', 'town', 'address', 'phone', 'email', 'computerCode', 'appVersion', 'deleted', 'status', 'plan', 'expires', 'requestedPlan', 'requestedAt', 'lastSeen', 'firstSeen', 'subPlan', 'subEnd', 'payments'];
  const V = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'booleanValue' in v ? v.booleanValue : 'integerValue' in v ? Number(v.integerValue) : null;
  // Kept on the phone sealed with the PIN's key, to be shown without internet.
  async function cached() { try { const x = await unseal(LS.get('dcp-last')); data = x.lists; sentAt = x.at; } catch { data = null; sentAt = 0; } }
  async function readList(col) {
    const out = []; let page = '';
    do {
      const j = await req(`${DB}/${col}?pageSize=300&${FIELDS.map(f => `mask.fieldPaths=${f}`).join('&')}${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`, null, await token());
      for (const d of j.documents || []) { const id = d.name.split('/').pop(); if (!id.startsWith('_')) { const o = { id }; for (const k in d.fields || {}) o[k] = V(d.fields[k]); out.push(o); } }
      page = j.nextPageToken || '';
    } while (page);
    return out;
  }
  async function load() {
    await token(); const who = me, r = await Promise.allSettled(PRODUCTS.map(p => readList(p[1]))); if (me !== who) return false;
    const bad = r.filter(x => x.status === 'rejected');
    if (bad.length && !await allowed()) { wipe(); tok = null; noLink('This phone was removed on the computer. The list was erased.'); return false; }
    if (bad.length === r.length) throw bad[0].reason;
    const last = data || {}; data = {}; unread = [];
    r.forEach((x, i) => { const c = PRODUCTS[i][1]; if (x.status === 'fulfilled') data[c] = x.value; else { unread.push(PRODUCTS[i][0]); if (last[c]) data[c] = last[c]; } });
    sentAt = Date.now(); try { LS.set('dcp-last', await seal({ at: sentAt, lists: data })); } catch { }
    return true;
  }
  async function refresh() {
    if (loading || !me) return; loading = true; const who = me; const b = $('#rf'); if (b) b.disabled = true;
    let stay = true;
    try { stay = await load(); problem = ''; } catch (e) { problem = e.offline ? 'offline' : 'refused'; }
    loading = false; if (stay && me === who) show();
  }
  let unread = [], tab = 'todo', prod = '', filt = 'all', word = '', openId = '', month = '';
  const plan = (p, k) => String(k || '').split('+').map(x => p[2][x] || x).join(' + ');
  const local = s => { const d = new Date(s); return isNaN(d) ? '' : ymd(d); };
  const long = s => { const d = String(s || '').length === 10 ? s : local(s); return d ? day(d, { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
  // Where a client stands (same rules as hub.js of Desk Control).
  function standing(r) {
    if (r.deleted) return 'gone'; const now = ymd(new Date()), end = r.expires || '';
    if (r.subEnd && r.subEnd > end) return 'wait';
    if (r.status === 'active' && end >= now) return end < '2090-01-01' && left(end) <= 14 ? 'soon' : 'ok';
    return r.status === 'licensed' ? 'ok' : r.status === 'expired' || end ? 'bad' : 'none';
  }
  const left = end => Math.round((new Date(end + 'T12:00') - Date.now()) / 864e5);
  function say(r) {
    const n = plan(r.p, r.plan), d = long(r.expires);
    return { wait: () => t('Code sent: {p}. Not yet received by the PC', { p: plan(r.p, r.subPlan) }), ok: () => r.status === 'licensed' ? t('Full licence') : r.expires >= '2090-01-01' ? t('{p}, lifetime', { p: n }) : t('{p} until {d}', { p: n, d }), soon: () => t('{p} ends {d} ({n} days)', { p: n, d, n: left(r.expires) }), bad: () => t('Ended {d}', { d }), none: () => t('No subscription') }[r.k]();
  }
  const paysOf = r => { let L = []; try { L = JSON.parse(r.payments || '[]'); } catch { } return (Array.isArray(L) ? L : []).map(x => ({ r, p: r.p, at: String(x.at || ''), plan: x.plan, e: String(x.e || ''), n: Number(String(x.amount ?? '').replace(/[^0-9]/g, '')) || 0 })); };
  const dot = p => `<i class="dot d${PRODUCTS.indexOf(p)}"></i>`;   // colours are in style.css: the page allows no style written in the text
  function show() {
    again = show;
    const foot = `<p class="when">${t('This phone can only look. Codes are created in Desk Control on your computer.')}</p><p class="foot"><button class="btn ghost" type="button" id="lk">${t('Lock')}</button>${isApp() ? '' : `<button class="btn ghost" type="button" id="in2">${t('Install on this phone')}</button>`}<button class="lang" type="button" id="fg">${t('Remove from this phone')}</button></p>`;
    const warn = m => `<p class="note" role="status">${m}</p>`; let body;
    if (!data) body = problem ? warn(t(problem === 'offline' ? 'No internet. Check the connection and try again.' : 'The lists cannot be read now. Try again later.')) : `<p class="mute">${t('Reading the lists…')}</p>`;
    else {
      const R = PRODUCTS.flatMap(p => (data[p[1]] || []).map(r => ({ ...r, p, key: `${p[1]}/${r.id}`, k: standing(r) }))).filter(r => r.k !== 'gone'), A = R.flatMap(paysOf).sort((a, b) => b.at.localeCompare(a.at)), sum = L => L.reduce((n, x) => n + x.n, 0);
      const m0 = ymd(new Date()).slice(0, 7), time = new Date(sentAt).toLocaleString(loc(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      const line = r => { const on = openId === r.key, tel = String(r.phone || '').replace(/[^\d+]/g, ''), wa = tel.replace(/^\+|^00/, '').replace(/^(6\d{8})$/, '237$1');
        return `<div class="cl"><button type="button" data-o="${esc(r.key)}" aria-expanded="${on}"><b>${esc(r.hotelName)}</b><span>${dot(r.p)}${esc(r.p[0])}${r.town ? ` · ${esc(r.town)}` : ''}</span>${r.requestedPlan ? `<em class="wait">${t('Asks for {p}', { p: esc(plan(r.p, r.requestedPlan)) })} · ${esc(long(r.requestedAt))}</em>` : ''}<em class="${r.k}">${esc(say(r))}</em></button>
        ${on ? `<div class="more">${tel.replace(/\D/g, '').length >= 8 ? `<div class="two"><a class="btn" href="tel:${esc(tel)}">${t('Call')}</a><a class="btn ghost" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener noreferrer">${t('WhatsApp')}</a></div><p>${esc(r.phone)}</p>` : ''}<table>${[[t('Email'), r.email], [t('Computer'), r.computerCode], [t('Registered'), long(r.firstSeen)], [t('Seen'), r.lastSeen ? ago(Date.now() - new Date(r.lastSeen)) : '']].filter(x => x[1]).map(([a, b]) => `<tr><td class="mute">${a}</td><td>${esc(b)}</td></tr>`).join('')}</table>${paysOf(r).length ? `<h3>${t('Payments of this client')}</h3><table>${paysOf(r).reverse().map(x => `<tr><td>${esc(long(x.at))}<small>${esc(plan(r.p, x.plan))}</small></td><td class="num">${money(x.n)}</td></tr>`).join('')}</table>` : ''}</div>` : ''}</div>`; };
      const cards = L => `<div class="card list">${L.slice(0, 60).map(line).join('')}</div>${L.length > 60 ? `<p class="mute">${t('and {n} more: search to find them', { n: L.length - 60 })}</p>` : ''}`;
      const want = R.filter(r => r.requestedPlan).sort((a, b) => String(b.requestedAt).localeCompare(String(a.requestedAt))), soon = R.filter(r => r.k === 'soon' && !r.requestedPlan).sort((a, b) => a.expires.localeCompare(b.expires));
      const pick = `<select id="pr" aria-label="${t('All products')}"><option value="">${t('All products')}</option>${PRODUCTS.map(p => `<option value="${p[1]}"${prod === p[1] ? ' selected' : ''}>${p[0]}</option>`).join('')}</select>`;
      let main;
      if (tab === 'todo') main = `<div class="card big"><span>${t('Received this month')}</span><b>${money(sum(A.filter(x => local(x.at).startsWith(m0))))}</b><div class="grid"><div><span>${t('Requests')}</span><b>${want.length}</b></div><div><span>${t('End within 14 days')}</span><b>${R.filter(r => r.k === 'soon').length}</b></div><div><span>${t('Active')}</span><b>${R.filter(r => r.k === 'ok' || r.k === 'soon').length}</b></div><div><span>${t('Clients')}</span><b>${R.length}</b></div></div></div>
        ${want.length ? `<h2>${t('Requests')}</h2>${cards(want)}` : ''}${soon.length ? `<h2>${t('End within 14 days')}</h2>${cards(soon)}` : ''}${want.length || soon.length ? '' : `<div class="card"><p class="mute">${t('Nothing to do: no request and no subscription that ends soon.')}</p></div>`}
        <div class="card"><h2>${t('The products')}</h2><table>${PRODUCTS.map(p => { const L = R.filter(r => r.p === p); return `<tr><td>${dot(p)}${p[0]}<small>${t('{n} client(s)', { n: L.length })}</small></td><td class="num"><b>${money(sum(A.filter(x => x.p === p && local(x.at).startsWith(m0))))}</b><small>${t('This month')}</small></td></tr>`; }).join('')}</table></div>`;
      else if (tab === 'clients') {
        const F = { all: ['All', () => true], req: ['Requests', r => !!r.requestedPlan], soon: ['End within 14 days', r => r.k === 'soon'], on: ['Active', r => r.k === 'ok' || r.k === 'soon'], none: ['No subscription', r => r.k === 'none'], bad: ['Ended', r => r.k === 'bad'] }, base = R.filter(r => !prod || r.p[1] === prod), w = word.trim().toLowerCase();
        const L = base.filter(F[filt][1]).filter(r => !w || [r.hotelName, r.org, r.town, r.address, r.phone, r.email, r.computerCode].join(' ').toLowerCase().includes(w)).sort((a, b) => String(b.firstSeen || '').localeCompare(String(a.firstSeen || '')));
        main = `${pick}<input id="q" type="search" value="${esc(word)}" placeholder="${t('Search a name, a town, a phone…')}" aria-label="${t('Search a name, a town, a phone…')}"><div class="tabs" id="fl">${Object.keys(F).map(k => `<button type="button" data-f="${k}" aria-pressed="${filt === k}">${t(F[k][0])} ${base.filter(F[k][1]).length}</button>`).join('')}</div>${L.length ? cards(L) : `<p class="mute">${t('No client here.')}</p>`}`;
      } else {
        const ms = [...new Set([m0, ...A.map(x => local(x.at).slice(0, 7)).filter(Boolean)])].sort().reverse(), B = A.filter(x => (!prod || x.p[1] === prod)), L = B.filter(x => !month || local(x.at).startsWith(month));
        main = `${pick}<select id="mo" aria-label="${t('Month')}"><option value="">${t('Since the start')}</option>${ms.map(m => `<option value="${m}"${m === month ? ' selected' : ''}>${esc(day(m + '-01', { month: 'long', year: 'numeric' }))}</option>`).join('')}</select><div class="card big"><span>${month ? esc(day(month + '-01', { month: 'long', year: 'numeric' })) : t('Since the start')}</span><b>${money(sum(L))}</b></div>
        <div class="card">${L.length ? `<table>${L.slice(0, 200).map(x => `<tr><td><b>${esc(x.r.hotelName)}</b><small>${dot(x.p)}${x.p[0]} · ${esc(plan(x.p, x.plan))}</small><small>${esc(long(x.at))} → ${x.e >= '2090-01-01' ? t('lifetime') : esc(long(x.e))}</small></td><td class="num">${money(x.n)}</td></tr>`).join('')}</table>` : `<p class="mute">${t('No payment recorded.')}</p>`}</div>`;
      }
      body = `<p class="when">${t('List of {t} ({a})', { t: `<b>${esc(time)}</b>`, a: ago(Date.now() - sentAt) })}</p>${problem ? warn(t(problem === 'offline' ? 'No internet on this phone. This is the last list it received.' : 'The lists cannot be read now. Try again later.')) : unread.length ? warn(t('Not read: {p}', { p: esc(unread.join(', ')) })) : ''}
      ${isApp() || LS.get('dcp-noinst') ? '' : `<div class="card" id="inst"><h2>${t('Install on this phone')}</h2><p class="mute">${t('Desk Control opens like an app, from its own icon. It uses almost no space.')}</p><div class="two"><button class="btn ghost" type="button" id="in0">${t('Not now')}</button><button class="btn" type="button" id="in1">${t('Install')}</button></div></div>`}
      <div class="tabs main">${[['todo', 'To do'], ['clients', 'Clients'], ['pays', 'Payments']].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${tab === k}">${t(l)}</button>`).join('')}</div>${main}`;
    }
    const y = window.scrollY, at = document.activeElement && document.activeElement.id === 'q' ? document.activeElement.selectionStart : -1, tx = $('#fl') ? $('#fl').scrollLeft : 0;
    app.innerHTML = `<header><div class="row"><h1>Desk Control</h1><button id="lg" type="button" aria-label="${lang === 'fr' ? 'English' : 'Français'}">${lang === 'fr' ? 'EN' : 'FR'}</button><button id="rf" type="button" aria-label="${t('Refresh')}" ${loading ? 'disabled' : ''}>⟳</button></div></header><main>${body}${foot}</main>`;
    if ($('#fl')) $('#fl').scrollLeft = tx; window.scrollTo(0, y); if (at >= 0 && $('#q')) { $('#q').focus(); $('#q').setSelectionRange(at, at); }
    $('#lg').onclick = () => { swapLang(); show(); }; $('#rf').onclick = refresh; $('#lk').onclick = lockNow; $('#fg').onclick = () => forget(show);
    if ($('#in0')) $('#in0').onclick = () => { hideInstall(); show(); };
    for (const i of ['#in1', '#in2']) if ($(i)) $(i).onclick = () => install(show);
    app.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { tab = b.dataset.v; openId = ''; show(); }; });
    app.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { filt = b.dataset.f; openId = ''; show(); }; });
    app.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { openId = openId === b.dataset.o ? '' : b.dataset.o; show(); }; });
    if ($('#pr')) $('#pr').onchange = e => { prod = e.target.value; show(); }; if ($('#mo')) $('#mo').onchange = e => { month = e.target.value; show(); }; if ($('#q')) $('#q').oninput = e => { word = e.target.value; openId = ''; show(); };
  }
  function lockNow() { me = null; tok = null; data = null; problem = ''; word = ''; openId = ''; askPin(); window.scrollTo(0, 0); }

  // Back after more than 3 minutes: the PIN is asked again. Otherwise the lists are read again.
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
    else if (LS.get('dcp-box')) askPin(); else noLink();
  }
  window.addEventListener('hashchange', () => { if (readLink(location.hash)) { me = null; tok = null; data = null; start(); } });
  start();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
