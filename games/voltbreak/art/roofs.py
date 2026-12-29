"""Street-level kit. Negative Z faces the arriving courier."""
from foundry import *
# Compact rooftop glass diner with concertina canopy, shutters, counter and cups.
part('stall')
box('tile',(0,1.2,0),(2.44,2.4,4.7),.28)
box('beam',(0,1.59,-1.08),(2.53,1.68,2.72))
box('glass',(0,1.84,-2.44),(2.33,.89,.09),0)
for s in [-1,1]:
    box('metal',(s*1.24,.9,-.48),(.52,.09,3.33))
    box('lamp',(s*1.29,2.24,-.48),(.13,.073,3.26))
    for j in range(3):
        rod('hot',(s*1.34,.944,-1+j*.26),(s*1.34,1.18,-1+j*.26),[.068,.102],5)
for j in range(7):
    z=j*.702-2.09
    for s in [-1,1]:
        plate('white' if j%2 else 'district',[(0,3.03,z-.34),(s*1.92,2.51,z-.34),(s*1.92,2.51,z+.34),(0,3.03,z+.34)],(0,-.18,0))
# Irrigated planters and stepped seating.
part('planter',(6,0,0))
box('tile',(0,.31,0),(1.6,.63,5.7),.32)
box('leaf',(0,.65,0),(1.4,.28,5.4),.31)
for j in range(7):
    z=j*.73-2.17
    ball('tip' if j%2 else 'leaf',(.19*sin(j*7),.89,z),(.58,.61,.76),5,3)
    if j%3==0:ball('pink',(.16,1.36,z),(.34,.22,.32),5,3)
part('vent',(11,0,0))
box('tile',(0,.44,0),(2,.87,3.17),.22)
for j in range(2):
    z=j*1.5-.75
    rod('beam',(0,.87,z),(0,.98,z),.69,10)
    hoop('metal',(0,1,z),.48,.04,10,'y',4)
    for i in range(4):
        a=i*pi/2
        rod('web',(0,1,z),(.64*sin(a),1,z+.64*cos(a)),.096,4)
for j in range(4):
    box('beam',(0,.16+j*.16,-1.59),(1.44,.053,.04),0)
part('arrays',(15,0,0))
for s in [-1,1]:
    rod('white',(0,0,2*s),(0,1.38,2*s),.15)
for j in range(5):
    z=j*1.2-2.4
    plate('cell',[(-1,.76,z-.56),(1,1.99,z-.56),(1,1.99,z+.56),(-1,.76,z+.56)],(0,.1,0))
    rod('tile',(-1,.81,z-.58),(1,2.04,z-.58),.065,4)
part('riser',(20,0,0))
rod('beam',(0,0,0),(0,4.86,0),.073)
rod('white',(0,0,0),(0,1.09,0),.19)
box('district',(.51,3.14,0),(1.04,3.53,.13),0)
box('sign',(.51,4.78,-.08),(1.04,.18,.054),0)
for j in range(3):
    y=j*.68+1.92
    tube('white',[(.16,y,-.084),(.51,y+.47,-.084),(.86,y,-.084)],.08,4)
part('ribs',(23,0,0))
for j in range(4):
    box('beam',(0,1.1,2*j-3),(.11,2.22,.094),0)
box('metal',(0,2.18,0),(.21,.18,7.9),0)
box('lamp',(.025,2.05,0),(.14,.06,7.89),0)
box('district',(0,.46,0),(.14,.92,7.9),0)
part('wall',(26,0,0))
box('beam',(0,0,0),(.72,12,20))
for s in [-1,1]:
    box('cell',(.36*s,1.86,0),(.072,6.36,19.7),0)
    for j in [-1,1]:
        box('pool',(.46*s,1.73+1.46*j,0),(.12,.14,19.72),0)
    for i in range(5):
        a=i*3.6-8.25
        tube('lime',[(s*.47,.88,a),(s*.47,1.65,a+1.71),(s*.47,2.42,a)],.139,5)
part('turbine',(32,0,0))
hoop('white',(0,-.37,0),4.37,.45,18,'y')
hoop('pool',(0,.02,0),4.32,.13,18,'y')
rod('web',(0,-6,0),(0,-.4,0),[2.5,4.05],14)
for j in range(8):
    a=j*pi/4
    rod('metal',(0,-.24,0),(4*sin(a),-.24,4*cos(a)),.19,4)
part('claw',(44,0,0))
for s in [-1,1]:
    tube('pearl',[(s*10,-28,0),(s*10,13,0),(s*9,16,0),(s*5.5,18,0),(0,18,0)],.61,7)
    tube('district',[(s*10,-24,-.69),(s*10,13,-.69),(s*9,16,-.69),(s*5.5,18,-.69),(0,18,-.69)],.26,5)
    box('sign',(s*9.83,3,-.86),(.96,6,.15))
    box('white',(s*9.83,7,-.86),(1.3,.5,.56))
part('gate',(74,0,0))
for s in [-1,1]:
    box('web',(s*6,2.91,0),(.55,5.83,.75))
    box('district',(s*6,2.01,0),(.82,3.86,.94))
    box('sign',(s*6,2.95,-.51),(.29,5.76,.17))
    rod('beam',(s*6,4.37,0),(s*3.92,6.88,0),.35)
box('pearl',(0,6.71,0),(12.9,1.76,.84))
box('web',(0,6.71,-.428),(12.5,1.56,.14))
for i in range(-7,8):
    for j in range(2):
        if (i+j)%2==0:box('lamp',(i*.725,6.35+j*.72,-.51),(.72,.72,.05),0)
part('arch',(90,0,0))
hoop('web',(0,0,0),16,.94,36)
hoop('district',(0,0,-.62),16,.64,36)
hoop('lamp',(0,0,-1.11),16,.17,36,'z',4)
for j in range(12):
    a=pi*j/6
    rod('tile',(17*sin(a),17*cos(a),0),(24*sin(a),24*cos(a),0),[.65,.24])
part('sunblade',(135,0,0))
hull('cell',[(0,1,1),(5,3,1),(13,4,.92),(21,2,.54),(24,.18,.16)],8,.64,flat=True)
for s in [-1,1]:
    tube('hot',[(0,0,0),(3*s,5,0),(4*s,13,0),(2*s,21,0),(0,24,0)],.3,5)
rod('sign',(0,0,-1),(0,23,-1),.18)
save('roofkit')
