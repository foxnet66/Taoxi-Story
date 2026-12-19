"""Taoxi original score. Python with numpy, scipy and ffmpeg, run at the project root.
Notation: in G, 1=G4, 2=A4, 3=B4, 5=D5, 6=E5. Each slot an eighth,
. sustains, - rests. Lower: D4 and E4 represented by v and w.
"""
import numpy as np, scipy.signal as sig, subprocess, sys
from pathlib import Path
S=32000
pi=np.pi
rng=np.random.default_rng(779)
r=rng.uniform
def wave(n): return np.arange(round(n*S))/S
def filt(x,hz,kind='lowpass'):return sig.sosfilt(sig.butter(2,hz,kind,fs=S,output='sos'),x)
def noise(t): return rng.standard_normal(t.size)
def ramp(t,dt):return np.clip(t/dt,0,1)**1.3
def cycle(f):return np.cumsum(f)*2*pi/S
def hz(m):return 440*2**((m-69)/12)
def voice(inst,m,n):
 f=hz(m+r(-.035,.035))
 if inst in ['flute','xiao']:
  t=wave(n+.28);low=inst=='xiao'
  breath=filt(filt(noise(t),3800),650,'highpass')
  vibr=np.sin(2*pi*(r(4.45,5.1)*t+.12*t*t)+r(0,6.28))*ramp(t,.44)
  bends=1-.028*np.exp(-t/.032)+vibr*.0034-.008*ramp(t-n+.085,.23)
  a=cycle(f*bends)
  env=(1-np.exp(-t/(.038 if low else .024)))*np.exp(-np.maximum(0,t-n+.055)*19)
  color=(.87+.08*np.sin(t*9)+.05*vibr)*np.sin(a)+(.18 if low else .109)*np.sin(2*a+.3)+.064*np.sin(3*a)+.02*np.sin(4*a)
  return env*(color+breath*(.05+.17*np.exp(-t/.07)))*.69
 if inst=='silk':
  t=wave(n+1.3); y=0
  for cents in [-.064,0,.065]:
   a=cycle(hz(m+cents)*(1+.0019*np.sin(r(21,29)*t+r(0,6.28))))+r(0,6.28)
   y=y+.29*np.sin(a)+.063*np.sin(2*a)+.028*np.sin(3*a)+.013*np.sin(a*4)
  return y*ramp(t,.52)*(.8+.18*np.cos(t*3.4))*np.exp(-np.maximum(0,t-n+.24)*4)
 if inst=='wood':
  t=wave(.19)
  return np.exp(-42*t)*(np.sin(2*pi*f*t)+.18*np.sin(2*pi*2.53*f*t)+filt(noise(t),2400)*.83)
 # A paired string, with stretch tuning, brighter attack, two independently fading courses.
 bright=inst=='qin'; felt=inst=='felt'; bell=inst=='bell'; bass=inst=='bass'
 t=wave(min(n+(1.28 if bell else .66),5.2))
 coefs=([1,.31,.11,.15,.043,.056,.088,.025,.03] if bright else
        [1,.057,.14,.024] if bell else [1,.41,.128,.047,.024] if bass else [1,.26,.081,.023,.015,.012])
 bend=(.011 if bright else .004)*(1-np.exp(-t*19))/19
 if bright and n>1.15 and r()<.48:
  bend+=np.cumsum(.013*np.exp(-((t-.49)/.133)**2)+.0022*np.sin(t*26)*ramp(t,.48))/S
 a=2*pi*f*(t+bend);y=0
 damp=(.88 if bell else 1.39 if bright else 1.27 if felt else 1.65)*(f/380)**.24
 for i,c in enumerate(coefs,1):
  ratio=[1,2.002,3.995,5.417][i-1] if bell else i*(1+(.000084 if bright else .000145)*i*i)
  p=a*ratio
  y=y+c*np.exp(-damp*t*(1+(i-1)*.6))*(np.sin(p)+.49*np.sin(p*1.00147+.15*i))*.68
 y+=filt(noise(t),3400 if bright else 870)*np.exp(-t*76)*(.11 if bright else .073)
 return y*ramp(t,.003 if bright else .009)*np.exp(-np.maximum(0,t-n)*(4.5 if bell else 8.3))
# Root, four notes spread across the middle register
chords=dict(G=[43,50,55,59,62],D=[38,45,54,57,62],E=[40,47,52,55,59],C=[36,43,52,55,62],
            A=[45,52,55,60,64],B=[35,42,50,54,59],S=[38,45,52,55,57],F=[42,50,54,57,62],
            H=[47,50,55,59,62],J=[43,50,57,59,64],L=[40,48,52,55,60])
