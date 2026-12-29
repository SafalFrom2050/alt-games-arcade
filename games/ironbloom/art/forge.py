"""The Stillsea prizefighters. Run in a Blender 5.2 Python environment."""
import sys,os
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
if os.environ.get('BPY_RUNTIME'):sys.path.append(os.environ['BPY_RUNTIME'])
from foundry import *
from masks import face
from lineages import crown,fan,hand

ink='2023381';iron='39405b1';coal='151c301';bone='ffebc6';brass='db833e1';gold='ffcb651';red='a034351';copper='8d42301'
mint='53eeb32';rose='ff536d';petal='ffad99';white='fff0cf2';moss='087063';jade='20ad75';lime='bfd855'
navy='13333c';teal='195559';ocher='d983301';honey='ffbd521';umber='71341d';chestnut='a04b28';cherry='c72631'
def cycle(dx=0,dy=0,dz=0,y=0):
    return [(f,(s*dx,s*dy,s*dz),(0,y*s,0)) for f,s in [(1,0),(23,1),(46,0),(68,-1),(91,0)]]

def sash(giant=False,color=cherry):
    # The two silk tails move independently. Keep both clear of the chest seal.
    r=.58 if giant else .493
    for h,tilt,col in [(1.702,.119,color),(1.808,-.167,'e24039' if not giant else color)]:
        d=V((tilt,1,0))
        rod(Y*h-.111*d,Y*h+.102*d,r,col,18,p=.85)
    for s in [-1,1]:
        x=s*.117
        z=.417 if giant else -.37
        joint('silk'+str(s),(x,1.765,z),'chest',cycle(dx=.085*s,dz=.115*s))
        rows=[]
        for j in range(12):
            f=j/11
            w=.125+.068*f
            u=.11*f if giant else .23*f
            v=1.8-f*(1.227+.108*s if giant else 1.075+.123*s)
            b=.49*f if giant else -.935*f
            t=.041*sin(f*6-.3*s)
            # Curved lengthwise fold with a narrow gold edge.
            row=[]
            for i in range(10):
                a=i*T/10
                row.append((x+s*u+w*cos(a),v+.079*cos(a)*s,z+b+t+.046*sin(a)+.033*cos(2*a)))
            rows.append(row)
        skin(rows[:-1],color)
        skin(rows[-2:],honey)

def leg(s,giant,cloth,trim):
    k=str(s);x=s*.47
    joint('hip'+k,(x,1.55,0))
    sweep([(x*.8,1.665,0,.23,.235),(x*.97,1.52,0,.316,.316),(x*1.1,1.19,.098,.347,.359),
           (x*1.2,.996,.15,.276,.308),(x*1.22,.872,.174,.226)],cloth,12)
    if not giant:
        sweep([(x*.95,1.584,0,.284),(x*1.046,1.479,.04,.345),(x*1.16,1.31,.086,.369)],ocher,12)
        rod((x*1.119,1.322,.077),(x*1.175,1.252,.093),.376,honey,12)
    joint('knee'+k,(x*1.22,.86,.18),'hip'+k)
    bulb((x*1.22,.87,.174),(.261,.281,.252),cloth,10,6)
    if giant:
        sweep([(x*.99,1.32,.079,.258),(x*1.15,1.172,.146,.371,.376),(x*1.247,.94,.18,.396,.393),
               (x*1.36,.68,.09,.316,.321),(x*1.41,.466,.027,.234,.246),(x*1.43,.36,.018,.143)],cloth,12,p=.83)
        rod((x*1.42,.27,0),(x*1.41,.409,.03),(.164,.19),trim,12)
    else:
        wraps((x*1.245,.763,.146),(x*1.415,.311,.012),.269,.162,4)
        rod((x*1.4,.213,0),(x*1.407,.372,.036),(.17,.201),umber,11)
    joint('foot'+k,(x*1.42,.27,0),'knee'+k)
    if giant:
        sweep([(x*1.42,.236,-.23,.129,.093),(x*1.42,.199,-.084,.218,.193),(x*1.42,.142,.178,.244,.143),
               (x*1.42,.104,.409,.289,.103),(x*1.42,.087,.561,.233,.063),(x*1.42,.081,.671,.063,.031)],'251c37',11)
        for j in [-1,1]:
            sweep([(x*1.42+j*.09,.21,.31,.044),(x*1.42+j*.112,.14,.505,.055),(x*1.42+j*.116,.052,.651,.015)],trim,6)
    else:
        bulb((x*1.44,.112,.163),(.253,.069,.427),ocher,11,5,.62)
        bulb((x*1.44,.212,.116),(.251,.143,.387),umber,12,6,.72)
        bulb((x*1.44,.196,.296),(.249,.128,.26),chestnut,11,6,.8)
        rod((x*1.439,.19,0),(x*1.418,.215,.028),.251,honey,11,edge=0)

