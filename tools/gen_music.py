# Procedurally generated, royalty-free quiz music and sound effects.
import numpy as np, subprocess, sys
SR = 44100; out = sys.argv[1]
def note(f, d, kind='saw', vol=0.3, atk=0.005, rel=0.05):
    t = np.arange(int(SR*d))/SR
    if kind == 'saw': w = sum(np.sin(2*np.pi*f*k*t)/k for k in range(1, 8))*0.6
    elif kind == 'sq': w = sum(np.sin(2*np.pi*f*k*t)/k for k in range(1, 9, 2))
    elif kind == 'tri': w = sum(((-1)**((k-1)//2))*np.sin(2*np.pi*f*k*t)/k**2 for k in range(1, 9, 2))
    else: w = np.sin(2*np.pi*f*t)
    env = np.minimum(1, t/atk) * np.minimum(1, np.maximum(0, (d-t))/rel)
    return w*env*vol
def kick(d=0.25):
    t = np.arange(int(SR*d))/SR; f = 120*np.exp(-t*25)+45
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*12)*0.9
def hat(d=0.05, vol=0.12):
    t = np.arange(int(SR*d))/SR; n = np.random.default_rng(1).standard_normal(len(t))
    n = np.diff(n, prepend=0)
    return n*np.exp(-t*80)*vol
def mix(buf, s, at):
    i = int(at*SR); e = min(len(buf), i+len(s)); buf[i:e] += s[:e-i]
def hz(n): return 440*2**((n-69)/12)
def write(buf, name, loop=False):
    buf = buf/np.max(np.abs(buf))*0.85
    raw = (buf*32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-',
        '-b:a','96k',f'{out}/{name}.mp3'], input=raw, check=True)

# Tense loop: 150 bpm, 8 bars, A minor with chromatic climbing stabs.
bpm = 150; beat = 60/bpm; bars = 8; L = bars*4*beat
buf = np.zeros(int(SR*L))
bass_roots = [45, 45, 46, 46, 45, 45, 47, 48]       # A A Bb Bb A A B C (rising tension)
for b in range(bars):
    r = bass_roots[b]
    for e in range(8):
        n = r if e % 2 == 0 else r+12
        mix(buf, note(hz(n), beat/2*0.9, 'saw', 0.22, rel=0.03), (b*4)*beat + e*beat/2)
    for q in range(4):
        mix(buf, kick(), (b*4+q)*beat)
        if q in (1, 3): mix(buf, hat(0.12, 0.25), (b*4+q)*beat)   # snare-ish
    for s in range(16):
        mix(buf, hat(), (b*4)*beat + s*beat/4)
    # pulsing stabs on the off-beats
    chord = [r+24, r+27, r+31] if b < 6 else [r+24, r+27, r+30]
    for q in range(4):
        for n in chord: mix(buf, note(hz(n), beat*0.25, 'sq', 0.05), (b*4+q)*beat + beat/2)
# ticking clock melody accent on top (high pings every beat, last 2 bars faster)
for k in range(bars*4):
    mix(buf, note(hz(93), 0.04, 'sine', 0.12), k*beat)
for k in range(16):
    mix(buf, note(hz(96), 0.035, 'sine', 0.1), 6*4*beat + k*beat/2)
write(buf, 'quiz-loop', loop=True)

def seq(notes, d, kind='tri', vol=0.4):
    b = np.zeros(int(SR*(d*len(notes)+0.4)))
    for i, n in enumerate(notes): mix(b, note(hz(n), d*1.6, kind, vol, rel=d), i*d)
    return b
write(seq([72, 76, 79, 84], 0.07), 'correct')
write(seq([52, 49], 0.16, 'sq', 0.3), 'wrong')
write(seq([60, 64, 67, 72, 67, 72, 76, 79, 84], 0.11), 'fanfare')
write(note(hz(81), 0.12, 'sine', 0.5), 'beep')
write(note(hz(88), 0.35, 'sine', 0.5, rel=0.2), 'go')
print('ok')
