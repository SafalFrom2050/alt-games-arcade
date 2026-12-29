"""Architecture of the wind court, flight traffic and wings."""
from forge import *
from math import atan2
project('Stormback | The hanging archipelago')
for name,c,k in [
 ('Night','14244b',0),('Slate','35497a',0),('Stone','7f789c',0),('Dust','c78b81',0),('Cloud','ffefe0',0),
 ('Jade','156875',0),('Mint','35c593',0),('Lime','b4e951',0),('Petal','ff7282',0),('Gold','ffb536',1),
 ('Hull','ac2837',0),('Red','ff5827',0),('Paper','ffe8bd',0),('Timber','592045',0),('Window','ffdd70',2),
 ('Falls','74d6ff',3),('Gleam','bdfff2',2),('Spirit','44ffce',6),('Wave','38bbcc',4),('Dark','1a3061',5),('Fin','ff7941',7)]:
    mat(name,c,k)
def drum(x,y,z,r,h,color,n=8,end=None,detail=False,tw=0):
    loft(color,[(x,y,z,r,r),(x,y+h,z,r if end==None else end,r if end==None else end)],color,'y',n,1,1,detail,tw)
def box(x,y,z,w,h,d,c,detail=False):
    row=lambda v:[(x+i*w,v,z+j*d) for i,j in [(1,-1),(1,1),(-1,1),(-1,-1)]]
    shell(c,[row(y),row(y+h)],c,False,detail)
def spar(p,q,r,c,d=False):cord(c,[(*p,r),(*q,r)],c,5,1,detail=d)
def isle(r,grass='Mint'):
    import forge
    key=['harbor','garden','mill','forge','ice','atoll','archive','sun','crag'].index(forge.group.name)
    def coast(j):return 1+.15*sin(2*j+key)+.19*cos(j*4+key*8)+.09*sin(j*1.3)
    stretch=[1.4,1.23,1.52,1.12,1.82,1.31,.92,1.43,1.17][key]
    cliff=[1.22,.63,.85,1.65,1.1,.63,1.81,.59,1.63][key]
    def layer(a,b,c,d,color):
        ring=lambda y,l:[(r*l*stretch*cos(j*2*pi/17)*coast(j),y*r*cliff+.56*sin(3*j+key),r*l*sin(j*2*pi/17)*coast(j)) for j in range(17)]
        shell('Outcrop',[ring(a,b),ring(c,d)],color,False)
    layer(-1.65,.17,-.77,.63,'Night')
    layer(-.77,.63,-.57,.81,'Slate')
    layer(-.57,.81,-.46,.83,'Dust' if key in (0,2,7) else 'Stone')
    layer(-.46,.83,-.13,.95,'Slate')
    layer(-.13,1,0,.97,grass)
    for j in range(12):
        a=2*pi*j/12;d=r*(.7+.09*sin(j*7+key))
        x,z=stretch*d*cos(a),d*sin(a)
        h=r*(.37+.35*(1+cos(key+j*2.17)))
        drum(x,-.07*r,z,r*(.14+.115*(1+sin(j))),-h*cliff,['Stone','Slate','Night'][j%3],5,r*.07,True)
        if j%3==0 and key in (0,1,2,5,7):
            drum(x,-.06*r,z,r*.6,.6,grass,8,r*.51,True)
    if key in (1,4,5):
        for i in range(2+key%3):
            x=r*stretch*(.54-i*.17);z=-r*(.85+.06*sin(i*3))
            cord('Cascade',[(x,0,z*.74,r*.09),(x+.21,-.6,z,r*.079),(x+.41,-r,z*1.27,r*.061),(x+1.4,-r*(2.5-.23*i),z*1.4,.01)],'Falls',6,3,.46,(0,0,1))
    if key in (0,2,3,6,7):
        for j in range(7):
            x=stretch*r*(.63-j*.2);z=-r*(.61+.09*sin(j))
            h=1.3+.73*(1+sin(j*1.37+key))
            box(x,-.88,z,1.41,h+1,1.22,'Timber' if j%2 else 'Dust')
            box(x,h*.34,z-1.29,.99,h*.46,.08,'Window',True)
            for i in (-1,0,1):box(x+i*.6,h*.33,z-1.4,.05,h*.52,.09,'Timber',True)
            box(x,h,z,1.64,.4,1.51,'Gold',True)
            loft('Roofs',[(x,h+.11,z,2.53,2.1),(x,h+1.56,z,.47,.44)],'Hull' if j%3 else 'Jade','y',4,1,twist=pi/4)
            if j%2:
                spar((x,h+1,z),(x,h+4,z),.065,'Timber',True)
                wedge('Pennant',(x,h+4,z),(x,h+2.5,z),(x+2.7,h+3.4,z-1),'Fin',.14,True)
    if key==8:
        for j in range(6):
            x=cos(j*1.33)*5;z=sin(j*1.33)*4
            drum(x,0,z,2.9,4+j*1.58,'Slate',6,.61)
            drum(x,3.9+j*1.58,z,1.17,1,'Mint',6,.14)
