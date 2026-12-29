"""Caelo transit: eight neighbourhood landmarks, paper koi weather vane and courier equipment."""
from foundry import *
# Sunrail's station wings arch over the train. Each strip is a roof light.
part('terminus')
for s in [-1,1]:
    box('tile',(s*8,-2,0),(5,3,20))
    box('district',(s*8,-.38,0),(5,.31,20))
    for j in [-1,0,1]:
        tube('beam',[(s*10,-6,j*8),(s*10,3.7,j*8),(s*8,6,j*8),(s*3,7.5,j*8),(s*.1,7.51,j*8)],.21)
        tube('sign',[(s*9.81,-1,j*8),(s*9.81,3.63,j*8),(s*7.86,5.84,j*8),(s*3,7.3,j*8)],.095,4)
    for j in range(4):
        x=3+j*1.75
        plate('cell' if j%2 else 'pearl',[(s*x,7.4-.34*(x-3),-9),(s*x,7.4-.34*(x-3),9),(s*(x+1.6),6.89-.34*(x-3),9),(s*(x+1.6),6.89-.34*(x-3),-9)],(0,.1,0))
    box('hot',(s*8.5,2.92,0),(.28,.98,6.1))
    box('lime',(s*8.23,3.12,0),(.19,.25,5.3))
# Canopy 09. Stacked biomes encircle a spiral irrigation core.
part('arbor',(31,0,0))
rod('beam',(0,-60,0),(0,14,0),[4.2,2.4],9)
for i in range(3):
    a=pi*i*.681;y=i*7.4-13
    x=4*cos(a);z=4*sin(a)
    hull('tile',[(y-3,3,3,x,z),(y-.7,9.3,9.3,x,z),(y,9.45,9.45,x,z)],10,.95,flat=True)
    hull('leaf',[(y,9.39,9.39,x,z),(y+1.55,8.76,8.76,x,z),(y+1.64,6.67,6.67,x,z)],10,.98,flat=True)
    for j in range(5):
        t=(j+i)*1.256
        ball('tip' if j%3 else 'pink',(x+cos(t)*6.5,y+1,sin(t)*6.5+z),(2.38,3.9,2.38),6,4)
hull('glass',[(7,5,5),(15,4,4),(19,2,2),(20,.41,.41)],10,1)
# Forge gantries with counterweight, maintenance cage and safety stripes
part('crane',(65,0,0))
for s in [-1,1]:
    rod('hot',(s*2,-35,0),(s*1.08,16,0),.56,5)
    tube('beam',[(s*2,-35,0),(s*1.65,-20,0),(-s*1.44,-12,0),(s*1.14,-4,0),(-s*1.1,4,0),(s*1.08,13,0)],.32,4)
box('stripe',(0,8,0),(31,1.8,2.14))
box('glass',(-2,6.33,0),(4,3.24,3))
box('tile',(13,7.12,0),(4.4,5.2,4.1))
for s in [-1,1]:
    rod('beam',(0,16,0),(s*13,8,0),.16)
    rod('web',(-12+s,8,0),(-12+s,-3,0),.1)
box('district',(-12,-4,0),(5,3,2.26))
box('lamp',(-12,-3,-1.22),(4,.48,.28))
# Parallax prism array
part('prism',(98,0,0))
for s in [-1,1]:
    hull('glass',[(-43,3,4,s*4),(-12,5,6,s*6),(2,4,5,s*7),(17,2,4,s*5),(24,.54,.72,s*4)],6,.76,flat=True)
    tube('white',[(s*4,-33,-3),(s*6,-12,-6),(s*7,2,-5),(s*5,17,-4),(s*4,24,0)],.63)
    tube('sign',[(s*9,-22,0),(s*11,1,0),(s*6,17,0),(s*4.7,24,0)],.42)
hoop('district',(0,2,0),12,.6,16)
# Low Orbit weather vane with waving bifurcated tail
part('koi',(130,0,0))
hull('flame',[(-8,.78,.82),(-5,1.38,1.91),(-.5,2.3,3),(3,2.44,2.82),(5,1.87,1.91),(6.1,1,.89)],12,.95,'z')
for i in range(3):
    hoop('white',(0,0,-4+i*2.31),1.84+i*.48,.26,12)
for s in [-1,1]:
    ball('white',(s*2.2,.88,3),( .45,.77,.81),7,4)
    ball('web',(s*2.54,.88,3.11),(.29,.52,.54),7,4)
    plate('hot',[(s*1.9,-.5,1.6),(s*5.33,-1.28,-2.01),(s*2.09,-1.87,-1.5)],(0,.27,0))
hoop('lime',(0,0,6.09),1.08,.21,12)
part('tail',(0,0,-7.3),'koi',[(0,-24,0),(0,22,0),(0,-24,0)])
for s in [-1,1]:
    plate('flame',[(0,.09,0),(0,4*s,-5),(0,s*.3,-3.7)],(.64,0,0))
    rod('white',(0,.03,0),(0,4*s,-5),.18)
