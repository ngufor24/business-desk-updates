#!/usr/bin/env python3
"""Puts the owner's phone page (folder docs/ of this repository) on Firebase Hosting:
https://hotel-desk-ceb5f.web.app/business/

GitHub Pages is not reachable on some mobile networks; Google's servers are.
Run it in Google Cloud Shell (https://shell.cloud.google.com), signed in with the Google account that owns the
Firebase project. It uses the sign-in of Cloud Shell, stores nothing, and touches only Firebase Hosting:
not the database, not its rules.

A publication replaces the whole site: when another product gets a phone page, add its folder to PAGES.
"""
import gzip, hashlib, json, os, subprocess, sys, urllib.error, urllib.request

PROJECT = SITE = 'hotel-desk-ceb5f'
SOURCE = os.environ.get('PHONE_SOURCE', 'https://raw.githubusercontent.com/ngufor24/business-desk-updates/main/docs/')
API = os.environ.get('PHONE_API', 'https://firebasehosting.googleapis.com/v1beta1')
PAGES = {'business': ['index.html', 'app.js', 'style.css', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-mask.png']}
CONFIG = {
    'redirects': [{'glob': '/', 'statusCode': 302, 'location': '/business/'}],
    'headers': [{'glob': '**', 'headers': {
        'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer'}}],
}


def stop(text):
    sys.exit('\nNOT PUBLISHED. ' + text + '\nSend a picture of this screen to Claude.')


def gcloud(*args):
    try:
        r = subprocess.run(['gcloud', *args], capture_output=True, text=True, stdin=subprocess.DEVNULL)
    except FileNotFoundError:
        stop('Run this in Google Cloud Shell (https://shell.cloud.google.com).')
    if r.returncode:
        stop('Google said:\n' + r.stderr.strip())
    return r.stdout.strip()


def call(method, url, body=None, kind='application/json'):
    data = body if isinstance(body, bytes) else None if body is None else json.dumps(body).encode()
    q = urllib.request.Request(url, data=data, method=method, headers={
        'Authorization': 'Bearer ' + TOKEN, 'X-Goog-User-Project': PROJECT, 'Content-Type': kind})
    try:
        with urllib.request.urlopen(q, timeout=60) as r:
            text = r.read()
    except urllib.error.HTTPError as e:
        stop(f'Google said ({e.code}):\n' + e.read().decode('utf-8', 'replace')[:600])
    except urllib.error.URLError as e:
        stop(f'No answer from Google: {e.reason}')
    return json.loads(text) if text.strip().startswith(b'{') else {}


print('1/4  Reading the page...', flush=True)
packed, paths = {}, {}
for folder, names in PAGES.items():
    for name in names:
        try:
            with urllib.request.urlopen(SOURCE + name, timeout=60) as r:
                z = gzip.compress(r.read(), 9, mtime=0)
        except urllib.error.URLError as e:
            stop(f'Could not read {name}: {e}')
        h = hashlib.sha256(z).hexdigest()
        packed[h], paths[f'/{folder}/{name}'] = z, h

print('2/4  Asking Google for permission (click "Authorize" if a window appears)...', flush=True)
gcloud('services', 'enable', 'firebasehosting.googleapis.com', '--project', PROJECT)
TOKEN = gcloud('auth', 'print-access-token')

print('3/4  Sending the page...', flush=True)
version = call('POST', f'{API}/sites/{SITE}/versions', {'config': CONFIG})['name']
want = call('POST', f'{API}/{version}:populateFiles', {'files': paths})
for h in want.get('uploadRequiredHashes', []):
    call('POST', f"{want['uploadUrl']}/{h}", packed[h], 'application/octet-stream')
call('PATCH', f'{API}/{version}?update_mask=status', {'status': 'FINALIZED'})

print('4/4  Putting it online...', flush=True)
call('POST', f'{API}/sites/{SITE}/releases?versionName={version}', {})
print(f'\nDONE. The page is online: https://{SITE}.web.app/business/')
