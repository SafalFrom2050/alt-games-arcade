"""Run with Blender bpy 5.2 or Blender's --background --python."""
import sys,os
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from foundry import *
from lineages import anatomy

ink='2023381';iron='39405b1';coal='151c301';bone='ffebc6';brass='db833e1';gold='ffcb651';red='a034351';copper='8d42301'
mint='66fff42';rose='ff536d';petal='ffad99';white='fff0cf2';moss='087063';jade='20ad75';lime='bfd855'
def cycle(dx=0,dy=0,dz=0,y=0):
    return [(f,(s*dx,s*dy,s*dz),(0,y*s,0)) for f,s in [(1,0),(23,1),(46,0),(68,-1),(91,0)]]
def garden(a,r,count=9):
    a=V(a)
    for j in range(count):
        t=T*j/count;u=V((cos(t),rnd(.12,.92),sin(t)))
        p=a+u*r*rnd(.18,.86)
        leaf(a,p+u*r*.6,r*.22,pick(moss,jade,lime),(0,r*.3,0))
        leaf(p,p+V((rnd(),rnd(.3,1),rnd()))*r*.67,r*.14,pick(moss,jade,lime),(0,r*.1,0),detail=True)
        if j%3!=1:
            p+=Y*r*.22;s=r*rnd(.3,.5)
            for k in range(6):
                t2=k*T/6;d=V((cos(t2),rnd(.25,.95),sin(t2)))*s
                leaf(p,p+d,s*.36,pick(rose,petal,'e83558','ff8794'),(0,-s*.22,0),side=(-sin(t2),0,cos(t2)))
            bulb(p+Y*s*.25,(s*.24,s*.3,s*.24),gold,6,4,detail=True)
def hub(a,d,r,core=mint,mat=brass,teeth=10):
    a=V(a);d=V(d);u,v=basis(d)
    for j,(s,c) in enumerate([(1,ink),(.93,mat),(.81,copper),(.68,coal),(.45,gold),(.35,core)]):
        rod(a+d*(r*j*.064),a+d*(r*(j+1)*.064),r*s,c,14,edge=.035)
    for j in range(teeth):
        t=T*j/teeth;w=u*cos(t)+v*sin(t)
        rod(a+d*r*.24+w*r*.51,a+d*r*.24+w*r*.79,r*.047,gold,5,True,False,0)
def leg(s,monster,hue,trim):
    k=str(s);x=s*.47
    joint('hip'+k,(x,1.55,0))
    rod((x,1.6,0),(1.22*x,.86,.18),(.32,.235),ink,10)
    bulb((x*1.22,1.31,.06),(.34,.35,.32),hue,9,5,.68,soft=not monster)
    joint('knee'+k,(x*1.22,.86,.18),'hip'+k)
    bulb((x*1.22,.85,.19),(.263,.234,.24),iron,8,5)
    sweep([(x*1.22,.93,.31,.16,.22),(x*1.3,.75,.2,.36,.34),(x*1.38,.41,0,.31,.3),(x*1.43,.24,0,.29,.24)],hue,9,not monster,.63)
    rod((x*1.38,.32,0),(x*1.38,.45,0),.335,trim,9)
    joint('foot'+k,(x*1.42,.27,0),'knee'+k)
    bulb((x*1.44,.15,.16),(.39,.194,.59),ink,9,5,.57)
    if monster:
        for j in [-1,0,1]:
            sweep([(x*1.46+.19*j,.27,.18,.148),(x*1.48+.21*j,.23,.53,.14),(x*1.5+.24*j,.04,.89-.09*abs(j),.01)],trim,6,False)
    else:bulb((x*1.46,.24,.29),(.35,.13,.41),brass,9,5,.6)