pitch=dict(zip('vw123456789a',[62,64,67,69,71,72,74,76,78,79,81,83]))
songs={}
songs['breeze']=(76,8,[
 ('GDEC', '1..23.5. 2...-vw. 1.3.2.1. w...--v.'),
 ('HBAG', 'w1235..3 2.3.2.v. w.1.2..w 1.....--'),
 ('CDEB', '3.5.6..5 2..3--v. 1.2.3.5. 3...2...'),
 ('CASG','w.1.6.5. 3..21.w. v..w2..3 1.....--'),
 ('EBCG','6..5-3.2 3.2.v... 1.3.5.6. 5....32.'),
 ('ALSD', '1..2w..1 3.5.6..8 5..32..1 2....-v.'),
 ('GFEC', '1..23.5. 2...5.6. 8..65.3. 1..23...'),
 ('HACG', '5.3.2.v. w..12.w. 1..3w.2. 1....---')])
songs['lantern']=(61,8,[
 ('ECGB','w...-v1. 3....-2. 1..2v... ----v...'),
 ('CAGE','w.1..-3. 2...1..w v....-2. w.....--'),
 ('ELGD','3..5-6.. 5...3.1. 2.3.5... 2.....--'),
 ('ACBE','1..2w..1 3.....5. 3..2v.3. w.....--'),
 ('CHAS','--1.3.6. 5.....3. w..12.1. v....-v.'),
 ('GCBE','1..2-3.. w...1..w v..32.v. w.....--')])
songs['brook']=(58,6,[
 ('GJCG','v.1-2. 3..-5. 6.53.1 2..1..'),
 ('EASD','w.1.3. 2..w.1 v..12. 2..---'),
 ('CHAE','3..5.6 5.32.. 1.2w.. 3..-v.'),
 ('CBAG','1..3.5 3..2.v w.12.w 1...--'),
 ('EBCD','6..-5. 3.2v.. w.1.3. 2..-5.'),
 ('JCSA','8.65.3 1..3.. 2..v.1 w...--'),
 ('GHCE','-v1-2. 3..5.. 6.53.1 3..2..'),
 ('ACSG','1..w.2 3.1-w. v.12.. 1...--')])
songs['tea']=(82,6,[
 ('CGAD','3.1.w. v..-1. 2.1..w v...--'),
 ('EHCG','w.1.3. 5..32. 1.w.1. v...--'),
 ('CHAE','6...5. 3.2.v. 1..2w. 3...--'),
 ('LGSD','1.3..5 3..2.1 2.v..1 2...--'),
 ('CHAE','3.1.w. v..-1. 2.3.5. 6..53.'),
 ('CAGC','1..23. w..1.2 v.1.3. 1...--')])
