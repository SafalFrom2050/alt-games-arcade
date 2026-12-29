"""Flight equipment. Wing clips follow Mina's shoulder harness. Helmet clips
are sampled with the exact same head offset and crouch as the pilot master.
All models authored in board coordinates. A separate collection per gift.
"""
from forge import *
project('Stormback | The voices we carry')
for label,c,material in [('Brass','ffd75c',1),('Pearl','fff9e2',3),('Enamel','142446',3),
   ('Bell','ffbc38',1),('Glow','fffbcc',2),('Torch','ff7137',2),('Wake','7bffff',2),
   ('Glass','47afcf',3),('Velvet','4d214d',0),('Indigo','3927a5',0)]:
    mat(label,c,material)

# The Sunfish is the core hull. Two different sets of foils, prows, thrusters
# and lamps turn it into a long-tailed ray and a twin-boom racer.
begin('manta')
for a in [-1,1]:
    joint('foil'+str(a),(a*.38,.08,-.25),'root',
       [key(1,(0,0,-a*.03)),key(21,(0,0,a*.13)),key(45,(0,0,-a*.10)),key(61,(0,0,-a*.03))])
    def sweep(title,points,shade):
        loft(title,[(a*x,y,z,w,h) for x,y,z,w,h in points],shade,'x',12,3,.76)
    band=[(.28,.05,-.21,1.27,.078),(.69,.102,-.37,1.01,.102),(1.09,.25,-.65,.64,.072),
        (1.41,.53,-1.07,.36,.044),(1.52,.79,-1.42,.04,.012)]
    sweep('Wing, upper glaze',band,'Glass')
    sweep('Wing, deep underside',[(x,y-.044,z-.02,w*1.02,h*.95) for x,y,z,w,h in band],'Enamel')
    for side,c,r in [(1,'Brass',.051),(-1,'Wake',.036)]:
        cord('Leading ribbon',[(a*x,y,z+side*w,r) for x,y,z,w,h in band],c,6,4)
    for j in range(3):
        x=.69+j*.181
        orb('Spots',(a*x,.21+j*.07,-.26-j*.175),(.08,.042,.122-j*.016),'Wake',8,4)
    joint('root')
    cord('Ray feeler',[(a*.32,.136,.54,.102),(a*.399,.293,1.26,.147),(a*.501,.518,1.73,.082),(a*.31,.686,2.18,.006)],'Glass',9,4,.65)
    cord('Slit',[(a*.298,.19,.71,.023),(a*.395,.386,1.25,.025),(a*.5,.567,1.73,.007)],'Wake')
cord('Sting',[(0,.16,-1.22,.15),(0,.19,-1.69,.108),(0,.21,-2.18,.052),(0,.54,-2.61,0)],'Brass',9,4)
begin('comet')
for a in [-1,1]:
    for offset,shade,w in [(0,'Enamel',1),(.058,'Torch',.81),(.11,'Brass',.84)]:
        loft('Racer pontoon',[(a*x,y+offset,z,d*w,h*w) for x,y,z,d,h in [
            (.91,.288,-2.295,.12,.077),(.81,.23,-1.95,.23,.14),(.68,.17,-1.1,.225,.141),
            (.595,.12,-.22,.121,.082),(.39,.11,.82,.015,.01)]],shade,n=10,steps=3,p=.55)
    p=(a*.852,.343,-2.33)
    torus('Afterburner',p,.138,.068,'Enamel','z',12,6)
    torus('Rim',(p[0],p[1],p[2]-.061),.116,.025,'Brass','z',12,5)
    orb('Plasma',(p[0],p[1],p[2]-.027),(.104,.114,.164),'Glow',9,6)
    for j in range(2):
        x=a*(.66+j*.1)
        wedge('Splitter',(x,.24,-.75),(x,.25,-1.97),(x+a*.46,.92-j*.172,-2.39),'Torch' if j else 'Enamel',.063)
        cord('Edge strip',[(x,.284,-.75,.018),(x+a*.46,.922-j*.172,-2.39,.037)],'Brass',5,1)
    cord('Launch prong',[(a*.39,.041,.26,.077),(a*.465,.12,1.14,.122),(a*.18,.42,2.15,.058),(a*.134,.49,2.49,.005)],'Brass',8,4)
loft('Spear',[(0,.14,1.01,.45,.083),(0,.23,1.48,.412,.116),(0,.468,2,.18,.068),(0,.522,2.38,.012,.014)],'Torch',n=9,steps=4)

# Each gift has an authored silhouette and its own movement.
def vane(name,points,c,ratio=.22,detail=False):
    cord(name,points,c,8,3,ratio,(0,0,1),detail=detail)
