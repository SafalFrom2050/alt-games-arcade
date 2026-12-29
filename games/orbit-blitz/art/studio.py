"""Create the editable league, architectural set and championship ball."""
from forge import *
from faces import eyes_and_smile,crest
navy='16183e';ink='*0f1232';pearl='faffff';ice='bde3fa';onyx='27234e';gold='*ffb22e';lime='!f9ff6e';red='ff4057'
rig=[['pelvis',-1,0,0,0],['spine',0,0,.76,0],['head',1,0,1.43,0]]
for key,parent,x,y,z in [('shoulder',1,.32,1.28,0),('elbow',3,.44,.955,0),('hip',0,.168,.75,0),('knee',7,.182,.445,.022),('heel',9,.19,.155,0)]:
 for j,s in enumerate([-1,1]):rig.append([key+('L' if j==0 else 'R'),parent+(j if parent!=0 and parent!=1 else 0),x*s,y,z])
rig.extend([['crest',2,0,2.08,-.06],['eyes',2,0,1.88,.49],['tail',1,0,.82,-.19],['smile',2,0,1.676,.49],['lids',2,0,1.887,.484]])
model('Flight suit',rig)
joint(0)
bulb(navy,(0,.79,0),(.326,.219,.224),14)
joint(1)
loft('kit',[(0,.76,0,.27,.199),(0,.85,0,.295,.211),(0,1,0,.274,.204),(0,1.21,0,.354,.238),(0,1.31,0,.34,.21),(0,1.43,0,.199,.146)],16)
ring(navy,(0,.86,0),.27,.203,.044,18,'y')
ring('trim',(0,.928,0),.274,.202,.029,16,'y')
ring(pearl,(0,1.39,0),.252,.17,.062,16,'y')
for s in [-1,1]:
 # Recessed shoulder seams and a bold bolt that stays readable in motion.
 rope('trim',[(.316*s,1.263,.066),(.287*s,1.2,.108),(.228*s,1.097,.134),(.184*s,.972,.154)],[.029,.03,.023,.013])
 bulb(navy,(0,1.176,.229*s),(.153,.179,.027),13,7,p=.977)
 q=[(-.026,1.306),(.087,1.306),(.013,1.204),(.077,1.204),(-.073,1.021),(-.014,1.16),(-.101,1.16)]
 mesh('!ffcf21',[(x*s,y,z*s)for z in [.254,.267]for x,y in q],[(0,1,2,5,6),(2,3,4,5),(7,8,9,12,13),(9,10,11,12)]+[(j,(j+1)%7,(j+1)%7+7,j+7)for j in range(7)])
for j,s in enumerate([-1,1]):
 joint(3+j)
 bulb('kit',(.36*s,1.24,0),(.146,.158,.148),10,6,(0,0,.27*s))
 rope(pearl,[(.39*s,1.173,0),(.406*s,1.125,0)],.135,10)
 joint(5+j)
 rope('trim',[(s*.451,.901,.04),(s*.476,.798,.068),(s*.49,.765,.085)],[.125,.134,.1],10)
 rope('accent',[(s*.481,.81,.069),(s*.487,.78,.08)],.136)
 bulb(pearl,(s*.508,.689,.137),(.141,.146,.134),12,7,p=.8)
 bulb(pearl,(s*.414,.721,.214),(.071,.097,.081),9,6)
 for u in range(3):
  bulb(pearl,(s*(.439+.081*u),.621-.013*(u==1),.179),(.061,.085,.094),9,6,p=.77)
 joint(7+j)
 rope(navy,[(.161*s,.81,0),(.163*s,.741,0),(.177*s,.586,.015)],[.143,.16,.146],11)
 rope('kit',[(.174*s,.645,.01),(.176*s,.602,.012)],.16,12)
 joint(9+j)
 rope(navy,[(.182*s,.466,.02),(.19*s,.156,0)],.087,9)
 bulb(pearl,(.187*s,.299,.025),(.121,.151,.114),10,6)
 rope('trim',[(.185*s,.38,.015),(.187*s,.34,.014)],.124)
 joint(11+j)
 bulb(navy,(.19*s,.062,.081),(.156,.047,.252),14,7,p=.762)
 bulb(pearl,(.19*s,.098,.081),(.161,.052,.255),14,7,p=.744)
 bulb('kit',(.19*s,.158,.081),(.151,.099,.239),14,7,p=.749)
 for y,z in [(.217,.126),(.198,.183)]:
  rope(pearl,[(.19*s-.083,y,z),(.19*s,y+.034,z+.006),(.19*s+.083,y,z)],.022,7)
 rope('trim',[(.19*s,.184,-.153),(.19*s,.198,-.172)],.074,9)
 for x in [-.073,.073]:
  for z in [.195,-.048]:bulb('accent',(.19*s+x,.031,z),(.047,.031,.043),7,5,p=.711)
animate([(7,0,[-.94,0,.94,0,-.94]),(8,0,[.94,0,-.94,0,.94]),(9,0,[.27,.23,.68,1.4,.27]),(10,0,[.68,1.4,.27,.23,.68]),(3,0,[.95,0,-.95,0,.95]),(4,0,[-.95,0,.95,0,-.95]),(1,2,[.2,.18,.2,.18,.2])])
# Individually sculpted spectators' favourites. Crest, tail, face, head and eyes sit on the suit's pivot palette.
species=[
 ('Pip','ff792d','ff345e','fff5c6','1395b6'),('Koa','65d6f5','225cef','e4fcff','5850db'),
 ('Miri','ff519a','ad2e9a','fff2f4','6a45bb'),('Bram','78d838','218f76','fbffcf','e38223'),
 ('Nox','7463d8','423891','c3f8ff','21c7be'),('Tavi','ffd330','ec4b42','ffffcd','4263cb'),
 ('Ollo','38e1c0','097996','d1faf5','df595e'),('Fenn','ef4350','941957','ffcca2','feb324'),
 ('Uma','b9a3ff','8243e6','fff5ff','b43699'),('Zig','2a97f6','1e367b','b9edff','5fc848'),
 ('Dusk','484385','251a57','c7d6ff','fd357b'),('Sol','ff9964','ec356e','fffade','835ad9')]
for i,(name,skin,dark,belly,iris) in enumerate(species):
 model(name,rig,(3*(i%4+1),0,-3*(i//4)))
 joint(1)
 bulb(skin,(0,1.469,.01),(.157,.151,.147),12,7)
 eyes_and_smile(i,skin,dark,belly,iris)
 crest(i,skin,dark,belly)
 for j,s in enumerate([-1,1]):
  joint(3+j)
  rope(skin,[(s*.394,1.148,0),(s*.436,.992,0),(s*.44,.954,0)],[.114,.098,.088],11)
  joint(5+j)
  bulb(skin,(s*.442,.958,.003),(.096,.098,.098),10,7)
  rope(skin,[(s*.436,.954,.004),(s*.466,.85,.051)],[.093,.109],10)
  joint(7+j)
  rope(skin,[(.177*s,.606,.015),(.18*s,.448,.021)],[.123,.093],11)
  joint(9+j)
  bulb(skin,(.183*s,.451,.022),(.093,.106,.088),10,6)
 animate([(13,0,[.14,-.08,.14]),(15,2,[-.28,.28,-.28])])
from park import *
from luma import *
export()
