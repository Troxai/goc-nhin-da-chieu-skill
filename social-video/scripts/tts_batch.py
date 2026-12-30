#!/usr/bin/env python3
"""Batch TTS cho Góc Nhìn Đa Chiều:
1. Ưu tiên API OpenAI-compatible nếu có VNTTS_API_KEY (VNTTS_BASE_URL mặc định https://tts.vutrongkhai.com/v1, model vieneu-tts, giọng Thanh Bình)
2. Nếu đặt TTS_ENGINE=remote + TTS_URL=<http endpoint>: gọi dịch vụ TTS HTTP riêng
3. Fallback: VieNeu local -> edge-tts (vi-VN-NamMinhNeural)
Usage: tts_batch.py script.json out_dir [--voice "Thanh Bình"] [--style doc_truyen]
script.json: {"lines":[{"id":"n1","text_tts":"..."}, ...]} -> out_dir/<id>.wav + out_dir/timing.json"""
import json, os, sys, wave, contextlib, argparse, urllib.request, subprocess

ENGINE = os.environ.get('TTS_ENGINE', '').lower()
EDGE_VOICE = os.environ.get('EDGE_VOICE', 'vi-VN-NamMinhNeural')
VNTTS_API_KEY = os.environ.get('VNTTS_API_KEY', '').strip()
VNTTS_BASE_URL = (os.environ.get('VNTTS_BASE_URL') or 'https://tts.vutrongkhai.com/v1').strip().rstrip('/')
VNTTS_MODEL = (os.environ.get('VNTTS_MODEL') or 'vieneu-tts').strip()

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

def to_pcm_wav(src_audio: str, out_wav: str) -> None:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src_audio, '-ac', '1', '-ar', '24000', '-sample_fmt', 's16', out_wav], check=True)
    if os.path.exists(src_audio) and src_audio != out_wav:
        os.remove(src_audio)

class EdgeTTS:
    def infer(self, text, voice, style):
        return text
    def save(self, text, p):
        import time
        mp3 = p + '.mp3'
        rate = os.environ.get('EDGE_RATE', '+18%')
        for attempt in range(6):
            try:
                if os.path.exists(mp3):
                    os.remove(mp3)
                subprocess.run([sys.executable, '-m', 'edge_tts', '--voice', EDGE_VOICE, f'--rate={rate}', '--text', text, '--write-media', mp3], check=True)
                if os.path.exists(mp3) and os.path.getsize(mp3) > 1000:
                    to_pcm_wav(mp3, p)
                    time.sleep(0.8)
                    return
                raise RuntimeError('edge-tts produced empty file')
            except Exception as e:
                print(f'[WARN] edge-tts attempt {attempt + 1} failed ({e})', file=sys.stderr)
                if attempt == 5:
                    raise
                time.sleep(2 + attempt * 2)

class VnttsAPI:
    def __init__(self):
        self.fallback = EdgeTTS()
        self.down = False
    def infer(self, text, voice, style):
        if self.down:
            return ('fallback', text)
        import time, urllib.error
        payload = json.dumps({
            'model': VNTTS_MODEL,
            'voice': voice,
            'input': text,
            'response_format': 'wav',
        }).encode('utf-8')
        req = urllib.request.Request(
            f'{VNTTS_BASE_URL}/audio/speech',
            data=payload,
            headers={
                'Authorization': f'Bearer {VNTTS_API_KEY}',
                'Content-Type': 'application/json',
                'User-Agent': 'gndc-tts/1.0',
            },
        )
        last_err = None
        for attempt in range(2):
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    return ('bytes', resp.read())
            except Exception as e:
                last_err = e
                print(f'[WARN] VNTTS API attempt {attempt + 1} failed ({e})', file=sys.stderr)
                if isinstance(e, urllib.error.HTTPError) and e.code in (502, 503, 530):
                    if attempt == 1:
                        print('[WARN] VNTTS origin appears down; switching remaining lines to edge-tts.', file=sys.stderr)
                        self.down = True
                if attempt == 0:
                    time.sleep(3)
        print(f'[WARN] VNTTS API failed ({last_err}), falling back to edge-tts...', file=sys.stderr)
        return ('fallback', text)
    def save(self, data, p):
        kind, payload = data
        if kind == 'fallback':
            self.fallback.save(payload, p)
            return
        raw = p + '.raw'
        open(raw, 'wb').write(payload)
        to_pcm_wav(raw, p)

class Remote:
    url = os.environ.get('TTS_URL', '')
    def infer(self, text, voice, style):
        req = urllib.request.Request(self.url, json.dumps({'text': text, 'voice': voice, 'style': style}).encode(), {'Content-Type': 'application/json'})
        return urllib.request.urlopen(req, timeout=300).read()
    def save(self, data, p):
        open(p, 'wb').write(data)

if VNTTS_API_KEY and ENGINE != 'edge':
    v = VnttsAPI()
elif ENGINE == 'remote':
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
