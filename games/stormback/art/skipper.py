"""Mina, last bell courier. Each rigid piece has its own pivot in the source.
The long axis of each limb is +Y, placed with the bind matrices in rider.js.
"""
from forge import *
project('Stormback | Mina and the Sunfish')
for name,c,k in [
 ('Ink','121532',0),('Canvas','253c61',0),('Steel','426082',1),('Oil','08203a',3),('Cyan','8fffff',2),
 ('Blood','981433',10),('Red','ff3022',9),('Amber','ffd052',12),('Leather','822b2a',0),('Vermilion','ff5221',8),
 ('Cream','fff3d8',11),('White','ffffff',3),('Ice','27cbf4',13),('Light','ffe478',2),('Shadow','301334',0)]:
    mat(name,c,k)
begin('skiff')
shape=[(-1.61,.18,.29),(-1.46,.11,.46),(-1.04,.038,.514),(-.4,.018,.44),(.4,.014,.46),(1.09,.056,.51),(1.53,.21,.3),(1.89,.52,.012)]
for off,thick,w,c in [(-.092,.067,.96,'Ink'),(-.04,.044,1,'Cyan'),(.017,.052,1.014,'Vermilion'),(.049,.045,.89,'Canvas')]:
    loft('Laminated keel',[(0,y+off,z,r*w,thick) for z,y,r in shape],c,p=.43,n=12,steps=3)
for a in [-1,1]:
    cord('Gold fillet',[(a*w*.78,y+.075,z,.026) for z,y,w in shape],'Amber',5)
    cord('Inlay',[(a*w*.28,y+.098,z,.045) for z,y,w in shape[2:]],'Cream',6,2,.48)
    loft('Ion engine',[(a*.358,.126,-1.61,.14,.135),(a*.358,.131,-1.24,.164,.152),(a*.38,.104,-.76,.143,.111),(a*.45,.08,-.35,.03,.044)],'Oil',n=10)
    torus('Ignition ring',(a*.358,.126,-1.609),.111,.036,'Amber','z',12,6)
    orb('Exhaust',(a*.358,.126,-1.617),(.093,.088,.036),'Cyan',10,4)
    cord('Stabilizer',[(a*.38,.1,-.61,.021),(a*.52,.14,-1.2,.124),(a*.69,.27,-1.57,.112),(a*.73,.46,-1.78,0)],'Vermilion',7,3,1.38)
    cord('Board strap',[(a*.1,.12,a*.46,.07),(a*.1,.29,a*.66,.09),(a*.1,.12,a*.88,.082)],'Amber',7)
    for y,w,c in [(.121,1.12,'Ink'),(.174,1.08,'White'),(.225,1,'Leather')]:
        loft('Racing boot',[(-.422,y,a*.68,.09,.05),(-.35,y+.02,a*.68,.15,.064),(-.21,y+.003,a*.68,.185,.072),(.186,y,a*.68,.19,.065),(.294,y+.01,a*.68,.182,.063)],c,axis='x',n=10,p=.66)
    orb('Toe cap',(-.26,.274,a*.68),(.213,.096,.202),'Cream')
    loft('Ankle',[(.04,.21,a*.68,.247,.21),(.063,.31,a*.68,.21,.178),(.07,.47,a*.68,.196,.19)],'Ink',axis='y',n=10)
    for y,c in [(.34,'Amber'),(.42,'Red')]:
        torus('Strap',(.07,y,a*.68),.193,.04,c,'y',12)
    for l,x,y,z,v,x2,y2,z2 in [
        ('shin',.07,.37,.68,.142,-.27,.68,.54),('trouser',-.27,.68,.54,.192,0,1.14,.19),
        ('sleeve',1.12,1.43,.54,.171,.35,1.81,.15),('gauntlet',1.42,1.19,.71,.138,1.12,1.43,.54)]:
        # Bones are authored between their intended endpoints. Browser IK
        # maps the rest vector to a live pair, leaving the boot anchored.
        p=V((x if l in ('shin','trouser') else x*a,y,z*a))
        b=V((x2 if l in ('shin','trouser') else x2*a,y2,z2*a))
        joint(l+str(a),p,'root')
        def part(label,seq,c,d=False):
            cord(label,[(*p.lerp(b,t),w*v) for t,w in seq],c,10,2,detail=d)
        part('Pleats',[(0,.81),(.19,1.1),(.31,1.02),(.36,1.09),(.56,1),(.89,1.22),(1,1.04)],dict(shin='Canvas',trouser='Ink',sleeve='Red',gauntlet='Blood')[l])
        if l=='sleeve':
            orb('Shoulder',b,(.234,.231,.212),'Red',12,6)
            part('Seam',[(.72,1.23),(.77,1.29)],'Amber')
            part('Hem',[(.53,1.07),(.59,1.09)],'Cream')
        if l=='gauntlet':
            part('Wrist',[(.05,1.12),(.28,1.19)],'Oil')
            part('Cuff',[(.26,1.18),(.39,1.19)],'Amber')
            orb('Elbow',b,(.164,.171,.17),'Blood')
            orb('Glove',p,(.169,.171,.184),'Ink',10,6)
            orb('Thumb',p+V((0,.062,.1)),(.082,.103,.141),'Amber',8,5)
            for j in range(3):orb('Finger',p+V(((j-1)*.08,-.074,0)),(.054,.112,.138),'Canvas',7,4,True)
        if l=='shin':
            orb('Kneecap',b,(.18,.186,.203),'Canvas',12,6)
            orb('Knee plate',b+V((-.121,0,0)),(.103,.154,.176),'Steel',10,5)
            part('Buckle',[(.54,1.09),(.68,1.17)],'Ink')
        if l=='trouser':
            part('Breeches',[(.65,1.17),(.71,1.23),(.95,1.25)],'Canvas')
            part('Pocket trim',[(.58,1.1),(.61,1.19)],'Steel')
    joint('root')
