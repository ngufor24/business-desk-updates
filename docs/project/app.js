'use strict';
// Project Desk on the owner's phone: a read-only page. It shows TOTALS ONLY: the computer of the company never sends the name of
// a customer, a project, a place or a person (see figures.js of Project Desk). The totals come sealed with
// a key that is only in the link (after the "#", which a browser never sends) and then on this phone, locked by the PIN.
(() => {
  const API = 'AIzaSyCPG_Xa4UKuATlWyWAMBfhJUaRJN_pt8wo', PROJECT = 'hotel-desk-ceb5f';
  const DOCS = `projects/${PROJECT}/databases/(default)/documents`, DB = `https://firestore.googleapis.com/v1/${DOCS}`;
  const TRIES = 10, LOCK_MS = 3 * 60000, REFRESH_MS = 5 * 60000, ITER = 310000;
  if (window.top !== window.self) return;   // never inside another site

  // ---------- language ----------
  const FR = {
    'Your company on your phone': 'Votre entreprise sur votre téléphone',
    'On the computer, open Project Desk, then Administration → Results on the phone → Link a phone. Scan the square code with the camera of this phone.': "Sur l'ordinateur, ouvrez Project Desk, puis Administration → Résultats sur le téléphone → Lier un téléphone. Scannez le code carré avec l'appareil photo de ce téléphone.",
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
    'Open the Project Desk icon and paste the link.': "Ouvrez l'icône Project Desk et collez le lien.", 'Copy the link': 'Copier le lien', 'Link copied': 'Lien copié', 'Use it in the browser instead': 'Utiliser plutôt le navigateur',
    'Enter your PIN': 'Entrez votre code PIN', 'Open': 'Ouvrir', 'Wrong PIN. {n} tries left.': 'PIN incorrect. Il reste {n} essais.', 'Forgot the PIN?': 'PIN oublié ?',
    'Too many wrong PINs. This phone was cleared. Link it again on the computer.': "Trop de codes PIN incorrects. Ce téléphone a été effacé. Liez-le à nouveau sur l'ordinateur.",
    'Remove the company from this phone? To see it again, make a new link on the computer.': "Retirer l'entreprise de ce téléphone ? Pour la revoir, faites un nouveau lien sur l'ordinateur.",
    'Remove from this phone': 'Retirer de ce téléphone', 'Keep it': 'Garder', 'Lock': 'Verrouiller', 'Refresh': 'Actualiser',
    'This phone was removed on the computer. The figures were erased.': "Ce téléphone a été retiré sur l'ordinateur. Les chiffres ont été effacés.",
    'Waiting for the first figures…': 'En attente des premiers chiffres…',
    'Last figures from the computer: {t} ({a})': "Derniers chiffres de l'ordinateur : {t} ({a})", 'just now': "à l'instant", '{n} min ago': 'il y a {n} min', '{n} h ago': 'il y a {n} h', '{n} days ago': 'il y a {n} jours',
    'No internet on this phone. These are the last figures it received.': "Pas d'internet sur ce téléphone. Voici les derniers chiffres reçus.",
    'The computer has not sent anything for more than an hour. It may be off or without internet.': "L'ordinateur n'a rien envoyé depuis plus d'une heure. Il est peut-être éteint ou sans internet.",
    'The Project Desk plan has ended. New figures come again when it is renewed.': 'La formule Project Desk est terminée. Les nouveaux chiffres reviendront après le renouvellement.',
    'This phone can no longer read the figures. If it lasts, link it again on the computer.': "Ce téléphone ne peut plus lire les chiffres. Si cela dure, liez-le à nouveau sur l'ordinateur.",
    'Install on this phone': 'Installer sur ce téléphone', 'Project Desk opens like an app, from its own icon. It uses almost no space.': "Project Desk s'ouvre comme une application, avec sa propre icône. Elle ne prend presque pas de place.", 'Install': 'Installer', 'Not now': 'Plus tard', 'Back': 'Retour',
    'Touch the three dots ⋮ of the browser, at the top or at the bottom.': 'Touchez les trois points ⋮ du navigateur, en haut ou en bas.', 'Touch "Install app" or "Add to Home screen".': "Touchez « Installer l'application » ou « Ajouter à l'écran d'accueil ».", 'Open the Project Desk icon and type your PIN.': "Ouvrez l'icône Project Desk et tapez votre code PIN.",
    'If the icon is already on this phone, there is nothing to do.': "Si l'icône est déjà sur ce téléphone, il n'y a rien à faire.",
    'On an iPhone, the installed page must be linked once more.': "Sur iPhone, la page installée doit être liée encore une fois.", 'On the computer, make a new link and open it on this iPhone. It shows you the steps.': "Sur l'ordinateur, faites un nouveau lien et ouvrez-le sur cet iPhone. Il vous montre les étapes.",
    'Today': "Aujourd'hui", 'Yesterday': 'Hier', '7 days': '7 jours', 'This month': 'Ce mois', 'Last month': 'Mois dernier',
    'Money received': 'Argent reçu', 'Received minus money out': 'Reçu moins les sorties', 'Money out': "Sorties d'argent", 'Billed': 'Facturé', 'Other money put in': 'Autres apports',
    'Money received in the last 14 days': 'Argent reçu les 14 derniers jours', 'Touch a bar to see the day.': 'Touchez une barre pour voir le jour.', 'Show as a list': 'Voir en liste',
    'To watch now': 'À surveiller maintenant', 'Nothing to watch now.': 'Rien à surveiller maintenant.', 'Projects past their end date': 'Projets dont la date de fin est dépassée', 'Projects behind the plan': 'Projets en retard sur le planning', 'Projects over budget, or close to it': 'Projets au-dessus du budget, ou proches', 'Works not finished in time': 'Travaux non finis à temps', 'Problems on the sites': 'Problèmes sur les chantiers', 'Accidents not closed': 'Accidents non clos', 'Accidents to declare': 'Accidents à déclarer', 'Purchase requests to answer': "Demandes d'achat à traiter", 'Repair calls open': 'Demandes de dépannage ouvertes', 'Maintenance visits late': "Visites d'entretien en retard", 'Guarantees ending or ended': 'Garanties qui finissent ou finies',
    'Projects and sites': 'Projets et chantiers', 'Projects open now': 'Projets ouverts maintenant', 'Opened in this period': 'Ouverts pendant cette période', 'Handed over in this period': 'Livrés pendant cette période', 'People present': 'Personnes présentes', 'Days of work written': 'Journées de travail notées', 'Site reports': 'Rapports de chantier', 'Works in the next 7 days': 'Travaux des 7 prochains jours', 'Defects to correct': 'Réserves à lever',
    'Money now': 'Argent maintenant', 'Cash box': 'Caisse', 'Bank of the company': "Banque de l'entreprise",
    'Customers owe': 'Dû par les clients', 'of which late': 'dont en retard', 'Bills not paid in full': 'Factures pas entièrement payées', 'Still to be paid': 'Reste à encaisser', 'Amounts kept back until the end of the guarantee': "Retenues jusqu'à la fin de la garantie",
    'Money out by kind': "Sorties d'argent par nature", 'No money out in this period.': "Aucune sortie d'argent pendant cette période.", 'How customers paid': 'Comment les clients ont payé', 'Nothing received in this period.': 'Rien reçu pendant cette période.',
    'The money now, the projects open and what is owed are those of the last totals, whatever the period.': "L'argent maintenant, les projets ouverts et ce qui est dû sont ceux des derniers totaux, quelle que soit la période.",
    'Totals only. No customer, no project and no name is sent to this phone.': "Seulement des totaux. Aucun client, aucun projet et aucun nom ne sont envoyés à ce téléphone.",
    'Cash': 'Espèces', 'Bank transfer': 'Virement bancaire', 'Cheque': 'Chèque', 'Mobile money': 'Mobile money', 'Other': 'Autre',
    'Materials': 'Matériel', 'Workers': "Main-d'œuvre", 'Subcontractors': 'Sous-traitants', 'Machines and fuel': 'Machines et carburant', 'Transport': 'Transport', 'Permits and taxes': 'Permis et taxes', 'Food and lodging': 'Nourriture et logement', 'Other expenses': 'Autres dépenses', 'Rent': 'Loyer', 'Water, light and internet': 'Eau, électricité et internet', 'Office supplies': 'Fournitures de bureau', 'Bank charges': 'Frais bancaires', 'Salaries, daily pay and leave': 'Salaires, paie journalière et congés', 'Suppliers paid': 'Fournisseurs payés'
  };
  const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => localStorage.setItem(k, v), del: k => { try { localStorage.removeItem(k); } catch { } } };
  let lang = LS.get('pjp-lang') || (/^fr/i.test(navigator.language || '') ? 'fr' : 'en');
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
    LS.set('pjp-box', JSON.stringify({ salt: b64(me.salt), iter: me.iter, iv: b64(iv), ct: b64(ct) }));
  }
  async function openFigures(text) {
    const b = un64(text), k = await crypto.subtle.importKey('raw', un64(me.box.key), 'AES-GCM', false, ['decrypt']);
    const f = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: enc.encode(me.box.id) }, k, b.subarray(12))));
    // One company, no branches: the same shape as the pages of the other products.
    return { ...f, br: [{ id: 'own', own: true, name: f.here || f.name, days: f.days, pay: f.pay, kinds: f.kinds, now: f.now }, ...(f.br || []).map(b => ({ days: {}, pay: {}, kinds: {}, now: {}, ...b }))] };
  }
  const wipe = () => { ['pjp-box', 'pjp-last', 'pjp-tries'].forEach(LS.del); me = null; data = null; };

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
  let me = null, tok = null, data = null, sentAt = 0, problem = '', loading = false, period = 'day', picked = '', hiddenAt = 0;
  const phoneKind = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? 'Android' : 'Browser'; };
  const isApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const readLink = s => { const m = String(s || '').trim().match(/#p=([0-9a-f]{32})\.([A-Za-z0-9_-]{43})$/); return m ? { id: m[1], key: m[2], url: `${location.origin}${location.pathname}${m[0]}` } : null; };

  // ---------- install ----------
  // Android's browser hands over its own install window; without it (already refused, other browser) the steps are shown.
  let ask = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  window.addEventListener('appinstalled', () => { ask = null; hideInstall(); if (me && data) show(); });
  const hideInstall = () => { try { LS.set('pjp-noinst', '1'); } catch { } };
  async function install(back) {
    if (!ask) { installHelp(back); return; }
    const e = ask; ask = null;   // it can be used only once
    try { await e.prompt(); const c = await e.userChoice; if (c && c.outcome === 'accepted') { hideInstall(); if (me && data) show(); } } catch { installHelp(back); }
  }
  function installHelp(back) {
    again = () => installHelp(back); const ios = /iPhone|iPad/.test(phoneKind());
    screen(`<h1>${t('Install on this phone')}</h1>${ios ? `<p>${t('On an iPhone, the installed page must be linked once more.')} ${t('On the computer, make a new link and open it on this iPhone. It shows you the steps.')}</p>` : `<ol><li>${t('Touch the three dots ⋮ of the browser, at the top or at the bottom.')}</li><li>${t('Touch "Install app" or "Add to Home screen".')}</li><li>${t('Open the Project Desk icon and type your PIN.')}</li></ol><p>${t('If the icon is already on this phone, there is nothing to do.')}</p>`}<button class="btn" type="button" id="bk">${t('Back')}</button>`);
    $('#bk').onclick = back;
  }

  // ---------- screens before the figures ----------
  function screen(html) {
    app.innerHTML = `<div class="start"><img src="icon-192.png" alt="">${html}<p class="foot"><button class="lang" type="button">${lang === 'fr' ? 'English' : 'Français'}</button></p></div>`;
    $('.lang').onclick = () => { swapLang(); again(); };
  }
  function swapLang() { lang = lang === 'fr' ? 'en' : 'fr'; try { LS.set('pjp-lang', lang); } catch { } document.documentElement.lang = lang; }
  let again = () => { };
  function noLink(msg) {
    again = () => noLink(msg);
    screen(`<h1>${t('Your company on your phone')}</h1>${msg ? `<p class="note">${esc(t(msg))}</p>` : ''}<p>${t('On the computer, open Project Desk, then Administration → Results on the phone → Link a phone. Scan the square code with the camera of this phone.')}</p>
    <form><label>${t('Or paste the link here')}<input name="u" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><div class="err" role="alert"></div><button class="btn">${t('Continue')}</button></form>`);
    $('form').onsubmit = e => { e.preventDefault(); const l = readLink(e.target.u.value); if (!l) { $('.err').textContent = t('This link is not complete. Copy it again.'); return; } choosePin(l); };
  }
  function iosFirst(l) {
    again = () => iosFirst(l);
    screen(`<h1>${t('On an iPhone, do this first')}</h1><p>${t('Without this, the iPhone can forget the page after 7 days.')}</p><ol><li>${t('Touch "Copy the link" below.')}</li><li>${t('Touch Share, then "Add to Home Screen".')}</li><li>${t('Open the Project Desk icon and paste the link.')}</li></ol>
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
    LS.del('pjp-tries'); show();
  }
  function askPin(msg) {
    again = () => askPin(msg);
    screen(`<h1>${t('Enter your PIN')}</h1><form>${pinField('a', t('PIN (6 digits)'))}<div class="err" role="alert">${msg || ''}</div><button class="btn">${t('Open')}</button></form><p class="foot"><button class="lang" type="button" id="fg">${t('Forgot the PIN?')}</button></p>`);
    const f = $('form'); let busy = false;
    f.onsubmit = async e => {
      e.preventDefault(); if (busy) return; const pin = f.a.value; if (!/^\d{6}$/.test(pin)) { $('.err').textContent = t('The PIN has 6 digits.'); return; }
      busy = true; $('.btn').disabled = true;
      const used = Number(LS.get('pjp-tries') || 0) + 1; LS.set('pjp-tries', String(used));   // counted before the check
      try {
        const x = JSON.parse(LS.get('pjp-box')), salt = un64(x.salt), lock = await pinKey(pin, salt, x.iter);
        const box = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(x.iv) }, lock, un64(x.ct))));
        me = { salt, iter: x.iter, lock, box }; LS.del('pjp-tries');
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
    screen(`<h1>${t('Remove from this phone')}</h1><p>${t('Remove the company from this phone? To see it again, make a new link on the computer.')}</p><button class="btn" type="button" id="y">${t('Remove from this phone')}</button><button class="btn ghost" type="button" id="n">${t('Keep it')}</button>`);
    $('#y').onclick = () => { wipe(); tok = null; noLink(); }; $('#n').onclick = back;
  }

  // ---------- figures ----------
  // Kept on the phone exactly as received (still sealed), to be shown without internet.
  async function cached() { try { const x = JSON.parse(LS.get('pjp-last')); data = await openFigures(x.d); sentAt = x.at; } catch { data = null; sentAt = 0; } }
  async function load(first) {
    const f = (await req(`${DB}/bdphone/${me.box.id}`, null, await token())).fields || {};
    if (f.gone && f.gone.booleanValue) { if (first) throw Object.assign(new Error('gone'), { status: 403 }); wipe(); tok = null; noLink('This phone was removed on the computer. The figures were erased.'); return false; }
    const text = f.data.stringValue; data = await openFigures(text); sentAt = new Date(f.at.timestampValue).getTime();
    try { LS.set('pjp-last', JSON.stringify({ d: text, at: sentAt })); } catch { }
    return true;
  }
  async function refresh() {
    if (loading || !me) return; loading = true; const who = me; const b = $('#rf'); if (b) b.disabled = true;
    let stay = true;
    try { stay = await load(); problem = ''; } catch (e) { problem = e.offline ? 'offline' : 'refused'; }
    loading = false; if (stay && me === who) show();
  }
  // The order is the one of figures.js on the computer.
  const COSTS = ['Materials', 'Workers', 'Subcontractors', 'Machines and fuel', 'Transport', 'Permits and taxes', 'Food and lodging', 'Other expenses', 'Rent', 'Water, light and internet', 'Office supplies', 'Bank charges', 'Salaries, daily pay and leave', 'Suppliers paid'];
  const WAYS = { cash: 'Cash', bank: 'Bank transfer', cheque: 'Cheque', mobile: 'Mobile money' };
  const PER = { day: 'Today', prev: 'Yesterday', week: '7 days', month: 'This month', last: 'Last month' };
  function range(k) {
    const d = data.today, m0 = d.slice(0, 8) + '01';
    return k === 'day' ? [d, d] : k === 'prev' ? [add(d, -1), add(d, -1)] : k === 'week' ? [add(d, -6), d] : k === 'month' ? [m0, d] : [data.from, add(m0, -1)];
  }
  const sumDays = (list, a, b) => { const o = [0, 0, 0, 0, 0, 0, 0, 0]; for (const x of list) for (const d in x.days) if (d >= a && d <= b) for (let i = 0; i < 8; i++) o[i] += x.days[d][i] || 0; return o; };
  function chart(list) {
    const days = Array.from({ length: 14 }, (_, i) => add(data.today, i - 13)).filter(d => d >= data.from), v = days.map(d => sumDays(list, d, d)[0]);
    const W = 340, H = 120, top = 8, base = H - 18, max = Math.max(1, ...v), w = W / days.length, bw = Math.min(16, w - 4);
    const bars = days.map((d, i) => {
      const h = v[i] > 0 ? Math.max(3, v[i] / max * (base - top)) : 0, x = i * w + (w - bw) / 2, y = base - h, r = Math.min(4, h);
      return `${h ? `<path class="b${picked === d ? ' on' : ''}" d="M${x} ${base}V${y + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${base}z"/>` : ''}${i % 3 === (days.length - 1) % 3 ? `<text x="${i === days.length - 1 ? W : i * w + w / 2}" y="${H - 4}" text-anchor="${i === days.length - 1 ? 'end' : 'middle'}">${esc(day(d, { day: 'numeric', month: 'short' }))}</text>` : ''}<rect class="hit" data-d="${d}" x="${i * w}" y="0" width="${w}" height="${H}"/>`;
    }).join('');
    const pd = days.includes(picked) ? picked : '';
    return `<div class="card"><h2>${t('Money received in the last 14 days')}</h2><p class="pick" aria-live="polite">${pd ? `${esc(day(pd))}: <b>${money(v[days.indexOf(pd)])}</b>` : `<span class="mute">${t('Touch a bar to see the day.')}</span>`}</p>
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('Money received in the last 14 days')}"><line x1="0" x2="${W}" y1="${base}" y2="${base}"/>${bars}</svg>
    <details><summary>${t('Show as a list')}</summary><table>${days.map((d, i) => `<tr><td>${esc(day(d))}</td><td class="num">${money(v[i])}</td></tr>`).reverse().join('')}</table></details></div>`;
  }
  function show() {
    again = show;
    const head = `<header><div class="row"><h1>${esc(data ? data.name : 'Project Desk')}</h1><button id="lg" type="button" aria-label="${lang === 'fr' ? 'English' : 'Français'}">${lang === 'fr' ? 'EN' : 'FR'}</button><button id="rf" type="button" aria-label="${t('Refresh')}" ${loading ? 'disabled' : ''}>⟳</button></div></header>`;
    const foot = `<p class="foot"><button class="btn ghost" type="button" id="lk">${t('Lock')}</button>${isApp() ? '' : `<button class="btn ghost" type="button" id="in2">${t('Install on this phone')}</button>`}<button class="lang" type="button" id="fg">${t('Remove from this phone')}</button></p>`;
    const warn = m => `<p class="note" role="status">${t(m)}</p>`;
    let body;
    if (!data) body = problem ? warn(problem === 'offline' ? 'No internet. Check the connection and try again.' : 'This phone can no longer read the figures. If it lasts, link it again on the computer.') : `<p class="mute">${t('Waiting for the first figures…')}</p>`;
    else {
      const list = data.br, [a, z] = range(period), s = sumDays(list, a, z), one = a === z, age = Date.now() - sentAt, res = s[0] - s[1], q = list[0].now || {};
      // "Today" and "Yesterday" are said only when they are true on this phone too: the last figures may be older.
      const now = ymd(new Date()), names = { ...PER }; const fresh = data.today === now;
      const name = k => !fresh && (k === 'day' || k === 'prev') ? esc(day(range(k)[0])) : !fresh && data.today.slice(0, 7) !== now.slice(0, 7) && (k === 'month' || k === 'last') ? esc(day(range(k)[0], { month: 'long' })) : t(names[k]);
      const add2 = key => { const o = {}; for (const b of list) for (const d in b[key]) if (d >= a && d <= z) for (const m in b[key][d]) o[m] = (o[m] || 0) + b[key][d][m]; return Object.entries(o).filter(x => x[1]).sort((x, y) => y[1] - x[1]); }, pays = add2('pay'), kinds = add2('kinds');
      const look = [['Accidents to declare', q.declare], ['Accidents not closed', q.accidents], ['Problems on the sites', q.problems], ['Projects past their end date', q.over], ['Projects behind the plan', q.behind], ['Projects over budget, or close to it', q.risk], ['Works not finished in time', q.lateW], ['Purchase requests to answer', q.reqs], ['Repair calls open', q.calls], ['Maintenance visits late', q.visits], ['Guarantees ending or ended', q.guar]].filter(x => x[1]);
      const line = (k, v, c) => `<tr><td>${t(k)}</td><td class="num"><b class="${c || ''}">${v}</b></td></tr>`, none = `<p class="mute">${t('Nothing received in this period.')}</p>`;
      const time = new Date(sentAt).toLocaleString(loc(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      body = `<p class="when">${t('Last figures from the computer: {t} ({a})', { t: `<b>${esc(time)}</b>`, a: ago(age) })}</p>
      ${problem === 'offline' ? warn('No internet on this phone. These are the last figures it received.') : problem ? warn('This phone can no longer read the figures. If it lasts, link it again on the computer.') : data.paid === false ? warn('The Project Desk plan has ended. New figures come again when it is renewed.') : age > 65 * 60000 ? warn('The computer has not sent anything for more than an hour. It may be off or without internet.') : ''}
      ${isApp() || LS.get('pjp-noinst') ? '' : `<div class="card" id="inst"><h2>${t('Install on this phone')}</h2><p class="mute">${t('Project Desk opens like an app, from its own icon. It uses almost no space.')}</p><div class="two"><button class="btn ghost" type="button" id="in0">${t('Not now')}</button><button class="btn" type="button" id="in1">${t('Install')}</button></div></div>`}
      <div class="tabs">${Object.keys(PER).map(k => `<button type="button" data-p="${k}" aria-pressed="${period === k}">${name(k)}</button>`).join('')}</div>
      <div class="card big"><span>${t('Money received')} · ${esc(one ? day(a) : `${day(a, { day: 'numeric', month: 'short' })} – ${day(z, { day: 'numeric', month: 'short' })}`)}</span><b>${money(s[0])}</b>
        <div class="grid"><div><span>${t('Money out')}</span><b>${money(s[1])}</b></div><div><span>${t('Received minus money out')}</span><b class="${res < 0 ? 'bad' : 'ok'}">${money(res)}</b></div><div><span>${t('Billed')}</span><b>${money(s[2])}</b></div>${s[3] ? `<div><span>${t('Other money put in')}</span><b>${money(s[3])}</b></div>` : ''}</div></div>
      <div class="card"><h2>${t('To watch now')}</h2>${look.length ? `<table>${look.map(([k, v]) => line(k, num(v), 'bad')).join('')}</table>` : `<p class="mute">✓ ${t('Nothing to watch now.')}</p>`}</div>
      <div class="card"><h2>${t('Projects and sites')}</h2><table>${line('Projects open now', num(q.open))}${line('Opened in this period', num(s[6]))}${line('Handed over in this period', num(s[7]))}${line(one ? 'People present' : 'Days of work written', num(s[4]))}${line('Site reports', num(s[5]))}${line('Works in the next 7 days', num(q.week))}${line('Defects to correct', num(q.defects))}</table></div>
      ${chart(list)}
      <div class="card"><h2>${t('Money now')}</h2><table>${line('Cash box', money(q.cash), q.cash < 0 ? 'bad' : '')}${line('Bank of the company', money(q.bank), q.bank < 0 ? 'bad' : '')}${line('Mobile money', money(q.mobile), q.mobile < 0 ? 'bad' : '')}</table></div>
      <div class="card"><h2>${t('Still to be paid')}</h2><table>${line('Customers owe', money(q.owed))}${q.late ? line('of which late', money(q.late), 'bad') : ''}${line('Bills not paid in full', num(q.owedN))}${q.kept ? line('Amounts kept back until the end of the guarantee', money(q.kept)) : ''}</table></div>
      <div class="card"><h2>${t('Money out by kind')}</h2>${kinds.length ? `<table>${kinds.map(([k, v]) => line(COSTS[k] || 'Other', money(v))).join('')}</table>` : `<p class="mute">${t('No money out in this period.')}</p>`}</div>
      <div class="card"><h2>${t('How customers paid')}</h2>${pays.length ? `<table>${pays.map(([m, v]) => line(WAYS[m] || 'Other', money(v), v < 0 ? 'bad' : '')).join('')}</table>` : none}</div>
      <p class="when">${t('The money now, the projects open and what is owed are those of the last totals, whatever the period.')}</p><p class="when">🔒 ${t('Totals only. No customer, no project and no name is sent to this phone.')}</p>`;
    }
    const y = window.scrollY, open = !!$('details[open]'), tx = $('.tabs') ? $('.tabs').scrollLeft : 0; app.innerHTML = head + `<main>${body}${foot}</main>`; if (open && $('details')) $('details').open = true; if ($('.tabs')) $('.tabs').scrollLeft = tx; window.scrollTo(0, y);
    $('#lg').onclick = () => { swapLang(); show(); }; $('#rf').onclick = refresh; $('#lk').onclick = lockNow; $('#fg').onclick = () => forget(show);
    if ($('#in0')) $('#in0').onclick = () => { hideInstall(); show(); };
    for (const i of ['#in1', '#in2']) if ($(i)) $(i).onclick = () => install(show);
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
    else if (LS.get('pjp-box')) askPin(); else noLink();
  }
  window.addEventListener('hashchange', () => { if (readLink(location.hash)) { me = null; tok = null; data = null; start(); } });
  start();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
