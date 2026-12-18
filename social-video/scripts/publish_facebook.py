#!/usr/bin/env python3
"""Facebook Page Reels via Graph API (Góc Nhìn Đa Chiều).
Usage: publish_facebook.py video.mp4 post.json [scheduled_unix_ts]
Reads FB_PAGE_ID / FB_PAGE_TOKEN / FB_API from env vars first, or ~/goc-nhin/secrets/facebook.env."""
import json, os, sys, time, requests

env_file = os.path.expanduser('~/goc-nhin/secrets/facebook.env')
file_env = dict(l.strip().split('=', 1) for l in open(env_file, encoding='utf-8') if '=' in l and not l.startswith('#')) if os.path.exists(env_file) else {}
PAGE = os.environ.get('FB_PAGE_ID') or file_env['FB_PAGE_ID']
TOKEN = os.environ.get('FB_PAGE_TOKEN') or file_env['FB_PAGE_TOKEN']
V = os.environ.get('FB_API') or file_env.get('FB_API', 'v21.0')

video = sys.argv[1]
if video.lower().endswith(('.jpg', '.jpeg', '.png')):
    target = sys.argv[2]
    vid = target if target.isdigit() else ''
    if not vid:
        reels = requests.get(f'https://graph.facebook.com/{V}/{PAGE}/video_reels', params={'fields': 'id,description', 'limit': 10, 'access_token': TOKEN}, timeout=30).json().get('data', [])
        for item in reels:
            if target.lower() in (item.get('description') or '').lower():
                vid = item['id']
                break
    if not vid:
        raise SystemExit(f'Reel not found for target: {target}')
    with open(video, 'rb') as tf:
        tr = requests.post(f'https://graph.facebook.com/{V}/{vid}/thumbnails', data={'is_preferred': 'true', 'access_token': TOKEN}, files={'source': ('thumbnail.jpg', tf, 'image/jpeg')}, timeout=60)
        tr.raise_for_status()
    print(json.dumps({'platform': 'facebook', 'id': vid, 'thumbnail_updated': True}))
    raise SystemExit(0)

post = json.load(open(sys.argv[2], encoding='utf-8'))
sched = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] else os.environ.get('FB_SCHEDULE_TIME', '').strip()

G = f'https://graph.facebook.com/{V}/{PAGE}/video_reels'
r = requests.post(G, data={'upload_phase': 'start', 'access_token': TOKEN}, timeout=60)
r.raise_for_status()
vid = r.json()['video_id']

size = os.path.getsize(video)
with open(video, 'rb') as f:
    u = requests.post(
        f'https://rupload.facebook.com/video-upload/{V}/{vid}',
        data=f,
        headers={'Authorization': f'OAuth {TOKEN}', 'offset': '0', 'file_size': str(size)},
        timeout=600,
    )
u.raise_for_status()

fb = post.get('facebook', {})
desc = fb.get('description', post.get('description', '') + '\n' + ' '.join(post.get('hashtags', [])))
finish_data = {
    'upload_phase': 'finish',
    'video_id': vid,
    'video_state': 'SCHEDULED' if sched else 'PUBLISHED',
    'description': desc,
    'title': fb.get('title', post.get('title', '')),
    'access_token': TOKEN,
}
if sched:
    finish_data['scheduled_publish_time'] = str(sched)

r = requests.post(G, data=finish_data, timeout=60)
r.raise_for_status()

s = {}
for _ in range(40):
    s = requests.get(f'https://graph.facebook.com/{V}/{vid}', params={'fields': 'status,permalink_url', 'access_token': TOKEN}, timeout=30).json()
    if s.get('status', {}).get('video_status') in ('ready', 'published', 'scheduled') or s.get('permalink_url'):
        break
    time.sleep(15)
p = s.get('permalink_url', '')
thumb = os.path.join(os.path.dirname(os.path.abspath(video)), 'thumbnail.jpg')
thumb_ok = False
if os.path.exists(thumb):
    try:
        with open(thumb, 'rb') as tf:
            tr = requests.post(
                f'https://graph.facebook.com/{V}/{vid}/thumbnails',
                data={'is_preferred': 'true', 'access_token': TOKEN},
                files={'source': ('thumbnail.jpg', tf, 'image/jpeg')},
                timeout=60,
            )
            thumb_ok = tr.ok
            if not tr.ok:
                print('fb thumbnail warning:', tr.status_code, tr.text, file=sys.stderr)
    except Exception as e:
        print('fb thumbnail error:', e, file=sys.stderr)
print(json.dumps({'platform': 'facebook', 'id': vid, 'scheduled': sched, 'thumbnail_uploaded': thumb_ok, 'url': ('https://facebook.com' + p) if p.startswith('/') else p}))
