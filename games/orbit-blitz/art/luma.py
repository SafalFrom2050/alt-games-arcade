"""Luma, a living sea with terraced continents and moving eyes."""
from forge import *
model('Luma',[['planet',-1,0,0,0],['eyes',0,0,.06,.948],['crown',0,0,.973,0],['mouth',0,0,-.142,1]],(0,8,-12))
bulb('kit',(0,0,0),(1,1,1),30,18)
for j in range(7):
 a=.534+1.857*j
 y=sin(3.723*j)*.38+.36
 x,z=sin(a)*sqrt(1-y*y),cos(a)*sqrt(1-y*y)
 if z>.56 and y<.57:continue
 d=V((x,y,z));n=d.orthogonal().normalized();m=d.cross(n)
 def shoreline(h,k):
  row=[]
  for i in range(15):
   phi=tau*i/15
   v=(n*cos(phi)+m*sin(phi))*(.32+.08*sin(3*phi+j)+.06*sin(7*phi))*k
   row.append((d+v).normalized()*h)
  return row
 rings('accent',[shoreline(.937,1),shoreline(1.021,1),shoreline(1.035,.72),shoreline(1.08,.08)],15)
 for jx in range(3):
  c=d+n*(jx-1)*.16+V((0,.039,0))
  rope('trim',[c,c+d*.142,c+d*(.168+.06*cos(jx*5))],[.09,.063,.002],7)
for j in range(4):
 a=j*.19-1.34;y=sin(a);r=cos(a)
 ring('trim' if j%2 else 'kit',(0,y,0),r,r,.015,24,'y')
for s in [-1,1]:
 bulb('ff91ab',(s*.366,-.083,.924),(.103,.047,.026),10,5,(.02,.327*s,0))
 rope('22224e',[(s*.133,.036,.993),(s*.214,.007,.985),(s*.31,.052,.957)],.02,7)
 for j in range(4):
  y=.47+j*.152
  x=(.81-.146*j)*s
  z=.3
  bulb('fff4de',(x,y,z),(.241,.061,.18),10,6,(0,0,-s*.12))
joint(1)
for s in [-1,1]:
 bulb('151545',(s*.213,.065,.971),(.077,.127,.048),12,7,(0,s*.217,0))
 bulb('!ffffff',(s*.201-.024,.113,1.01),(.029,.035,.009),8,5)
joint(2)
for i in range(5):
 a=tau*i/5
 bulb('accent',(.138*cos(a),1.048,.138*sin(a)),(.11,.225,.116),8,6,(0,-a,-.669))
bulb('!ffed85',(0,1.216,0),(.09,.113,.09),10,6)
joint(3)
bulb('141642',(0,-.142,.989),(.112,.081,.029),12,7)
bulb('ff7393',(0,-.165,1.014),(.065,.031,.012),9,5)
animate([(2,0,[0,.13,0,-.13,0]),(1,0,[.01,-.01,.01])])
# Spectators in alternating sections share a single indexed model
model('Terrace',offset=(0,4,-4))
for i in range(11):
 x=(i-5)*.412
 c=['kit','accent','ff656c','74a7ff','fff6e1','5bf696'][i%6]
 bulb(c,(x,0,0),(.189,.211,.18),7,5)
 bulb('232452',(x,-.025,.139),(.143,.093,.07),7,4)
 for s in [-1,1]:
  bulb('!ffffff',(x+s*.053,-.018,.205),(.019,.041,.013),5,3)
  if i%3==0:bulb(c,(x+s*.125,.17,0),(.057,.119,.06),6,4,(0,0,-s*.4))