def wraps(a,b,r,t,count):
    a=V(a);d=V(b)-a
    rod(a,b,(r*.86,t*.86),'bc8261',10)
    for i in range(count):
        q=i/count;j=(i+1)/count
        rod(a+d*q,a+d*j,(r+(t-r)*q,r+(t-r)*j),['ffdea6','f4c58e','ffe1ac'][i%3],11,edge=.095)

def visor(center,r,glow,trim,steel):
    a=V(center)
    rod(a-Z*.118,a+Z*.024,r,trim,24)
    bulb(a+Z*.026,(r*.913,r*.926,r*.251),steel,24,9)
    ring(a+Z*.083,Z,r*.877,r*.073,honey,24,6)
    for s in [-1,1]:
        def p(x,y):
            return tuple(a+V((s*r*x,r*y,r*(.081+.253*sqrt(max(.1,1-x*x-y*y))))))
        sweep([(*p(.156,-.184),.007),(*p(.282,-.166),.071,.022),(*p(.431,-.059),.084,.021),
               (*p(.558,.081),.053,.017),(*p(.691,.235),.002)],glow,9,side=(0,1,0))
        bulb(p(.33,-.093),(.018,.028,.027),white,7,4)

def bud():
    joint('bud',(0,3.913,0),'head',cycle(.098,dz=.134))
    sweep([(0,3.84,.013,.05),(.018,4.046,-.007,.033),(-.024,4.178,.01,.026)],moss,8)
    for s in [-1,1]:
        sweep([(.004,3.983,0,.024,.018),(.196*s,4.102,-.034,.132,.056),(.36*s,4.142,-.057,.103,.035),
               (.569*s,4.195,-.071,.002,.004)],jade if s<0 else '67b544',8,side=(0,1,0))
    for j in range(7):
        a=T*j/7;u=V((cos(a),0,sin(a)));v=Y.cross(u)
        at=Y*4.063
        sweep([(*at,.034,.039),(*(at+Y*.089+u*.128),.111,.108),(*(at+Y*.181+u*.201),.103,.077),
               (*(at+Y*.289+u*.261),.063,.044),(*(at+Y*.369+u*.269),.003,.004)],
               ['ef3457','ff56752','db2046','fd4665'][j%4],9,side=v)
    sweep([(0,4.121,0,.07),(0,4.29,0,.157),(0,4.401,0,.131),(0,4.565,.02,.002)],'ff8b962',10)