def tree(x,y,z,s,tint='Petal'):
    spar((x,y,z),(x+.13*s,y+1.3*s,z),s*.13,'Timber')
    for j in range(3):
        a=j*2.3
        orb('Leaves',(x+.39*s*cos(a),y+s*(1.11+.28*j),z+.24*s*sin(a)),(s*.84,s*.56,s*.72),tint if j!=2 or tint!='Mint' else 'Lime',6,3,j==1)
def tier(x,y,z,r,n=6,roof='Jade'):
    drum(x,y,z,r,.27*r,'Timber',n,r*.92)
    drum(x,y+r*.22,z,r*.89,.74*r,'Paper',n,r*.89)
    drum(x,y+r*.29,z,r*.93,.35*r,'Window',n,r*.93,True)
    for i in range(n):
        a=i*2*pi/n;d=.91*r
        drum(x+d*cos(a),y,z+d*sin(a),r*.077,r,'Hull',5,detail=True)
    drum(x,y+r*.93,z,r*1.45,r*.15,'Gold',n,r*1.45)
    drum(x,y+r*1.06,z,r*1.49,r*.18,roof,n,r*1.06)
    drum(x,y+r*1.22,z,r*1.06,r*.51,roof,n,r*.58)
    for i in range(n):
        a=i*2*pi/n
        def corner(h,w):return (x+w*r*cos(a),y+r*h,z+w*r*sin(a))
        wedge('Swallow tail',corner(1.02,1.19),corner(1.41,.91),corner(1.44,1.66),'Gold',r*.09,True)
def temple(x,y,z,r,k,roof='Jade'):
    for j in range(k):
        tier(x,y,z,r,6,roof)
        y+=r*1.57;r*=.78
    drum(x,y,z,.48*r,2.01*r,'Gold',7,.01)
    orb('Beacon',(x,y+.6*r,z),(.54*r,.54*r,.54*r),'Window',8,4)
begin('harbor')
isle(11)
temple(.7,0,-1,4.6,4)
temple(-6,-.31,5,2.16,2,'Hull')
tree(5.41,0,4.4,2.7);tree(-5.61,0,-3,3.2,'Mint')
begin('garden')
isle(12,'Jade')
for j in range(5):tree(7*cos(j*2.13),0,7*sin(j*2.13),2+j*.47,'Petal' if j%2 else 'Mint')
for i in range(2):
    cord('Bridge',[(10*cos(j*pi/12),sin(j*pi/12)*14,-1.4+i*2.8,.76) for j in range(13)],'Paper',6,1)
torus('Garden moon',(0,15,0),5,.51,'Gold','z',22,5)
def rotor(x,y,z,r):
    orb('Hub',(x,y,z),(1.3,1.3,1.3),'Gold',9,5)
    for j in range(5):
        def tip(w,a):return (x+r*w*cos(j*1.257+a),y+r*w*sin(j*1.257+a),z)
        spar((x,y,z),tip(1,0),.17,'Gold')
        wedge('Canvas',tip(.1,.11),tip(.97,0),tip(.94,.41),'Paper',.29)
        wedge('Flag',tip(.49,.31),tip(.97,.41),tip(.84,.57),'Red',.13,True)
begin('mill')
isle(8,'Lime')
drum(0,0,0,3.7,15,'Paper',9,2.21)
drum(0,14,0,4,6,'Hull',9,.08)
joint('windmill',(0,13,-3.79),'root')
rotor(0,13,-3.79,10.6)
begin('forge')
isle(13,'Slate')
for j in range(6):
    x=cos(2.4*j)*6;z=sin(2.4*j)*6;h=10+j*2
    drum(x,-1,z,3.1,h+1,'Night',7,1.61)
    drum(x,h,z,2.19,1.4,'Gold',7,2.21)
    drum(x,h+1.42,z,1.74,4+j%3,'Red',5,.03)
    drum(x,h*.56,z,2.53,1,'Window',7,2.53,True)
torus('Caldera',(0,3,0),13,.91,'Gold','y')
begin('ice')
isle(10,'Cloud')
for i in range(9):
    x=7*sin(i*4);z=7*cos(i*3)
    cord('Crystal',[(x,-4,z,2.72),(x,6+i,z,2.25),(x*1.6,8+i*2.6,z*1.4,0)],['Spirit','Falls','Paper'][i%3],5,1,smooth=False)