def hero():
    start('Keeper')
    joint('chest',(0,1.58,0),motion=cycle(.024,y=.03))
    bulb((0,1.7,0),(.61,.33,.43),coal,12,6,.65)
    for j in range(4):
        rod((0,1.6+.158*j,0),(0,1.78+.158*j,0),(.49+.062*j,.58+.055*j),[copper,brass,ink,copper][j],12,p=.67)
    sweep([(0,1.94,0,.5,.38),(0,2.2,0,.87,.57),(0,2.7,0,1.03,.61),(0,2.92,0,.81,.51),(0,3.02,0,.46,.4)],brass,16,True,.64)
    hub((0,2.46,.525),Z,.39)
    bulb((0,2.46,-.46),(.76,.67,.28),copper,14,7,.63)
    hub((0,2.46,-.65),-Z,.589,mint,brass,18)
    joint('rotor',(0,2.46,-.84),'chest',cycle(dz=.56))
    ring((0,2.46,-.845),Z,.44,.027,gold,28,5)
    for j in range(7):
        t=T*j/7
        leaf((.15*cos(t),2.46+.15*sin(t),-.903),(.406*cos(t+.51),2.46+.406*sin(t+.51),-.9),.063,mint,(0,0,-.023),side=(-sin(t),cos(t),0))
    joint('head',(0,2.95,0),'chest',cycle(dy=.27))
    rod((0,2.86,0),(0,3.25,0),.31,coal)
    bulb((0,3.3,.05),(.43,.46,.41),ink,14,8,.75)
    bulb((0,3.44,.01),(.455,.364,.44),brass,14,8,.78)
    bulb((0,3.348,.35),(.345,.13,.12),coal,12,5,.65)
    bulb((0,3.35,.455),(.297,.036,.033),mint,10,4)
    sweep([(0,3.32,-.42,.072),(0,3.73,-.13,.11),(0,3.81,.22,.125),(0,3.59,.41,.052)],gold,8)
    for s in [-1,1]:
        k=str(s)
        joint('head')
        hub((s*.374,3.36,0),X*s,.158)
        sweep([(s*.39,3.38,.01,.079),(s*.49,3.65,-.04,.11),(s*.65,3.97,-.2,.018)],gold,6,False)
        joint('chest')
        # Heat vanes, intake stacks and boat-tail coat
        for i in range(3):
            x=s*(.67+.087*i);y=2.54+.143*i
            rod((x,y,-.42),(x,y+.17,-.42),.109,ink,8)
            rod((x,y+.12,-.42),(x,y+.21,-.42),.115,gold,8)
        sweep([(s*.43,1.91,-.244,.21,.16),(s*.5,1.5,-.426,.31,.123),(s*.59,1.16,-.62,.35,.065),(s*.63,1.1,-.64,.26,.034)],red,9,True,.62)
        joint('arm'+k,(s*.955,2.704,0),'chest',cycle(.06*s,dz=.045*s))
        rod((s*.955,2.704,0),(s*1.272,1.96,.053),.289,coal)
        for j in [-1,1]:
            rod((s*1.21,2.55,j*.214),(s*1.37,1.92,j*.211),.081,brass,7,True)
        joint('shell'+k,(s*1.065,2.73,0),'arm'+k,cycle(dz=.04*s))
        bulb((s*1.197,2.742,0),(.61,.507,.565),copper,14,7,.72)
        sweep([(s*1.168,2.535,0,.633,.595),(s*1.198,2.71,0,.65,.628),(s*1.203,3.07,0,.569,.54),(s*1.144,3.228,0,.376,.344)],brass,14,True,.7)
        ring((s*1.168,2.569,0),Y,.619,.048,gold,18,6,ratio=.96)
        hub((s*1.727,2.808,0),X*s,.331,red)
        for j in [-1,1]:
            sweep([(s*1.107,2.64,.61*j,.068),(s*1.116,2.99,.575*j,.072),(s*1.118,3.224,.338*j,.071)],gold,6)
        garden((s*1.185,3.154,0),.508,13)
        for j in range(3):
            a=V((s*(.866+j*.307),3.13+.18*sin(1.6*j),-.402))
            for l in range(8):
                t=T*l/8
                d=V((cos(t),sin(t),-.5))
                leaf(a,a+d*(.231 if j!=1 else .298),.088,pick('ff304d2','ff73922','ffdebb2') if j else 'ff43532',(0,0,-.034),side=(-sin(t),cos(t),0))
            bulb(a-Z*.068,(.076,.08,.072),'ffe7662',8,5)
        for j in range(2):
            x=s*(1.41+j*.122)
            sweep([(x,3.2,-.24,.04),(x,2.973,-.572,.042),(x+.092*s,2.48,-.621,.025),(x-.085*s,2.225+j*.151,-.591,.012)],moss,5)
            for l in range(4):
                a=V((x,2.954-l*.138,-.593))
                leaf(a,a+V((s*(1 if l%2 else -1)*.106,-.178,-.125)),.061,pick(jade,lime))
        joint('elbow'+k,(s*1.27,1.96,.05),'arm'+k,cycle(.07))
        bulb((s*1.27,1.96,.05),(.315,.296,.335),iron,10,6)
        hub((s*1.485,1.96,.05),X*s,.196)
        sweep([(s*1.27,1.967,.046,.29),(s*1.316,1.844,.185,.436),(s*1.383,1.423,.311,.497),(s*1.38,1.297,.336,.406)],brass,12,True,.59)
        for y,z,r,c in [(1.78,.19,.452,copper),(1.7,.23,.462,gold),(1.329,.335,.49,ink),(1.267,.35,.485,gold)]:
            rod((s*1.38,y,z),(s*1.38,y-.068,z+.02),r,c,12,edge=.045,p=.68)
        joint('fist'+k,(s*1.38,1.25,.35),'elbow'+k)
        bulb((s*1.36,1.065,.39),(.434,.407,.419),ink,11,6,.56)
        for j in range(4):
            x=s*(1.045+j*.211)
            bulb((x,.909,.591),(.116,.277,.243),brass,8,6,.52)
            bulb((x,.847,.379),(.101,.143,.174),copper,7,4,.54,detail=True)
        bulb((.969*s,1.045,.411),(.164,.216,.237),gold,8,5,.56)
        leg(s,False,brass,copper)
    export()