joint('body',(0,1.14,0),'root',[key(),key(19,(-.26,-.3,.06),(.04,-.14,.01)),key(31,(-.47,-.52,.23),(.07,-.38,.03)),key(51,(-.07,.12,-.03)),key(61)])
def jacket(name,s,c,p=.84):loft(name,[(0,y,(y-1.17)*.2,w,h) for y,w,h in s],c,'y',16,3,p)
jacket('Padded jacket',[(.91,.32,.32),(1.04,.404,.395),(1.23,.375,.32),(1.31,.42,.364),(1.46,.392,.34),(1.76,.426,.369),(1.91,.361,.338),(2.02,.22,.19)],'Red')
jacket('Coat tails',[(.97,.36,.375),(1.06,.427,.413),(1.13,.428,.387)],'Blood')
jacket('Belt',[(1.09,.434,.417),(1.18,.426,.408),(1.231,.419,.363)],'Ink')
jacket('Piping',[(1.22,.423,.383),(1.251,.419,.364)],'Amber')
for a in [-1,1]:
    cord('Bandolier',[(a*.23,1.22,-.3,.072),(a*.34,1.77,-.156,.066),(a*.273,1.942,.124,.075),(a*.21,1.82,.427,.062),(-a*.27,1.23,.283,.055)],'Leather',8,3)
    orb('Rivet',(a*.29,1.733,.4),(.044,.053,.04),'Amber',6,4,True)
    cord('Hood fold',[(a*.25,1.6,-.305,.032),(a*.35,1.73,-.18,.04),(a*.45,1.84,.14,.014)],'Blood',7,3)
loft('Pack',[(0,1.54,-.236,.328,.282),(0,1.54,-.39,.343,.341),(0,1.54,-.519,.26,.288),(0,1.54,-.554,.17,.208)],'Ink',p=.47)
torus('Bell casing',(0,1.54,-.547),.232,.043,'Amber','z',24,7)
orb('Bell face',(0,1.54,-.535),(.215,.231,.084),'Oil',16,6)
wedge('Flash',(.085,1.751,-.625),(-.148,1.51,-.625),(.041,1.511,-.625),'Light',.02)
wedge('Flash',(-.051,1.581,-.627),(.146,1.581,-.627),(-.102,1.324,-.627),'Light',.02)
jacket('Collar',[(1.84,.41,.395),(1.929,.497,.452),(2.032,.514,.484),(2.131,.464,.447)],'Blood')
jacket('Scarf',[(1.943,.48,.464),(2,.534,.485),(2.081,.516,.46),(2.129,.442,.429)],'Red')
joint('head',(0,2.09,.18),'body',[key(),key(19,(.18,.26,0)),key(31,(.35,.6,-.07)),key(51),key(61)])
def helmet(name,s,c):loft(name,[(0,y,z,w,h) for y,z,w,h in s],c,'y',20,3)
helmet('Seal',[(2.054,.204,.386,.396),(2.159,.214,.493,.508),(2.348,.245,.528,.525),(2.603,.242,.447,.428)],'Ink')
helmet('Lacquer shell',[(2.186,.184,.478,.523),(2.372,.173,.516,.549),(2.581,.183,.498,.5),(2.759,.161,.38,.418),(2.868,.136,.233,.253),(2.907,.124,.036,.048)],'Cream')
cord('Racing stripe',[(0,2.186,-.337,.091),(0,2.32,-.373,.105),(0,2.554,-.323,.113),(0,2.76,-.247,.115),(0,2.909,.118,.092),(0,2.746,.59,.081),(0,2.633,.681,.053)],'Red',9,4,.24,normal=(0,0,1))
orb('Mask',(0,2.377,.496),(.557,.289,.44),'Oil',22,10)
orb('Mirror',(0,2.413,.57),(.536,.206,.388),'Ice',20,8)
cord('Sky reflection',[(-.474,2.413,.739,.014),(-.213,2.482,.911,.034),(.087,2.521,.921,.036),(.28,2.551,.777,0)],'Cyan',6,3)
for a in [-1,1]:
    for i,c in enumerate(['Ink','Amber','Canvas','Cyan']):
        d=.236-i*.051;orb('Comms',(a*(.491+i*.042),2.342,.169),(.095,d,d),c,12,7)
    cord('Swift plume',[(a*.36,2.455,.16,.168),(a*.491,2.68,-.01,.129),(a*.604,2.823,-.254,.083),(a*.596,2.92,-.44,0)],'Ink',8,3)
    cord('Gold tip',[(a*.529,2.725,-.088,.121),(a*.611,2.85,-.31,.079),(a*.601,2.934,-.464,0)],'Amber',8,3)
finish('courier',.135)
