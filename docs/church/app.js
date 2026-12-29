'use strict';
// Church Desk on the phone: a read-only page. It shows TOTALS ONLY: the computer of the church never sends the name of a
// member, a giver, a partner or a staff member (see figures.js of Church Desk). The totals come sealed with a key that is
// only in the link (after the "#", which a browser never sends) and then on this phone, locked by the PIN.
(() => {
  const API = 'AIzaSyCPG_Xa4UKuATlWyWAMBfhJUaRJN_pt8wo', PROJECT = 'hotel-desk-ceb5f';
  const DOCS = `projects/${PROJECT}/databases/(default)/documents`, DB = `https://firestore.googleapis.com/v1/${DOCS}`;
  const TRIES = 10, LOCK_MS = 3 * 60000, REFRESH_MS = 5 * 60000, ITER = 310000;
  if (window.top !== window.self) return;   // never inside another site

  // ---------- language ----------
  const FR = {
    'Your church on your phone': 'Votre église sur votre téléphone',
    'On the computer, open Church Desk, then Administration → Results on the phone → Link a phone. Scan the square code with the camera of this phone.': "Sur l'ordinateur, ouvrez Church Desk, puis Administration → Résultats sur le téléphone → Lier un téléphone. Scannez le code carré avec l'appareil photo de ce téléphone.",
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
    'Open the Church Desk icon and paste the link.': "Ouvrez l'icône Church Desk et collez le lien.", 'Copy the link': 'Copier le lien', 'Link copied': 'Lien copié', 'Use it in the browser instead': 'Utiliser plutôt le navigateur',
    'Enter your PIN': 'Entrez votre code PIN', 'Open': 'Ouvrir', 'Wrong PIN. {n} tries left.': 'PIN incorrect. Il reste {n} essais.', 'Forgot the PIN?': 'PIN oublié ?',
    'Too many wrong PINs. This phone was cleared. Link it again on the computer.': "Trop de codes PIN incorrects. Ce téléphone a été effacé. Liez-le à nouveau sur l'ordinateur.",
    'Remove the church from this phone? To see it again, make a new link on the computer.': "Retirer l'église de ce téléphone ? Pour la revoir, faites un nouveau lien sur l'ordinateur.",
    'Remove from this phone': 'Retirer de ce téléphone', 'Keep it': 'Garder', 'Lock': 'Verrouiller', 'Refresh': 'Actualiser',
    'This phone was removed on the computer. The figures were erased.': "Ce téléphone a été retiré sur l'ordinateur. Les chiffres ont été effacés.",
    'Waiting for the first figures…': 'En attente des premiers chiffres…',
    'Last figures from the computer: {t} ({a})': "Derniers chiffres de l'ordinateur : {t} ({a})", 'just now': "à l'instant", '{n} min ago': 'il y a {n} min', '{n} h ago': 'il y a {n} h', '{n} days ago': 'il y a {n} jours',
    'No internet on this phone. These are the last figures it received.': "Pas d'internet sur ce téléphone. Voici les derniers chiffres reçus.",
    'The computer has not sent anything for more than an hour. It may be off or without internet.': "L'ordinateur n'a rien envoyé depuis plus d'une heure. Il est peut-être éteint ou sans internet.",
    'The Church Desk plan has ended. New figures come again when it is renewed.': 'La formule Church Desk est terminée. Les nouveaux chiffres reviendront après le renouvellement.',
    'This phone can no longer read the figures. If it lasts, link it again on the computer.': "Ce téléphone ne peut plus lire les chiffres. Si cela dure, liez-le à nouveau sur l'ordinateur.",
    'Install on this phone': 'Installer sur ce téléphone', 'Church Desk opens like an app, from its own icon. It uses almost no space.': "Church Desk s'ouvre comme une application, avec sa propre icône. Elle ne prend presque pas de place.", 'Install': 'Installer', 'Not now': 'Plus tard', 'Back': 'Retour',
    'Touch the three dots ⋮ of the browser, at the top or at the bottom.': 'Touchez les trois points ⋮ du navigateur, en haut ou en bas.', 'Touch "Install app" or "Add to Home screen".': "Touchez « Installer l'application » ou « Ajouter à l'écran d'accueil ».", 'Open the Church Desk icon and type your PIN.': "Ouvrez l'icône Church Desk et tapez votre code PIN.",
    'If the icon is already on this phone, there is nothing to do.': "Si l'icône est déjà sur ce téléphone, il n'y a rien à faire.",
    'On an iPhone, the installed page must be linked once more.': "Sur iPhone, la page installée doit être liée encore une fois.", 'On the computer, make a new link and open it on this iPhone. It shows you the steps.': "Sur l'ordinateur, faites un nouveau lien et ouvrez-le sur cet iPhone. Il vous montre les étapes.",
    'This month': 'Ce mois', 'Last month': 'Mois dernier', 'This year': 'Cette année', 'Last year': "L'année dernière",
    'Branch': 'Branche', 'All branches': 'Toutes les branches', 'Branches': 'Branches', 'Closed': 'Fermée', 'data of {t}': 'données de {t}', 'nothing received yet': 'rien reçu encore', '{n} people at services': '{n} personnes aux cultes',
    'Money received': 'Argent reçu', 'Expenses': 'Dépenses', 'Received minus expenses': 'Reçu moins dépenses', 'Money in hand now': 'Argent en main maintenant', 'Received per month': 'Reçu par mois',
    'What was received': 'Ce qui a été reçu', 'For the projects': 'Pour les projets', 'Nothing received in this period.': 'Rien reçu pendant cette période.',
    'Where the money is': "Où est l'argent", 'Cash box': 'Caisse', 'Mobile Money': 'Mobile Money', 'Bank': 'Banque',
    'Still to do': 'Reste à faire', 'Expenses to approve': 'Dépenses à approuver', 'Approved, not yet paid': 'Approuvées, pas encore payées', 'Collections not yet signed': 'Collectes pas encore signées', 'Last month closed': 'Dernier mois clôturé', 'none': 'aucun',
    'Life of the church': "Vie de l'église", 'Members now': 'Membres maintenant', 'New members': 'Nouveaux membres', 'Services counted': 'Cultes comptés', 'People per service': 'Personnes par culte', 'Visitors': 'Visiteurs',
    'Registers': 'Registres', 'Nothing written in this period.': 'Rien inscrit pendant cette période.',
    'Baptisms': 'Baptêmes', 'Child dedications': "Présentations d'enfants", 'First communions': 'Premières communions', 'Confirmations': 'Confirmations', 'Marriages': 'Mariages', 'Funerals': 'Obsèques',
    'Money received each week': 'Argent reçu chaque semaine', 'Touch a bar to see the week.': 'Touchez une barre pour voir la semaine.', 'week to {d}': "semaine jusqu'au {d}", 'Show as a list': 'Voir en liste',
    'The last services': 'Les derniers cultes', 'No service counted yet.': "Aucun culte compté pour l'instant.", '{n} visitors': '{n} visiteurs', '1 visitor': '1 visiteur', 'Next services': 'Prochains cultes', 'Nothing planned in the next 30 days.': 'Rien de prévu dans les 30 prochains jours.',
    'Sunday service or mass': 'Culte ou messe du dimanche', 'Service during the week': 'Culte en semaine', 'Prayer': 'Prière', 'Bible study': 'Étude biblique', 'Special service': 'Culte spécial', 'Other service': 'Autre culte',
    'Projects': 'Projets', '{a} of {b}': '{a} sur {b}', 'spent {n}': 'dépensé {n}', 'still promised {n}': 'encore promis {n}', 'Building': 'Construction', 'Harvest': 'Récolte', 'Appeal': 'Appel', 'Equipment': 'Équipement', 'Project': 'Projet',
    'Partnership': 'Partenariat', 'Active partners': 'Partenaires actifs', 'Promised each month': 'Promis chaque mois', 'Received this year': 'Reçu cette année', 'Still expected': 'Encore attendu',
    'These figures are those of the church where the computer is, not of the branches.': "Ces chiffres sont ceux de l'église où se trouve l'ordinateur, pas ceux des branches.",
    'Money in hand, what is still to do, the projects and the partnership are those of the last totals, whatever the period.': "L'argent en main, ce qui reste à faire, les projets et le partenariat sont ceux des derniers totaux, quelle que soit la période.",
    'Totals only. No name of a member, a giver or a partner is sent to this phone.': "Seulement des totaux. Aucun nom de membre, de donateur ou de partenaire n'est envoyé à ce téléphone."
  };
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => localStorage.setItem(k, v), del: k => { try { localStorage.removeItem(k); } catch { } } };
  let lang = LS.get('chp-lang') || (/^fr/i.test(navigator.language || '') ? 'fr' : 'en');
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
    LS.set('chp-box', JSON.stringify({ salt: b64(me.salt), iter: me.iter, iv: b64(iv), ct: b64(ct) }));
  }
  async function openFigures(text) {
    const b = un64(text), k = await crypto.subtle.importKey('raw', un64(me.box.key), 'AES-GCM', false, ['decrypt']);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: enc.encode(me.box.id) }, k, b.subarray(12))));
  }
  const wipe = () => { ['chp-box', 'chp-last', 'chp-tries'].forEach(LS.del); me = null; data = null; };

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
  let me = null, tok = null, data = null, sentAt = 0, problem = '', loading = false, period = 'month', branch = '*', picked = '', hiddenAt = 0;
  const phoneKind = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? 'Android' : 'Browser'; };
  const isApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const readLink = s => { const m = String(s || '').trim().match(/#p=([0-9a-f]{32})\.([A-Za-z0-9_-]{43})$/); return m ? { id: m[1], key: m[2], url: `${location.origin}${location.pathname}${m[0]}` } : null; };

  // ---------- install ----------
  // Android's browser hands over its own install window; without it (already refused, other browser) the steps are shown.
  let ask = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  window.addEventListener('appinstalled', () => { ask = null; hideInstall(); if (me && data) show(); });
  const hideInstall = () => { try { LS.set('chp-noinst', '1'); } catch { } };
  async function install(back) {
    if (!ask) { installHelp(back); return; }
    const e = ask; ask = null;   // it can be used only once
    try { await e.prompt(); const c = await e.userChoice; if (c && c.outcome === 'accepted') { hideInstall(); if (me && data) show(); } } catch { installHelp(back); }
  }
  function installHelp(back) {
    again = () => installHelp(back); const ios = /iPhone|iPad/.test(phoneKind());
    screen(`<h1>${t('Install on this phone')}</h1>${ios ? `<p>${t('On an iPhone, the installed page must be linked once more.')} ${t('On the computer, make a new link and open it on this iPhone. It shows you the steps.')}</p>` : `<ol><li>${t('Touch the three dots ⋮ of the browser, at the top or at the bottom.')}</li><li>${t('Touch "Install app" or "Add to Home screen".')}</li><li>${t('Open the Church Desk icon and type your PIN.')}</li></ol><p>${t('If the icon is already on this phone, there is nothing to do.')}</p>`}<button class="btn" type="button" id="bk">${t('Back')}</button>`);
    $('#bk').onclick = back;
  }

  // ---------- screens before the figures ----------
  function screen(html) {
    app.innerHTML = `<div class="start"><img src="icon-192.png" alt="">${html}<p class="foot"><button class="lang" type="button">${lang === 'fr' ? 'English' : 'Français'}</button></p></div>`;
    $('.lang').onclick = () => { swapLang(); again(); };
  }
  function swapLang() { lang = lang === 'fr' ? 'en' : 'fr'; try { LS.set('chp-lang', lang); } catch { } document.documentElement.lang = lang; }
  let again = () => { };
  function noLink(msg) {
    again = () => noLink(msg);
    screen(`<h1>${t('Your church on your phone')}</h1>${msg ? `<p class="note">${esc(t(msg))}</p>` : ''}<p>${t('On the computer, open Church Desk, then Administration → Results on the phone → Link a phone. Scan the square code with the camera of this phone.')}</p>
    <form><label>${t('Or paste the link here')}<input name="u" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><div class="err" role="alert"></div><button class="btn">${t('Continue')}</button></form>`);
    $('form').onsubmit = e => { e.preventDefault(); const l = readLink(e.target.u.value); if (!l) { $('.err').textContent = t('This link is not complete. Copy it again.'); return; } choosePin(l); };
  }
  function iosFirst(l) {
    again = () => iosFirst(l);
    screen(`<h1>${t('On an iPhone, do this first')}</h1><p>${t('Without this, the iPhone can forget the page after 7 days.')}</p><ol><li>${t('Touch "Copy the link" below.')}</li><li>${t('Touch Share, then "Add to Home Screen".')}</li><li>${t('Open the Church Desk icon and paste the link.')}</li></ol>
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
    LS.del('chp-tries'); show();
  }
  function askPin(msg) {
    again = () => askPin(msg);
    screen(`<h1>${t('Enter your PIN')}</h1><form>${pinField('a', t('PIN (6 digits)'))}<div class="err" role="alert">${msg || ''}</div><button class="btn">${t('Open')}</button></form><p class="foot"><button class="lang" type="button" id="fg">${t('Forgot the PIN?')}</button></p>`);
    const f = $('form'); let busy = false;
    f.onsubmit = async e => {
      e.preventDefault(); if (busy) return; const pin = f.a.value; if (!/^\d{6}$/.test(pin)) { $('.err').textContent = t('The PIN has 6 digits.'); return; }
      busy = true; $('.btn').disabled = true;
      const used = Number(LS.get('chp-tries') || 0) + 1; LS.set('chp-tries', String(used));   // counted before the check
      try {
        const x = JSON.parse(LS.get('chp-box')), salt = un64(x.salt), lock = await pinKey(pin, salt, x.iter);
        const box = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(x.iv) }, lock, un64(x.ct))));
        me = { salt, iter: x.iter, lock, box }; LS.del('chp-tries');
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
    screen(`<h1>${t('Remove from this phone')}</h1><p>${t('Remove the church from this phone? To see it again, make a new link on the computer.')}</p><button class="btn" type="button" id="y">${t('Remove from this phone')}</button><button class="btn ghost" type="button" id="n">${t('Keep it')}</button>`);
    $('#y').onclick = () => { wipe(); tok = null; noLink(); }; $('#n').onclick = back;
  }

  // ---------- figures ----------
  // Kept on the phone exactly as received (still sealed), to be shown without internet.
  async function cached() { try { const x = JSON.parse(LS.get('chp-last')); data = await openFigures(x.d); sentAt = x.at; } catch { data = null; sentAt = 0; } }
  async function load(first) {
    const f = (await req(`${DB}/bdphone/${me.box.id}`, null, await token())).fields || {};
    if (f.gone && f.gone.booleanValue) { if (first) throw Object.assign(new Error('gone'), { status: 403 }); wipe(); tok = null; noLink('This phone was removed on the computer. The figures were erased.'); return false; }
    const text = f.data.stringValue; data = await openFigures(text); sentAt = new Date(f.at.timestampValue).getTime();
    try { LS.set('chp-last', JSON.stringify({ d: text, at: sentAt })); } catch { }
    return true;
  }
  async function refresh() {
    if (loading || !me) return; loading = true; const who = me; const b = $('#rf'); if (b) b.disabled = true;
    let stay = true;
    try { stay = await load(); problem = ''; } catch (e) { problem = e.offline ? 'offline' : 'refused'; }
    loading = false; if (stay && me === who) show();
  }
  const PER = { month: 'This month', last: 'Last month', year: 'This year', before: 'Last year' };
  const prevMonth = m => { const [y, k] = m.split('-').map(Number); return k === 1 ? `${y - 1}-12` : `${y}-${pad(k - 1)}`; };
  // The first and the last month of a period.
  function range(k) { const m = data.today.slice(0, 7), y = Number(m.slice(0, 4)); return k === 'month' ? [m, m] : k === 'last' ? [prevMonth(m), prevMonth(m)] : k === 'year' ? [`${y}-01`, m] : [`${y - 1}-01`, `${y - 1}-12`]; }
  function total(list, a, z) {
    const o = { in: 0, out: 0, new: 0, services: 0, attendance: 0, visitors: 0, reg: {} };
    for (const b of list) for (const m in b.months) if (m >= a && m <= z) { const x = b.months[m]; ['in', 'out', 'new', 'services', 'attendance', 'visitors'].forEach((k, i) => { o[k] += x[i] || 0; }); for (const r in x[6]) o.reg[r] = (o.reg[r] || 0) + x[6][r]; }
    return o;
  }
  const REG = { baptism: 'Baptisms', dedication: 'Child dedications', communion: 'First communions', confirmation: 'Confirmations', marriage: 'Marriages', funeral: 'Funerals' };
  const KIND = { sunday: 'Sunday service or mass', week: 'Service during the week', prayer: 'Prayer', study: 'Bible study', special: 'Special service', other: 'Other service' };
  const PRJ = { building: 'Building', harvest: 'Harvest', appeal: 'Appeal', equipment: 'Equipment', other: 'Project' };
  function chart(weeks) {
    const v = weeks.map(w => w[1]), W = 340, H = 120, top = 8, base = H - 18, max = Math.max(1, ...v), w = W / weeks.length, bw = Math.min(18, w - 4), dm = d => esc(day(d, { day: 'numeric', month: 'short' }));
    const bars = weeks.map(([d], i) => {
      const h = v[i] > 0 ? Math.max(3, v[i] / max * (base - top)) : 0, x = i * w + (w - bw) / 2, y = base - h, r = Math.min(4, h);
      return `${h ? `<path class="b${picked === d ? ' on' : ''}" d="M${x} ${base}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${base}z"/>` : ''}${i % 3 === (weeks.length - 1) % 3 ? `<text x="${i === weeks.length - 1 ? W : i * w + w / 2}" y="${H - 4}" text-anchor="${i === weeks.length - 1 ? 'end' : 'middle'}">${dm(d)}</text>` : ''}<rect class="hit" data-d="${esc(d)}" x="${i * w}" y="0" width="${w}" height="${H}"/>`;
    }).join('');
    const p = weeks.find(x => x[0] === picked);
    return `<div class="card"><h2>${t('Money received each week')}</h2><p class="pick" aria-live="polite">${p ? `${t('week to {d}', { d: dm(p[0]) })}: <b>${money(p[1])}</b>` : `<span class="mute">${t('Touch a bar to see the week.')}</span>`}</p>
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('Money received each week')}"><line x1="0" x2="${W}" y1="${base}" y2="${base}"/>${bars}</svg>
    <details><summary>${t('Show as a list')}</summary><table>${weeks.map(([d, n]) => `<tr><td>${t('week to {d}', { d: dm(d) })}</td><td class="num">${money(n)}</td></tr>`).reverse().join('')}</table></details></div>`;
  }
  function show() {
    again = show;
    const head = `<header><div class="row"><h1>${esc(data ? data.name : 'Church Desk')}</h1><button id="lg" type="button" aria-label="${lang === 'fr' ? 'English' : 'Français'}">${lang === 'fr' ? 'EN' : 'FR'}</button><button id="rf" type="button" aria-label="${t('Refresh')}" ${loading ? 'disabled' : ''}>⟳</button></div></header>`;
    const foot = `<p class="foot"><button class="btn ghost" type="button" id="lk">${t('Lock')}</button>${isApp() ? '' : `<button class="btn ghost" type="button" id="in2">${t('Install on this phone')}</button>`}<button class="lang" type="button" id="fg">${t('Remove from this phone')}</button></p>`;
    const warn = m => `<p class="note" role="status">${t(m)}</p>`;
    let body;
    if (!data) body = problem ? warn(problem === 'offline' ? 'No internet. Check the connection and try again.' : 'This phone can no longer read the figures. If it lasts, link it again on the computer.') : `<p class="mute">${t('Waiting for the first figures…')}</p>`;
    else {
      const many = data.br.length > 1; if (branch !== '*' && !data.br.some(b => b.id === branch)) branch = '*';
      const list = branch === '*' ? data.br : data.br.filter(b => b.id === branch), [a, z] = range(period), s = total(list, a, z), age = Date.now() - sentAt, own = list.some(b => b.own) ? data.own : null;
      // "This month" is said only when it is true on this phone too: the last figures may be older.
      const now = ymd(new Date()), mon = m => esc(day(m + '-01', { month: 'long', year: 'numeric' }));
      const name = k => { const m = k === 'month' || k === 'last', old = m ? data.today.slice(0, 7) !== now.slice(0, 7) : data.today.slice(0, 4) !== now.slice(0, 4); return !old ? t(PER[k]) : m ? mon(range(k)[0]) : range(k)[0].slice(0, 4); };
      const hand = list.reduce((x, b) => x + (b.balance || 0), 0), many12 = a !== z, months = many12 ? Number(z.slice(5)) : 1;
      const inc = {}; if (own) for (const m in own.inc) if (m >= a && m <= z) for (const k in own.inc[m]) inc[k] = (inc[k] || 0) + own.inc[m][k];
      const incs = Object.entries(inc).filter(x => x[1]).sort((x, y) => y[1] - x[1]), regs = Object.keys(REG).filter(k => s.reg[k]);
      const row = (k, v, sm) => `<tr><td>${k}${sm ? `<small>${sm}</small>` : ''}</td><td class="num"><b>${v}</b></td></tr>`;
      const svc = (d, h, k) => `${t(KIND[k] || KIND.other)}<small>${esc(day(d))}${h ? ` · ${esc(h)}` : ''}</small>`;
      const time = new Date(sentAt).toLocaleString(loc(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      const seen = b => b.closed ? t('Closed') : b.own ? '' : b.at ? t('data of {t}', { t: new Date(b.at).toLocaleString(loc(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }) : t('nothing received yet');
      body = `<p class="when">${t('Last figures from the computer: {t} ({a})', { t: `<b>${esc(time)}</b>`, a: ago(age) })}</p>
      ${problem === 'offline' ? warn('No internet on this phone. These are the last figures it received.') : problem ? warn('This phone can no longer read the figures. If it lasts, link it again on the computer.') : data.paid === false ? warn('The Church Desk plan has ended. New figures come again when it is renewed.') : age > 65 * 60000 ? warn('The computer has not sent anything for more than an hour. It may be off or without internet.') : ''}
      ${isApp() || LS.get('chp-noinst') ? '' : `<div class="card" id="inst"><h2>${t('Install on this phone')}</h2><p class="mute">${t('Church Desk opens like an app, from its own icon. It uses almost no space.')}</p><div class="two"><button class="btn ghost" type="button" id="in0">${t('Not now')}</button><button class="btn" type="button" id="in1">${t('Install')}</button></div></div>`}
      ${many ? `<label class="sel">${t('Branch')}<select id="br"><option value="*">${t('All branches')}</option>${data.br.map(b => `<option value="${esc(b.id)}" ${branch === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>` : ''}
      <div class="tabs">${Object.keys(PER).map(k => `<button type="button" data-p="${k}" aria-pressed="${period === k}">${name(k)}</button>`).join('')}</div>
      <div class="card big"><span>${t('Money received')} · ${many12 ? a.slice(0, 4) : mon(a)}</span><b>${money(s.in)}</b>
        <div class="grid"><div><span>${t('Received minus expenses')}</span><b class="${s.in - s.out < 0 ? 'bad' : 'ok'}">${money(s.in - s.out)}</b></div><div><span>${t('Expenses')}</span><b>${money(s.out)}</b></div><div><span>${t('Money in hand now')}</span><b class="${hand < 0 ? 'bad' : ''}">${money(hand)}</b></div>${many12 ? `<div><span>${t('Received per month')}</span><b>${money(s.in / months)}</b></div>` : ''}</div></div>
      ${many && branch === '*' ? `<div class="card"><h2>${t('Branches')}</h2><table>${data.br.map(b => { const x = total([b], a, z), n = seen(b); return `<tr><td>${esc(b.name)}${n ? `<small>${esc(n)}</small>` : ''}</td><td class="num"><b>${money(x.in)}</b><small>${t('{n} people at services', { n: num(x.attendance) })}</small></td></tr>`; }).join('')}</table></div>` : ''}
      <div class="card"><h2>${t('Life of the church')}</h2><table>${row(t('Members now'), num(list.reduce((x, b) => x + (b.members || 0), 0)))}${row(t('New members'), num(s.new))}${row(t('Services counted'), num(s.services))}${s.services ? row(t('People per service'), num(Math.round(s.attendance / s.services))) : ''}${row(t('Visitors'), num(s.visitors))}</table></div>
      <div class="card"><h2>${t('Registers')}</h2>${regs.length ? `<table>${regs.map(k => row(t(REG[k]), num(s.reg[k]))).join('')}</table>` : `<p class="mute">${t('Nothing written in this period.')}</p>`}</div>
      ${!own ? '' : `${many && branch === '*' ? `<p class="when">${t('These figures are those of the church where the computer is, not of the branches.')}</p>` : ''}
      <div class="card"><h2>${t('What was received')}</h2>${incs.length ? `<table>${incs.map(([k, v]) => row(own.purposes[k] === '*projects' ? t('For the projects') : esc(own.purposes[k]), money(v))).join('')}</table>` : `<p class="mute">${t('Nothing received in this period.')}</p>`}</div>
      ${chart(own.weeks)}
      <div class="card"><h2>${t('Where the money is')}</h2><table>${row(t('Cash box'), money(own.money.cash))}${row(t('Mobile Money'), money(own.money.momo))}${row(t('Bank'), money(own.money.bank))}</table></div>
      <div class="card"><h2>${t('Still to do')}</h2><table>${row(t('Expenses to approve'), num(own.asked[0]), own.asked[0] ? money(own.asked[1]) : '')}${row(t('Approved, not yet paid'), num(own.toPay[0]), own.toPay[0] ? money(own.toPay[1]) : '')}${row(t('Collections not yet signed'), num(own.open))}${row(t('Last month closed'), own.closed ? mon(own.closed) : t('none'))}</table></div>
      ${own.projects.length ? `<div class="card"><h2>${t('Projects')}</h2><table>${own.projects.map(p => `<tr><td>${esc(p.name || `${t(PRJ[p.kind] || 'Project')} ${p.no}`)}</td><td class="num"><b>${money(p.in)}</b></td></tr><tr class="more"><td colspan="2"><small>${[p.goal ? t('{a} of {b}', { a: `${Math.floor(p.in / p.goal * 100)} %`, b: money(p.goal) }) : '', t('spent {n}', { n: money(p.out) }), p.left ? t('still promised {n}', { n: money(p.left) }) : ''].filter(Boolean).map(x => `<span>${x}</span>`).join(' · ')}</small></td></tr>`).join('')}</table></div>` : ''}
      ${own.partners ? `<div class="card"><h2>${t('Partnership')}</h2><table>${row(t('Active partners'), num(own.partners.n))}${row(t('Promised each month'), money(own.partners.month))}${row(t('Received this year'), money(own.partners.year))}${row(t('Still expected'), money(own.partners.left))}</table></div>` : ''}
      <div class="card"><h2>${t('The last services')}</h2>${own.last.length ? `<table>${own.last.map(([d, h, k, n, v]) => `<tr><td>${svc(d, h, k)}</td><td class="num"><b>${num(n)}</b>${v ? `<small>${v === 1 ? t('1 visitor') : t('{n} visitors', { n: num(v) })}</small>` : ''}</td></tr>`).join('')}</table>` : `<p class="mute">${t('No service counted yet.')}</p>`}</div>
      <div class="card"><h2>${t('Next services')}</h2>${own.next.length ? `<table>${own.next.map(([d, h, k]) => `<tr><td>${svc(d, h, k)}</td></tr>`).join('')}</table>` : `<p class="mute">${t('Nothing planned in the next 30 days.')}</p>`}</div>`}
      <p class="when">${t('Money in hand, what is still to do, the projects and the partnership are those of the last totals, whatever the period.')}</p><p class="when">🔒 ${t('Totals only. No name of a member, a giver or a partner is sent to this phone.')}</p>`;
    }
    const y = window.scrollY, open = !!$('details[open]'), tx = $('.tabs') ? $('.tabs').scrollLeft : 0; app.innerHTML = head + `<main>${body}${foot}</main>`; if (open && $('details')) $('details').open = true; if ($('.tabs')) $('.tabs').scrollLeft = tx; window.scrollTo(0, y);
    $('#lg').onclick = () => { swapLang(); show(); }; $('#rf').onclick = refresh; $('#lk').onclick = lockNow; $('#fg').onclick = () => forget(show);
    if ($('#in0')) $('#in0').onclick = () => { hideInstall(); show(); };
    for (const i of ['#in1', '#in2']) if ($(i)) $(i).onclick = () => install(show);
    if ($('#br')) $('#br').onchange = e => { branch = e.target.value; show(); };
    app.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { period = b.dataset.p; show(); }; });
    app.querySelectorAll('[data-d]').forEach(b => { const go = () => { if (picked !== b.dataset.d) { picked = b.dataset.d; show(); } }; b.onclick = go; });
  }
  function lockNow() { me = null; tok = null; data = null; picked = ''; problem = ''; askPin(); window.scrollTo(0, 0); }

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
    else if (LS.get('chp-box')) askPin(); else noLink();
  }
  window.addEventListener('hashchange', () => { if (readLink(location.hash)) { me = null; tok = null; data = null; start(); } });
  start();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