def hero():
    start('Keeper')
    joint('chest',(0,1.58,0),motion=cycle(.024,y=.03))
    bulb((0,1.575,0),(.538,.284,.411),navy,14,7)
    sweep([(0,1.754,0,.455,.387),(0,2.01,0,.473,.401),(0,2.236,0,.662,.462),
           (0,2.586,0,.872,.55),(0,2.744,0,.829,.488),(0,2.883,0,.471,.305)],teal,18)
    sweep([(0,2.004,.293,.085,.089),(0,2.25,.332,.472,.18),(0,2.61,.308,.761,.275),
           (0,2.754,.281,.677,.204),(0,2.844,.184,.289,.179)],ocher,14)
    rod((0,2.784,0),(0,2.973,0),.48,honey,18)
    # The seed bottle doubles as a readable mark when fighting from behind.
    for lo,hi,r,c in [(1.943,2.811,.457,umber),(2.046,2.733,.467,'9950241'),(2.702,2.822,.479,honey),(1.973,2.083,.48,ocher)]:
        rod((0,lo,-.54),(0,hi,-.54),r,c,18)
    joint('rotor',(0,2.46,-.84),'chest')
    sweep([(0,2.204,-1.011,.028),(0,2.384,-1.019,.029),(.033,2.441,-1.02,.023)],mint,7)
    for s in [-1,1]:
        sweep([(0,2.365,-1.013,.025),(.109*s,2.451,-1.008,.083,.021),(.208*s,2.503,-.971,.069,.018),
               (.305*s,2.547,-.907,.003,.003)],mint,8,side=(0,1,0))
    joint('head',(0,2.95,0),'chest',cycle(dy=.27))
    bulb((0,3.419,0),(.595,.58,.545),ocher,24,13)
    ring((0,3.417,-.16),Z,.549,.038,honey,26,6,ratio=.987)
    visor((0,3.377,.427),.479,mint,honey,'102c30')
    for s in [-1,1]:
        rod((s*.504,3.39,-.019),(s*.644,3.39,-.019),.185,honey,14)
        rod((s*.621,3.39,-.019),(s*.657,3.39,-.019),.108,umber,12)
    bud()
    sash()
    for s in [-1,1]:
        k=str(s)
        joint('arm'+k,(s*.955,2.704,0),'chest',cycle(.06*s,dz=.045*s))
        sweep([(s*.811,2.704,0,.206),(s*1.008,2.601,0,.343),(s*1.166,2.31,.027,.263),(s*1.27,1.97,.053,.171)],navy,12)
        wraps((1.166*s,2.32,.029),(1.269*s,1.968,.056),.308,.253,3)
        joint('shell'+k,(s*1.065,2.73,0),'arm'+k,cycle(dz=.04*s))
        sweep([(s*1.135,2.516,0,.48,.516),(s*1.116,2.659,0,.479,.521),(s*1.033,2.93,0,.395,.44),
               (s*.949,3.053,0,.266,.294),(s*.931,3.105,0,.063,.082)],ocher,16)
        ring((s*1.132,2.541,0),(s*.263,-1,0),.478,.042,honey,18,6,ratio=1.066)
        joint('elbow'+k,(s*1.27,1.96,.05),'arm'+k,cycle(.07))
        bulb((s*1.27,1.96,.05),(.233,.221,.227),navy,10,6)
        wraps((s*1.273,1.944,.061),(s*1.329,1.641,.199),.245,.255,3)
        rod((s*1.319,1.692,.166),(s*1.363,1.382,.305),(.256,.324),teal,14)
        rod((s*1.348,1.553,.234),(s*1.378,1.237,.348),(.327,.384),ocher,16)
        for u in [0,1]:
            a=V((s*(1.348+.032*u),1.54-.233*u,.244+.079*u))
            rod(a,a+V((.006*s,-.069,.023)),.336+.052*u,honey,14)
        joint('fist'+k,(s*1.38,1.25,.35),'elbow'+k)
        bulb((s*1.366,1.068,.433),(.365,.331,.386),'9b4927',14,9,.704)
        bulb((s*1.319,.992,.566),(.321,.24,.259),'9b4927',12,7,.796)
        bulb((s*1.057,1.067,.444),(.163,.207,.209),umber,11,6,.84)
        leg(s,False,navy,gold)
    export(.31)


def emblem(p,r,trim,eye):
    a=V(p)
    rod(a-Z*.132,a+Z*.017,r,'531d2b',20)
    rod(a-Z*.058,a+Z*.056,r*.964,trim,22)
    rod(a+Z*.037,a+Z*.074,r*.756,'5e243c',18)
    bulb(a+Z*.059,(r*.662,.091,r*.662),eye,18,8,axis=Z)
    ring(a+Z*.061,Z,r*.766,.018,'fff0ba1',20,5,detail=True)