def antler(a,s,shade,trim):
    a=V(a)
    def P(x,y,z):return a+V((s*x,y,z))
    sweep([(*P(0,0,0),.17),(*P(.27,.43,0),.189),(*P(.83,.63,-.06),.147),(*P(1.23,1.07,-.08),.133),(*P(1.306,1.66,.12),.064),(*P(1.22,2.03,.27),.006)],shade,7,False)
    for x,y,w,h in [(.18,.32,-.22,.98),(.61,.55,.07,1.043),(1.22,1,.565,.711),(.99,.842,-.089,.52)]:
        sweep([(*P(x,y,-.05),.114),(*P(x+w*.94,y+.48*h,.1),.084),(*P(x+w,y+h,.22),.008)],shade,6,False)
        rod(P(x,y-.04,-.044),P(x,y+.11,-.02),.144,trim,7)
        leaf(P(x,y,.03),P(x+.27,y+.24,.18),.1,trim)
    for i in range(3):
        p=P(.6+i*.23,.55+i*.14,-.076)
        rod(p,p-Y*(.64-i*.1),.012,gold,5,True,edge=0)
        bulb(p-Y*(.64-i*.1),(.047,.121,.047),trim,6,4,soft=False,detail=True)

# Terranes and the remaining lineages are defined below.
def titan(idx,name,shade,main,trim,eye):
    start(name,(6*idx+7,0,0))
    joint('chest',(0,1.58,0),motion=cycle(.056,y=.046))
    from masks import torso,face
    torso(idx,shade,main,trim,eye)
    joint('rotor',(0,2.453,.686),'chest',cycle(dz=.35))
    hub((0,2.453,.605),Z,.351,eye,trim)
    joint('head',(0,2.9,0),'chest',cycle(.06,.145))
    face(idx,shade,main,trim,eye)
    for s in [-1,1]:
        k=str(s)
        joint('horn'+k,(s*.355,3.419,.158),'head',cycle(dz=.032*s))
        if idx==0:antler((s*.355,3.419,.158),s,shade,trim)
        joint('arm'+k,(s*1.004,2.705,0),'chest',cycle(.073*s,dz=.04*s))
        sweep([(s*.96,2.846,0,.432),(s*1.169,2.493,0,.374),(s*1.309,1.925,.102,.241)],shade,9,False)
        joint('shell'+k,(s*1.142,2.72,.05),'arm'+k,cycle(dz=.06*s))
        bulb((s*1.246,2.736,0),(.549,.5,.59),main,10,6,.81,soft=False)
        for j in range([5,2,4,0,3,3,1,5,4,0][idx]):
            t=T*j/5
            p=V((s*1.263,2.708+.23*cos(t),.37*sin(t)))
            sweep([(*p,.196),(*(p+V((s*.371,.21,.031))),.186),(*(p+V((s*.685,.6+.24*cos(t),-.341))),.013)],pick(main,shade,trim),6,False)
        joint('seal'+k,(s*1.259,2.711,.519),'shell'+k)
        hub((s*1.259,2.711,.53),Z,.333,eye,trim)
        joint('elbow'+k,(s*1.309,1.925,.102),'arm'+k,cycle(.08))
        bulb((s*1.309,1.925,.102),(.285,.284,.295),trim,8,5,soft=False)
        sweep([(s*1.309,1.96,.105,.22),(s*1.471,1.708,.202,.489),(s*1.411,1.289,.363,.36),(s*1.359,1.07,.441,.266)],main,9,False)
        for i in range(3):
            leaf((s*1.507,1.341,.192+i*.19),(s*(1.868+.23*sin(i)),2.122,.116+i*.12),.174,shade)
        joint('fist'+k,(s*1.359,1.07,.441),'elbow'+k)
        bulb((s*1.359,.959,.483),(.382,.305,.311),shade,9,5,.71,soft=False)
        for j in ([] if idx in [5,9] else [-1,0,1]):
            x=s*(1.34+.223*j)
            sweep([(x,.976,.515,.15),(1.087*x,.635,.704,.131),(.99*x,.412,.827,.035),(.93*x,.353,1.056,.003)],trim,6,False)
        leg(s,True,shade,main)
        if idx:anatomy(idx,s,shade,main,trim,eye)
    export()
if __name__=='__main__':
    init('The Flooded Conservatory')
    hero()
    titan(0,'Stag','2520391','5031581','ff954d1','ff464b2')
    for j,args in enumerate([
        ('Lotus','1734491','18745f1','ffc4601','ff79922'),
        ('Ram','2f20301','8327191','eb97321','ff65252'),
        ('Moth','2324531','284c891','a9f5df1','fff78c2'),
        ('Heron','32294b1','9ac2bd1','ffc0761','ff62332'),
        ('Crab','2934461','bf3b271','ffb6431','6afaff2'),
        ('Cobra','30204b1','7a377e1','e69b4a1','56fff22'),
        ('Wolf','141f361','3560811','70c2c51','ff73282'),
        ('Crown','3548521','d4bc891','f5aa451','f455762'),
        ('Rival','1927371','34697a1','d895421','f65d462')
    ]):titan(j+1,*args)
    finish('giants')