# Cistern tank. Corbelled pressure jacket with a tall level gauge
part('cistern',(160,0,0))
hull('tile',[(-38,4,4),(-13,4,4),(-10,8,8),(8,8,8),(11,6,6),(12,2,2)],12,.95,flat=True)
hull('glass',[(-9,8.36,8.36),(6.6,8.36,8.36)],12,.95,flat=True)
for i in range(4):
    hoop('district',(0,i*6-10,0),8.26,.55,12,'y',4)
tube('metal',[(0,-25,6),(0,-10,10),(0,10,10),(0,13,8),(0,13,0)],1)
for i in range(8):
    box('sign',(0,-8+i*1.84,-8.56),(1.6,.68,.57),.12)
# Choir's resonating forks
part('chime',(191,0,0))
for j in [-2,-1,0,1,2]:
    x=j*3.32
    y=20-abs(j*6.66)
    rod('metal',(x,-28,0),(x,y,0),[1.31,1.49],8)
    rod('pearl',(x,-22,-1.21),(x,y,-1.21),.39,5)
    rod('district',(x,y-2,0),(x,y+.3,0),1.64,8)
    rod('sign',(x,y-.43,0),(x,y+.14,0),1.71,8)
hoop('district',(0,2,0),11.3,.41,20)
# Helio Dispatch solar bus
part('conductor',(230,0,0))
hull('beam',[(-45,5,5),(-9,6,6),(-3,8,8),(2,7,7),(6,5,5),(19,1,1)],8,.92,flat=True)
for i in range(8):
    x=sin(i*pi/4);z=cos(i*pi/4)
    tube('hot',[(x*4,-32,z*4),(x*8,-4,z*8),(x*6,5,z*6),(x,19,z)],.75)
    tube('lamp',[(x*8.8,-3,z*8.8),(x*6.6,5,z*6.6),(x,19,z)],.23)
for y in [4,9,14]:hoop('tile',(0,y,0),12-y*.48,.47,16,'y',4)
ball('lamp',(0,19,0),(2.52,2.52,2.52),10,5)
# Paired current collectors. The moving train has twin ceramic stacks,
# scissor links and copper contact shoes on its outboard sills.
part('collector',(260,0,0))
box('beam',(0,.01,0),(.91,.23,3.6))
for z in (-1.24,1.24):
    box('hot',(0,.21,z),(.72,.28,.57))
    for x in (-.21,.21):
        rod('web',(x,.28,z),(x,.87,z),.087)
        for i in range(3):
            y=.4+i*.133
            rod('pearl',(x,y,z),(x,y+.075,z),[.17,.092])
for s in (-1,1):
    x=s*.195
    a=(x,.88,-1.12)
    b=(x,2.6,1.18)
    c=(x,4.14,-.76)
    tube('district',[a,b,c],.113)
    tube('web',[(x,.91,1.19),(x,2.32,-.92),c],.064)
    for y,z in [(2.6,1.18),(2.32,-.92)]:
        rod('lamp',(-.35,y,z),(.35,y,z),.124)
tube('hot',[(-.92,3.88,-.76),(-.68,4.26,-.76),(.68,4.26,-.76),(.92,3.88,-.76)],.085)
box('pool',(0,4.27,-.76),(1.23,.069,.24))
# Flush access hatch between the two bogies, with a keyed recess and cooling fins.
part('hatch',(270,0,0))
box('web',(0,-.076,0),(3.88,.196,4.2),.21)
box('metal',(0,.018,0),(3.71,.03,3.92),.11)
box('beam',(0,.04,0),(3.11,.039,3.46))
for s in (-1,1):
    for j in range(7):
        box('metal',(s*1.09,.083,j*.39-1.17),(.6,.061,.19),0)
    box('district',(s*1.73,.051,0),(.13,.046,2.88),0)
    box('pool',(0,.076,s*1.41),(1.1,.021,.17),0)
hoop('hot',(0,.092,0),.49,.066,8,'y',4)
box('pearl',(0,.086,0),(.63,.062,.14))
# Sunrail emblem and twin platform departure lamps.
part('roundel',(277,0,0))
rod('web',(0,0,-.16),(0,0,.16),1.06,14)
hoop('district',(0,0,-.135),.96,.118,16)
hoop('pool',(0,0,-.225),.76,.036,16,'z',4)
rod('lamp',(0,.1,-.24),(0,.1,-.13),.39,12)
for i in range(3):
    box('web',(0,-.044-.173*i,-.28),(1.6,.11,.09),0)
    box('hot',(0,-.102-.173*i,-.319),(1.1-.23*i,.065,.03),0)
for s in (-1,1):
    box('beam',(s*2.1,0,0),(2.43,.79,.26))
    for j in range(4):
        x=s*(1.39+j*.492)
        tube('pool',[(x+s*.11,-.224,-.16),(x-s*.09,0,-.16),(x+s*.11,.224,-.16)],.077,4)
save('boroughs')
