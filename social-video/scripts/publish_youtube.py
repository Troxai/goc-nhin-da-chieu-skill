#!/usr/bin/env python3
"""YouTube upload (Shorts when vertical and < 3:00).
Usage: publish_youtube.py video.mp4 post.json [privacy] [publish_at_iso]
- privacy: public | unlisted | private (mặc định: public; nếu truyền publish_at_iso thì tự đặt private + publishAt để YouTube tự công khai đúng giờ)
- Needs <GNDC_SECRETS_DIR>/youtube_client.json and youtube_token.json (mặc định ~/goc-nhin/secrets)."""
import json, sys, os, socket, time
socket.setdefaulttimeout(600)
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SEC = os.environ.get('GNDC_SECRETS_DIR') or os.path.expanduser('~/goc-nhin/secrets')
SCOPES = ['https://www.googleapis.com/auth/youtube']
tok = os.path.join(SEC, 'youtube_token.json')
creds = Credentials.from_authorized_user_file(tok, SCOPES) if os.path.exists(tok) else None
if not creds or not creds.valid:
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
    else:
        creds = InstalledAppFlow.from_client_secrets_file(os.path.join(SEC, 'youtube_client.json'), SCOPES).run_local_server(port=0)
    os.makedirs(SEC, exist_ok=True)
    with open(tok, 'w', encoding='utf-8') as f:
        f.write(creds.to_json())
    try:
        os.chmod(tok, 0o600)
    except OSError:
        pass

video = sys.argv[1]
post = json.load(open(sys.argv[2], encoding='utf-8'))
privacy = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] else 'public'
publish_at = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] else ''

ytp = post.get('youtube', {})
status = {
    'privacyStatus': 'private' if publish_at else privacy,
    'selfDeclaredMadeForKids': False,
    'containsSyntheticMedia': bool(post.get('ai_label', False)),
}
if publish_at:
    status['publishAt'] = publish_at

body = {
    'snippet': {
        'tags': ytp.get('tags', [])[:15],
        'title': ytp.get('title', post.get('title', 'Góc Nhìn Đa Chiều'))[:100],
        'description': ytp.get('description', post.get('description', '') + '\n' + ' '.join(post.get('hashtags', []) + ['#Shorts']))[:5000],
        'categoryId': '25',
        'defaultLanguage': 'vi',
    },
    'status': status,
}

yt = build('youtube', 'v3', credentials=creds)
req = yt.videos().insert(part='snippet,status', body=body, media_body=MediaFileUpload(video, chunksize=8 * 1024 * 1024, resumable=True))
res = None
while res is None:
    for k in range(5):
        try:
            _, res = req.next_chunk()
            break
        except (TimeoutError, socket.timeout, ConnectionError) as e:
            print('retry chunk', k, e, file=sys.stderr)
            time.sleep(15)
    else:
        raise SystemExit('upload failed after retries')

thumb = os.path.join(os.path.dirname(os.path.abspath(video)), 'thumbnail.jpg')
thumb_ok = False
if os.path.exists(thumb):
    try:
        yt.thumbnails().set(videoId=res['id'], media_body=MediaFileUpload(thumb, mimetype='image/jpeg')).execute()
        thumb_ok = True
    except Exception as e:
        print('yt thumbnail warning:', e, file=sys.stderr)

print(json.dumps({'platform': 'youtube', 'id': res['id'], 'url': f"https://youtube.com/shorts/{res['id']}", 'privacy': status['privacyStatus'], 'publishAt': publish_at, 'thumbnail_uploaded': thumb_ok}))