torus('Frost',(0,9,0),13,.56,'Gleam','z',24,4)
begin('atoll')
isle(11,'Falls')
for j in range(6):
    a=j*pi/3
    cord('Coral',[(5*cos(a),-1,5*sin(a),2.7),(11*cos(a),10,11*sin(a),1.21),(7*cos(a),19,7*sin(a),.14)],'Petal',6)
    cord('Water jet',[(4*cos(a),0,4*sin(a),1),(6*cos(a),9,6*sin(a),.67),(14*cos(a),6,14*sin(a),.46),(17*cos(a),-19,17*sin(a),.02)],'Gleam',5,3,detail=True)
orb('Pearl',(0,12,0),(5,5,5),'Cloud')
begin('archive')
isle(13,'Dust')
for j in range(8):
    x=8*sin(j*pi/4);z=8*cos(j*pi/4)
    h=10+sin(j*7)*6
    drum(x,0,z,1.35,h,'Paper',6,1)
    drum(x,h,z,2,.86,'Gold')
drum(0,0,0,5,18,'Night',8,3.55)
orb('Orrery',(0,18,0),(5.1,5.1,5.1),'Spirit')
for j in range(3):torus('Meridian',(0,18,0),7+3*j,.43,'Gold','xyz'[j],22,5)
begin('sun')
isle(15,'Gold')
temple(0,-1,0,6,5,'Hull')
torus('Halo',(0,20,0),19,1,'Window','z',32,7)
for j in range(16):
    a=j*pi/8
    def ray(i,r):return (r*sin(a+i),20+r*cos(a+i),0)
    wedge('Light',ray(.089,20),ray(-.089,20),ray(0,26+3*(j%2)),'Gold',1.3)
begin('crag')
isle(9,'Jade')
tree(1,-1,1,3.33,'Mint')
begin('portico')
for a in [-1,1]:
    x=16*a
    drum(x,-27,0,.06,22,'Night',8,3)
    drum(x,-6,0,2.3,36,'Hull',10,1.57)
    drum(x,-9,0,3,2,'Gold')
    for y in [1,19,24]:drum(x,y,0,2.5,1.34,'Gold',8)
    for z in [-2,2]:spar((x,17,z),(x*.55,25,z),.65,'Timber')
    for j in range(3):
        orb('Lamp',(x+a*4,17+j*2,-.5),(1,1.33,1),'Red',8,4,True)
        drum(x+a*4,15.47+j*2,-.5,.48,.66,'Gold',6,detail=True)
box(0,23,0,21,1.4,1.2,'Timber')
for j,c in enumerate(['Gold','Jade','Night']):
    cord('Swept lintel',[(-25,31+j,0,1),(-18,28+j,0,1.55),(0,27+j,0,1.69),(18,28+j,0,1.55),(25,31+j,0,1)],c,6,3)
begin('shrine')
for a in [-1,1]:
    x=a*8
    drum(x,-9,0,.03,7,'Night',7,1.05)
    drum(x,-2,0,1.06,16,'Hull',8,.7)
    for y in [0,9,12]:drum(x,y,0,1.22,.61,'Gold',9)
    tier(x,12.3,0,1.44)
    spar((x,7,0),(a*4,11,0),.49,'Timber')
box(0,10.5,0,11,1.34,1,'Gold')
cord('Arch',[(-14,16,0,.14),(-8,13,0,1),(0,12.5,0,1.28),(8,13,0,1),(14,16,0,.14)],'Jade',10,3)
joint('bell',(0,11,0),'root',[key(),key(9,(0,0,-.86)),key(25,(0,0,.59)),key(38,(0,0,-.32)),key(55,(0,0,.17)),key(61)])
drum(0,7,0,.42,5,'Night')
drum(0,4,0,3.03,.71,'Window',20,2.78)
drum(0,4.61,0,2.72,1.02,'Gold',20,2.07)
drum(0,5.6,0,2.08,2.79,'Gold',20,1.71)
drum(0,8.33,0,1.76,1.23,'Gold',20,.38)
for y,r in [(5.46,2.29),(7.89,1.89)]:torus('Filigree',(0,y,0),r,.14,'Timber','y',20,5)
orb('Clapper',(0,3.96,0),(.64,.87,.64),'Hull')
for a in [-1,1]:
    orb('Heart',(0,6.77,a*1.92),(.84,.9,.27),'Spirit',9,5)
    torus('Wheel',(0,6.77,2*a),.85,.13,'Paper','z',16,5)
begin('junk')
loft('Hull',[(0,3,-11,.54,1.11),(0,1.3,-6.5,3.57,1.92),(0,1.4,3,3.6,2.1),(0,2.8,8.2,2.21,1.24),(0,4.31,12,.02,.12)],'Hull',n=10)
for a in [-1,1]:
    cord('Gunwale',[(a*.5,4,-11,.216),(a*3.72,2,-6,.27),(a*3.71,2,3,.26),(a*2.12,3.4,8,.23),(0,4.54,12,.06)],'Gold',6)
    spar((a*3,2,5),(a*2,11,0),.09,'Window',True)
