#!/usr/bin/env python3
"""Batch TTS cho Góc Nhìn Đa Chiều:
- Mặc định: VieNeu local
- Nếu đặt TTS_ENGINE=remote + TTS_URL=<http endpoint>: gọi dịch vụ TTS HTTP riêng
- Nếu đặt TTS_ENGINE=edge (hoặc chưa cài VieNeu trên Linux/Cloud): tự dùng edge-tts (vi-VN-NamMinhNeural)
Usage: tts_batch.py script.json out_dir [--voice "Thanh Bình"] [--style doc_truyen]
script.json: {"lines":[{"id":"n1","text_tts":"..."}, ...]} -> out_dir/<id>.wav + out_dir/timing.json"""
import json, os, sys, wave, contextlib, argparse, urllib.request, subprocess

ENGINE = os.environ.get('TTS_ENGINE', '').lower()
EDGE_VOICE = os.environ.get('EDGE_VOICE', 'vi-VN-NamMinhNeural')

ap = argparse.ArgumentParser()
ap.add_argument('script')
ap.add_argument('out')
ap.add_argument('--voice', default='Thanh Bình')
ap.add_argument('--style', default='doc_truyen')
ap.add_argument('--only', default='', help='comma ids to regenerate')
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
lines = json.load(open(a.script, encoding='utf-8'))['lines']
only = set(filter(None, a.only.split(',')))

class Remote:
    url = os.environ.get('TTS_URL', '')
    def infer(self, text, voice, style):
        req = urllib.request.Request(self.url, json.dumps({'text': text, 'voice': voice, 'style': style}).encode(), {'Content-Type': 'application/json'})
        return urllib.request.urlopen(req, timeout=300).read()
    def save(self, data, p):
        open(p, 'wb').write(data)

class EdgeTTS:
    def infer(self, text, voice, style):
        return text
    def save(self, text, p):
        mp3 = p + '.mp3'
        subprocess.run([sys.executable, '-m', 'edge_tts', '--voice', EDGE_VOICE, '--text', text, '--write-media', mp3], check=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '24000', '-sample_fmt', 's16', p], check=True)
        if os.path.exists(mp3):
            os.remove(mp3)

if ENGINE == 'remote':
    v = Remote()
elif ENGINE == 'edge':
    v = EdgeTTS()
else:
    try:
        from vieneu import Vieneu
        v = Vieneu()
    except ImportError:
        v = EdgeTTS()

timing = []
for L in lines:
    p = os.path.join(a.out, L['id'] + '.wav')
    if not only or L['id'] in only or not os.path.exists(p):
        v.save(v.infer(L['text_tts'], voice=a.voice, style=a.style), p)
    with contextlib.closing(wave.open(p)) as w:
        d = w.getnframes() / w.getframerate()
    timing.append({'id': L['id'], 'dur': round(d, 3)})
    print(L['id'], round(d, 2))

tot = sum(t['dur'] for t in timing)
json.dump({'lines': timing, 'total': round(tot, 2)}, open(os.path.join(a.out, 'timing.json'), 'w', encoding='utf-8'), indent=1)
print('TOTAL', round(tot, 1))
