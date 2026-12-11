# Generates bundled Arabic speech with espeak-ng (offline formant voice).
import json, subprocess, os, sys
m = json.load(open(sys.argv[1])); out = sys.argv[2]
def say(text, path):
    t = text
    if t.endswith('ة'): t = t[:-1] + 'ه'   # pausal form: taa marbuta read as "h" at a stop
    wav = '/tmp/tts/_t.wav'
    subprocess.run(['espeak-ng', '-v', 'ar', '-s', '105', '-p', '55', '-g', '4', '-w', wav, t], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af',
        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16,apad=pad_dur=0.08',
        '-ar', '24000', '-ac', '1', '-b:a', '48k', path], check=True)
SOUND = {'ا': 'أَ'}
for l in m['letters']:
    say(l['name'], f"{out}/letters/{l['id']}.mp3")
    s = SOUND.get(l['c'], l['c'] + 'َ')
    say(s, f"{out}/letters/{l['id']}-s.mp3")
for w in m['words']:
    say(w['ar'], f"{out}/words/{w['id']}.mp3")
print('ok')