for j in [0,1]:
    z=-6+j*8;h=13+j*5
    drum(0,2,z,.21,h,'Timber',6,.11)
    for i in range(4):
        y=4+i*h*.199
        wedge('Lug',(-4,y,z),(5,y+.8,z),(2,y+h*.31,z-1),'Paper' if i%2 else 'Red',.67)
        spar((-4,y,z),(5,y+.8,z),.105,'Gold',True)
begin('ray')
loft('Wisp',[(0,0,-4,.01,.01),(0,0,-1,.36,.26),(0,0,0,.691,.51),(0,0,1.1,.39,.41),(0,0,1.5,.04,.03)],'Gold',n=9)
for a in [-1,1]:
    joint('wing'+str(a),(a*.39,0,0),'root',[key(),key(14,(0,0,.7*a)),key(43,(0,0,-.43*a)),key(61)])
    cord('Silk',[(a*.16,0,.01,.43),(a*1,0,.11,1.33),(a*2.14,.18,-.11,.98),(a*3.81,.44,-1,0)],'Spirit',6,2,.17)
    cord('Vein',[(a*.33,0,1,.12),(a*1,.04,1.31,.114),(a*2.35,.29,.63,.069),(a*3.81,.43,-1,0)],'Paper',5)
begin('plume')
for j in range(4):
    z=4-j*2.2;x=6-j*.79;y=1.1-j*.96
    cord('Spindrift',[(-1,-.9,z+3,1.44),(1.3,.14,z,1.98),(x*.7,y,z-3,1.54),(x,y+1.41,z-7,.76),(x+.1,y+3,z-12,0)],['Dark','Fin','Wave','Dark'][j],7,2,.61)
    cord('Gold vein',[(0,.33,z+4,.12),(1.53,1.23,z,.21),(x*.8,y+1.18,z-4,.16),(x+.19,y+1.88,z-7,.018)],'Gold' if j%2 else 'Spirit',5,2,detail=j>0)
begin('passage')
for a in [-1,1]:
    x=17*a
    for j in range(4):
        w=7+j*1.9;y=8+j*2.7;u=x+a*j*8
        loft('Cliff',[(u+4*a,-39,-5*j,3,3),(u,-9,-5*j,w+2,w),(u,-1,-5*j,w+1,w*.85),(u,y,-5*j,w+1,w),(u,y+2,-5*j,w,w)],'Slate' if j%2 else 'Night','y',8,1)
        drum(u,y+1,-5*j,w+1,1,'Mint',8,w+2)
        if j%2==0:tier(u,y+2,-5*j,3.21)
    for j in range(4):
        u=x+a*j*2
        drum(u,-14,-9,1.49,22,'Stone',6,1.1,True)
        drum(u,8,-9,1.88,1.21,'Gold',6,2,True)
    cord('Water',[(x,9,-5,.99),(x,7,-11,1.21),(x,-14,-12,1),(x+1,-32,-13,.15)],'Falls',6,2)
for y in (7,-8):
    box(0,y,0,18,2.1,4,'Night')
    box(0,y+.45,-4,18,.61,.23,'Gold')
    box(0,y+1.74,0,18,.61,4.7,'Timber')
for a in [-1,1]:
    for j in range(3):spar((a*7,-6,-4+j*3),(a*7,9,-4+j*3),.67,'Hull')
torus('Sky window',(0,0,-1),6.45,.43,'Gold','z',24,6)
begin('pod')
orb('Paper lamp',(0,0,0),(1,1.29,1),'Paper',10,7)
for y in [-1,1]:drum(0,y-.1,0,.72,.26,'Hull',12)
for j in range(6):
    a=j*pi/3;x=cos(a);z=sin(a)
    cord('Bamboo',[(x*.54,-1,z*.54,.051),(x,0,z,.069),(x*.54,1,z*.54,.05)],'Gold',5)
torus('Eye',(0,1.42,0),.31,.06,'Gold','z',10,5)
orb('Flame',(0,-1.29,0),(.51,.48,.51),'Spirit',7,4)
begin('lock')
torus('Seal',(0,0,0),1.36,.22,'Gold')
orb('Glass',(0,0,0),(1.16,1.16,.46),'Dark',8,6)
for a in [-1,1]:
    wedge('Bolt',(-.74*a,0,.56),(.89*a,.23,.56),(.4*a,1.26*a,.56),'Spirit',.16)
    torus('Stamp',(0,1.78*a,0),.39,.12,'Fin','z',9,5)
finish('islands',1.2)