def render(name):
 bpm,slots,parts=songs[name]
 day=name=='breeze';night=name=='lantern';river=name=='brook';tea=name=='tea'
 half=60/bpm/(3 if river else 2)
 bars=[(c,p) for ch,part in parts for c,p in zip(ch,part.split(),strict=True)]
 assert all(len(p)==slots for c,p in bars),[(c,p) for c,p in bars if len(p)!=slots]
 lengths=np.array([half*slots*(1+.016*np.cos(i*2)+(.049 if i%8==7 else 0)) for i in range(len(bars))])
 times=np.r_[0,np.cumsum(lengths)]
 N=round(times[-1]*S);buf=np.zeros((2,N+6*S),dtype=np.float32)
 def add(y,start,amp,pan):
  pos=round((start+.028)*S);y*=amp
  for ear,v in enumerate([-1,1]):
   j=pos+int(9*max(0,-v*pan));buf[ear,j:j+y.size]+=y*np.sqrt((1+v*pan)*.5)
 for i,(ch,melody) in enumerate(bars):
  h=lengths[i]/slots;notes=chords[ch]
  def play(inst,n,pos,dur,gain,pan=0):
   add(voice(inst,n,h*dur),times[i]+h*pos+r(-.012,.014),gain*r(.895,1.06),pan)
  stage=i//4
  solo=(['qin','flute','flute','qin','flute','flute','qin','flute'] if day else
        ['felt','xiao','xiao','qin','xiao','felt'] if night else
        ['qin','qin','flute','flute','felt','flute','qin','qin'] if river else
        ['felt','qin','flute','flute','qin','felt'])[stage]
  pan={'qin':-.2,'flute':.16,'xiao':.12,'felt':-.07}[solo]
  for j,s in enumerate(melody):
   if s not in pitch:continue
   stop=j+1
   while stop<slots and melody[stop]=='.':stop+=1
   length=stop-j
   key=pitch[s]-(12 if (night or tea) and solo!='flute' else 0)
   blown=solo in ('flute','xiao')
   gain=(.62 if blown else .71)*(.83 if length==1 else 1)*(.92 if key>=74 else 1)
   if blown and key>=69 and length>=3 and (i%4==0 or i%4==2):
    play(solo,key-2,j,.245,.34,pan);j+=.218;length-=.218
   play(solo,key,j,length*(.93 if blown else 1.35),gain,pan)
   if (stage in (2,4,6) and j==0 and length>=2 and not night):
    play('bell',key+12,j+.032,3,.097,.42)
  play('bass',notes[0],0,slots*.84,.51,0)
  if day and i%4<3:play('bass',notes[1],4,3,.26,.015)
  if i%8 not in (0,7) or night:
   for u in [2,3,4]:
    play('silk',notes[u],(u-2)*.15,slots-.25,.137 if not river else .094,(-1 if u==3 else 1)*.5)
  # Four genuinely different metres and answering figures.
  if day:
   line=[[(0,1),(1,2),(2,3),(4,4),(5.5,2),(7,3)],[(0,2),(2,4),(3,3),(5,2),(6,1)],[(0,1),(.95,3),(3,4),(4,2),(6,3)],[(0,2),(.12,3),(.24,4),(5,1),(6,2),(7,3)]][i%4]
  if night:line=[[(0,1),(2,2),(5,4)],[(1,2),(3,3),(6,4),(7,3)],[(0,2),(.23,3),(.4,4),(5,1),(7,2)],[(0,1),(2,3),(4,4)]][i%4]
  if river:line=[[(0,1),(2,3),(3,4),(5,2)],[(0,2),(1,3),(3,4),(4,3),(5,1)],[(0,1),(2,2),(3,3),(4,4)],[(0,1),(1,2),(2,3),(3,4)]][i%4]
  if tea:line=[(0,1),(2,2),(2.07,3),(4,3),(4.06,4)] if i%2==0 else [(0,2),(2,3),(3,2),(4,1)]
  for pos,k in line:
   if i%8==7 and pos>=4:continue
   play('felt' if solo=='qin' or tea else 'qin',notes[k],pos,r(1.5,3.3),.25 if k<4 else .20,.34 if k%2 else -.42)
  if (river or tea) and 7<i<len(bars)-4 and i%4<3:
   play('wood',72 if river else 66,3 if river else 4,.3,.082,.4)
  if i%8==7 and i<len(bars)-1:
   for j,k in enumerate([1,2,3,4]):play('qin',notes[k]+12,slots-1.38+j*.265,3,.133+j*.02,-.54)
 # Fold the tail into the first bar so every return has a natural decay.
 buf[:,:6*S]+=buf[:,N:];mix=buf[:,:N].copy()
 for ear in range(2):
  t=wave(2.75);imp=filt(noise(t),4350)*np.exp(-3.22*t)*ramp(t,.06)
  imp/=np.linalg.norm(imp)
  for delay in [.039,.073,.114,.158,.239]:imp[int((delay+r(-.009,.009))*S)]+=.27
  wet=sig.oaconvolve(np.roll(mix[ear]*.78+mix[1-ear]*.22,680),imp)
  wet[:len(wet)-N]+=wet[N:]
  mix[ear]+=wet[:N]*(.29 if night else .224)
  mix[ear]=filt(mix[ear],50,'highpass')
 # Brook murmur, sporadic small droplets, birds in the garden.
 if river:
  for ear in range(2):
   for k in range(9):
    t=wave(N/S); b=340+385*k
    mix[ear]+=.021*filt(filt(noise(t),b+220),b,'highpass')*(.7+.28*np.sin(t*r(.53,2.9)+k))
   for j in range(280):
    t=wave(.114); p=int(r(0,N-len(t)))
    mix[ear,p:p+len(t)]+=r(.009,.042)*np.sin(cycle(r(580,2700)*(1+.38*ramp(t,.068))))*ramp(t,.005)*np.exp(-44*t)
 if day:
  for k in [2.1,19.2,49.65,80.15]:
   for j in range(int(r(2,5))):
    t=wave(r(.1,.24));p=round((k+j*.29)*S);x=t/t[-1]
    chirp=np.sin(cycle(r(2400,3200)+640*np.sin(4.2*x)+68*np.sin(41*x)))*np.sin(pi*x)**2
    for ear in range(2):mix[ear,p:p+len(t)]+=chirp*r(.011,.032)
 mix*=.122/np.sqrt(np.mean(mix**2))
 mix=np.tanh(mix*1.06)*.89
 for row in mix:row[:196]*=np.linspace(0,1,196);row[-196:]*=np.linspace(1,0,196)
 print(name,round(N/S,2),'s, peak',round(abs(mix).max(),3),flush=True)
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','96k','dist/music/'+name+'.mp3'],input=mix.T.astype('<f4').tobytes(),check=True)
if __name__=='__main__':
 Path('dist/music').mkdir(exist_ok=True,parents=True)
 for name in sys.argv[1:] or songs:render(name)