def titan(idx,name,shade,main,trim,eye):
    start(name,(6*idx+7,0,0))
    color=['682948','245e60','65202e','414280','3e4773','9e383c','592950','275572','956947','306068'][idx]
    belt=['bd2639','e24050','f35429','ec8384','f64d49','107474','eb4c44','db5829','9c263a','cf3333'][idx]
    joint('chest',(0,1.58,0),motion=cycle(.056,y=.046))
    depth=[1,.913,1.18,.88,.78,1.187,.921,1.08,1.04,.926][idx]
    # A tapered tunic with a narrow belt. Colour blocking carries to the side view.
    sweep([(0,1.471,0,.583,.432),(0,1.873,0,.457,.377),(0,2.121,0,.597,.41),(0,2.444,.033,.831*depth,.579),
           (0,2.66,.016,.932*depth,.535),(0,2.807,0,.795*depth,.482),(0,2.919,0,.467,.342)],shade,18,p=.86)
    for s in [-1,1]:
        sweep([(.168*s,1.844,.381,.049,.014),(.33*s,2.103,.381,.057,.036),(.654*s,2.391,.402,.101,.073),
               (.836*s,2.648,.273,.084,.046),(.529*s,2.869,-.036,.035)],color,8)
    sweep([(0,2.638,0,.437,.322),(0,2.863,-.046,.351,.31),(0,3.197,-.123,.286,.26),
           (0,3.452,-.071,.251,.291)],color,14)
    rod((0,2.794,0),(0,2.89,-.035),(.437,.385),trim,16)
    joint('rotor',(0,2.453,.686),'chest',cycle(dz=.35))
    emblem((0,2.453,.647),.356,trim,eye)
    joint('head',(0,2.9,0),'chest',cycle(.06,.145))
    face(idx,shade,main,trim,eye)
    sash(True,belt)
    for s in [-1,1]:
        k=str(s)
        joint('horn'+k,(s*.355,3.419,.158),'head',cycle(dz=.032*s))
        crown(idx,s,shade,main,trim,eye)
        joint('wing'+k,(s*.412,2.76,-.416),'chest',cycle(dy=.39*s,dz=.11*s))
        fan(idx,s,shade,main,trim,eye)
        joint('arm'+k,(s*1.004,2.705,0),'chest',cycle(.073*s,dz=.04*s))
        sweep([(s*.91,2.754,0,.26),(s*1.092,2.581,.002,.273*depth),(s*1.181,2.296,.037,.247*depth),
               (s*1.273,2.04,.084,.171),(s*1.309,1.923,.103,.16)],color,12)
        if idx in (2,5,8):
            # Heavy schools wear a short, padded sleeve. Lean fliers keep bare arms.
            sweep([(s*.946,2.74,0,.221),(s*1.094,2.559,.031,.302),(s*1.212,2.239,.042,.274)],shade,11)
            rod((s*1.203,2.292,.04),(s*1.231,2.222,.042),.28,trim,11)
        joint('shell'+k,(s*1.142,2.72,.05),'arm'+k,cycle(dz=.06*s))
        # The upturned edge points away from the camera-facing, circular seal.
        shell=[]
        for y,w,d,lift,x in [(2.49,.571,.544,.228,1.16),(2.571,.56,.539,.201,1.152),
                            (2.787,.451,.462,.105,1.054),(2.981,.343,.313,.008,.899),(3.17,.117,.117,-.078,.712)]:
            shell.append([(s*(x+w*cos(j*T/16)),y+lift*cos(j*T/16),d*sin(j*T/16))for j in range(16)])
        skin(shell[:2],trim);skin(shell[1:],main)
        joint('seal'+k,(s*1.259,2.711,.519),'shell'+k)
        emblem((s*1.244,2.711,.472),.216,trim,eye)
        joint('elbow'+k,(s*1.309,1.925,.102),'arm'+k,cycle(.08))
        bulb((s*1.304,1.941,.107),(.184,.183,.174),color,11,6)
        sweep([(s*1.298,1.947,.095,.152),(s*1.342,1.759,.154,.21*depth),(s*1.341,1.609,.227,.234*depth),
               (s*1.365,1.331,.334,.158),(s*1.364,1.054,.439,.141)],color,11)
        rod((s*1.364,1.241,.379),(s*1.36,1.087,.437),(.184,.181),trim,12)
        joint('fist'+k,(s*1.359,1.07,.441),'elbow'+k)
        hand(idx,s,color,main,trim,shade)
        leg(s,True,color if idx not in (1,4,7,9) else shade,trim)
    export(.333)

if __name__=='__main__':
    init('The Flooded Conservatory')
    hero()
    for j,args in enumerate([
        ('Stag','301932','323056','f5ad4b1','ff4b402'),
        ('Lotus','143349','117064','ffc4601','ff79922'),
        ('Ram','481f2a','a42e1b','eb97321','ff65252'),
        ('Moth','292339','334f93','a9f5df1','fff78c2'),
        ('Heron','31294b','96cec4','ffc0761','ff62332'),
        ('Crab','1b3546','bd3a2a','ffb6431','6afaff2'),
        ('Cobra','292046','7b367f','e69b4a1','56fff22'),
        ('Wolf','171f31','376280','70c2c51','ff73282'),
        ('Crown','343448','d4ad75','f5aa451','f455762'),
        ('Rival','192737','34697a','d895421','f65d462')
    ]):titan(j,*args)
    finish('giants')