def jewel(name,point,r,c):
    x,y,z=point
    torus(name+' setting',point,r,.026,'Brass','z',13,4)
    orb(name+' core',(x,y,z-.025),(r*.83,r*.83,r*.54),c,9,5)
palette=[
 ('salt','08abba','ff581b','ffea7b'),('orchid','42e9a5','fa3780','ffe2f2'),
 ('swift','437cf6','f2fdff','99ffff'),('forge','dc2236','ff8b10','fff185'),
 ('frost','6767ff','8cfbff','fffaff'),('pearl','2b4cbd','b585fc','9effd4'),
 ('time','5d29bc','ff9833','faff91'),('day','f31f5b','ffb72d','fff7c0'),
 ('star','27275f','fe54f5','82fff6')]
for i,(name,primary,accent,light) in enumerate(palette,1):
    begin(name)
    A,B,C=[name+' '+x for x in ('lacquer','inlay','phosphor')]
    mat(A,primary,3);mat(B,accent,1);mat(C,light,2)
    joint('body',(0,1.14,0),'root')
    joint('head',(0,2.09,.18),'body',[key(),key(19,(.18,.26,0)),key(31,(.35,.6,-.07)),key(51),key(61)])
    for a in [-1,1]:
        if i in (1,4,5):
            # Sea dragons wear curled brow horns. Forge and ice break the curve.
            length={1:.52,4:.84,5:.66}[i]
            bend=.16 if i==1 else -.26 if i==4 else -.04
            horn=[(a*.48,2.46,.111,.166),(a*.633,2.71,-.121,.157),(a*.79,2.93,-.354,.127),
                  (a*(.79+bend),2.86+length*.57,-.49,.086),(a*(.71+2*bend),2.91+length,-.425,0)]
            cord('Crest horn',horn,B,10,3,smooth=i!=5)
            cord('Luminous enamel',[(x,y,z-r*.86,r*.28) for x,y,z,r in horn],C,6,3)
            if i!=1:
                cord('Prong',[horn[2],(a*.97,3.053,-.412,.084),(a*1.06,3.21,-.54,0)],C,6,3,smooth=False)
            if i==1:
                cord('Lantern hanger',[(a*.705,2.78,-.202,.038),(a*.86,2.51,-.345,.021)],'Brass',6)
                orb('Paper lantern',(a*.86,2.381,-.345),(.122,.175,.118),B,10,6)
                torus('Wire',(a*.86,2.38,-.345),.118,.017,C,'y',12,5)
                orb('Toggle',(a*.86,2.19,-.345),(.063,.074,.044),'Brass',9,5)
        if i==2:
            for j in range(4):
                angle=j*.62
                vane('Flower petal',[(a*.485,2.62,-.045,.057),(a*(.49+.34*sin(angle)),2.64+.32*cos(angle),-.18,.154),
                      (a*(.49+.56*sin(angle)),2.72+.57*cos(angle),-.341,.004)],B if j%2 else C,.41)
            jewel('Stamen',(a*.58,2.677,-.206),.105,'Brass')
        if i==3:
            for j in range(3):
                vane('Pinion',[(a*.49,2.42,.24,.068),(a*(.62+.03*j),2.545+.13*j,-.149,.099),
                     (a*(.66+j*.08),2.67+.205*j,-.845+j*.056,.005)],B if j!=1 else A,.55)
        if i==6:
            for j in range(3):
                cord('Anemone',[(a*.498,2.494,.14,.13),(a*(.55+.13*j),2.806,-.18,.089),
                    (a*(.455+.26*j),3.241-.1*j,-.344,.029)],A,7,4)
                orb('Dewdrop',(a*(.455+.26*j),3.241-.1*j,-.344),(.099,.111,.084),C,9,6)
        if i>=7:
            for j in range(3):
                x=a*(.41-.18*j)
                vane('Diadem',[(x,2.61+.093*j,.18,.08),(x*1.39,2.84+.079*j,.12,.117),
                     (x*1.88,3.09+j*.166,.013,.008)],B if j!=1 else C,.5)
        jewel('Earpiece',(a*.503,2.382,-.045),.127,A)
    if i>=7:
        torus('Orbit',(0,3.263,.042),.7,.042,C,'y',36,5)
        jewel('Star lens',(0,3.38,0),.141,C)
    joint('body')
    torus('Compass',(0,1.59,-.627),.281,.042,B,'z',18,6)
    jewel('Guardian voice',(0,1.59,-.687),.187,C)
    if i==7:
        joint('dial',(0,1.63,-.68),'body',[key(),key(31,(0,0,pi)),key(61,(0,0,2*pi))])
        for j in range(12):
            angle=j*pi/6
            x,y=cos(angle),sin(angle)
            cord('Minute',[(x*.336,1.63+y*.336,-.667,.035),(x*.436,1.63+y*.436,-.667,.013)],C,5,1)
        torus('Timepiece',(0,1.63,-.665),.406,.029,'Brass','z',26,6)
    for a in [-1,1]:
        amp=[0,.21,.44,.3,.12,.21,.3,.08,.28,.4][i]
        joint('fan'+str(a),(a*.278,1.71,-.381),'body',
             [key(),key(19,(.02,.17*a,a*amp)),key(43,(-.09,-.16*a,-a*amp*.71)),key(61)])
        # Converging spars fasten real accessory geometry to the pack.
        cord('Shoulder clasp',[(a*.165,1.61,-.477,.097),(a*.4,1.712,-.536,.115),(a*.59,1.866,-.59,.053)],'Brass',8,3)
        if i==1:
            vane('Harbor pennant',[(a*.27,1.675,-.432,.051),(a*.711,1.82,-.63,.222),
                  (a*1.1,2.13,-.79,.136),(a*1.42,2.43,-.63,.005)],A,.27)
            vane('Piping',[(a*.32,1.56,-.465,.031),(a*.71,1.62,-.648,.05),(a*1.15,2.016,-.79,.033),(a*1.42,2.43,-.63,.004)],C)
            vane('Pennant tail',[(a*.27,1.61,-.492,.065),(a*.698,1.555,-.59,.145),(a*1.16,1.746,-.66,.007)],B,.46)
        elif i==2:
            for j in range(3):
                h=2.76-.64*j
                x=1.17+.29*(j%2)
                vane('Butterfly sail',[(a*.3,1.67,-.429,.089),(a*.79,1.76+(1-j)*.237,-.63,.224),
                       (a*x*.88,h*.81+.304,-.728,.201),(a*x,h,-.786,0)], [B,C,A][j],.32)
                vane('Vein',[(a*.3,1.67,-.53,.025),(a*.79,1.76+(1-j)*.237,-.693,.021),(a*x,h,-.786,0)],'Brass')
        elif i in (3,8,9):
            layers=6 if i==9 else 5
            for j in range(layers):
                w=j/(layers-1)
                x=a*(1.12+.69*(1-w)+(i==9)*.35)
                y=(2.755-1.47*w if i!=8 else 2.993-1.67*w)
                if i==3:y-=.3
                c=([B,A,B,C,B] if i==3 else [C,B,A,B,C] if i==8 else [C,A,B,'Pearl',B,C])[j]
                vane('Flight feather',[(a*.31,1.658,-.473,.073),(a*.746,1.773+(y-1.94)*.23,-.618,.165),
                     (x*.72,y*.69+.443,-.82,.164),(x,y,-.91-j*.055,.002)],c,.32)
                vane('Quill',[(a*.31,1.663,-.558,.041),(a*.84,1.795+(y-1.87)*.24,-.72,.032),
                     (x*.74,y*.69+.47,-.902,.013)],'Brass',.66,True)
            if i==9:
                jewel('Star',(a*.897,1.89,-.801),.172,'Glow')
                vane('Star tail',[(a*.841,1.835,-.812,.044),(a*1.32,1.35,-.92,.058),(a*1.59,1.163,-1.17,.004)],C,.76)
        elif i in (4,5):
            for j in range(4):
                x=a*(1.395-.122*j)
                y=2.67-.427*j
                z=-.743-.056*j
                l=(a*.29,1.65,-.461)
                tip=(x,y,z)
                mid=(a*.92,1.76+.18*(2-j),-.689)
                wedge('Glass blade',l,mid,tip,[A,B,C,B][j],.089)
                cord('Serration',[(*l,.033),(*tip,.021)],C,5,1)
                wedge('Blade root',l,(a*.642,1.571+.124*(2-j),-.622),mid,B,.045)
        elif i==6:
            for j in range(6):
                d=j*.48
                x,y=a*(.402+sin(d)*.905),1.71+.713*cos(d)
                vane('Conch',[(a*.312,1.64,-.513,.065),(.84*x,.81*y+.274,-.661,.156),(x,y,-.795,.061)],A if j%2 else B,.58)
                orb('Pearl',(x,y,-.793),(.082,.082,.088),C,8,4)
        elif i==7:
            for j,c in [(0,'Brass'),(1,C)]:
                torus('Escapement',(a*(.787+j*.21),1.82+j*.152,-.588-j*.074),.445-j*.064,.046-j*.019,c,'z',24,5)
            for j in range(8):
                h=j*pi/4
                orb('Hour bead',(a*(.787+.441*sin(h)),1.82+.441*cos(h),-.604),(.066,.074,.062),A,6,4)
            jewel('Clock hand',(a*.799,1.841,-.612),.151,C)
            wedge('Hour hand',(a*.69,1.83,-.655),(a*.854,1.775,-.655),(a*1.213,2.551,-.655),B,.056)
finish('regalia',.159)
