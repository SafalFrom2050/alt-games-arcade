"""Moss, a miniature garden courier. Modeled at rest in Blender."""
from forms import *
from math import asin

def skeleton():
    bone('Root',None,(0,.48,0),(0,.64,0))
    bone('Chest','Root',(0,.61,0),(0,1.064,0))
    bone('Head','Chest',(0,1.064,0),(0,1.56,0))
    bone('Cap','Head',(0,1.56,0),(.018,1.89,-.012))
    bone('LeafA','Cap',(.018,1.89,-.012),(-.31,2.18,.063))
    bone('LeafB','Cap',(.018,1.89,-.012),(.215,2.024,.059))
    bone('Bell','Chest',(0,1.025,-.219),(0,.92,-.26))
    bone('Pack','Chest',(0,.947,.185),(0,.652,.268))
    bone('Parcel','Pack',(0,.83,.375),(0,.94,.375))
    for s,side in ((-1,'L'),(1,'R')):
        bone('Ear'+side,'Head',(s*.296,1.217,-.09),(s*.445,1.32,-.115))
        bone('Arm'+side,'Chest',(s*.18,.966,0),(s*.279,.81,0))
        bone('Fore'+side,'Arm'+side,(s*.279,.81,0),(s*.371,.655,-.015))
        bone('Hand'+side,'Fore'+side,(s*.36,.674,-.013),(s*.415,.54,-.056))
        bone('Leg'+side,'Root',(s*.121,.496,0),(s*.134,.324,-.009))
        bone('Shin'+side,'Leg'+side,(s*.134,.324,-.009),(s*.143,.13,.003))
        bone('Boot'+side,'Shin'+side,(s*.143,.13,.003),(s*.15,.076,-.175))
    bone('TailA','Chest',(-.199,1.036,.028),(-.391,1.10,.085))
    bone('TailB','TailA',(-.391,1.10,.085),(-.627,1.063,.163))
    bone('TailC','Chest',(-.199,1.036,.028),(-.437,.985,.093))
    bone('TailD','TailC',(-.437,.985,.093),(-.691,.855,.228))
    bone('Thorn','HandR',(.398,.596,-.055),(.468,.744,-.293))
    bone('Mantle','Chest',(0,1.003,.159),(0,.751,.212))
    bone('Fringe','Mantle',(0,.751,.212),(0,.39,.347))
    bone('Sling','Pack',(.217,.75,.306),(.292,.981,.313))
    bone('Shield','HandL',(-.398,.596,-.055),(-.497,.65,-.124))

def leaf(name,mat,bone,axis,path,width,vein=True):
    """A velvet leaf with a folded profile, pinched tip and raised midrib."""
    rows,spine=[],[]
    n=10
    for i in range(n+1):
        t=i/n
        p = V(path(t))
        T=(V(path(t+.001))-V(path(t-.001))).normalized()
        N=V(axis)
        U=T.cross(N).normalized()
        N=U.cross(T)
        w=width*sin(pi*t)**.84
        def vert(a):
            q=sin(a)
            return p+U*(q*w)+N*w*(cos(a)*.23+.33*(1-abs(q))+.17*q*q)
        if i and i<n:
            rows.append([vert(a) for a in circle(8)])
            spine.append(vert(0))
        else:
            rows.append([p])
    loft(name,mat,bone,rows)
    if vein:
        tube(name+' • rib','Vein',bone,spine,[width*(.061-.0055*i) for i in range(n-1)],4)

def hood():
    # Outside-in seam around a convex face, with a deeper hood behind.
    H=1.331
    profile=[(-.222,.241,.198),(-.254,.251,.208),(-.257,.261,.218),
             (-.248,.272,.226),(-.226,.283,.238),(-.194,.302,.249),
             (-.108,.337,.282),(.003,.347,.301),(.12,.327,.283),
             (.211,.28,.244),(.283,.205,.184),(.325,.144,.126),(.347,.077,.064),(.354,0,0)]
    def ring(a,r):
        z,x,y=r
        return (x*sin(a)*(1-.055*cos(a)),H+y*cos(a),z)
    loft('Walnut hood','Hood','Head',[[ring(a,p) for a in (circle(28) if p[1] else [0])] for p in profile])
    def edge(t):
        return ring(t*tau,(-.246,.276,.23))
    stitches('Head',edge,36,.0025,.18,.82,'Copper')
    tube('Hood piping','Hem','Head',[ring(a,(-.255,.251,.207)) for a in circle(32)],.005,5,True,up=(0,0,1))
    # Two tailored seams framing the satchel in chase view.
    for s,side in [(-1,'L'),(1,'R')]:
        points=[]
        for n in (1,-1):
            for z,rx,ry in (profile[7:12] if n==1 else reversed(profile[7:11])):
                a=asin(.144/rx)
                points.append(V((s*.144*(1-.055*cos(a)*n),H+ry*cos(a)*n,z+.0015)))
        def line(t):
            f=t*(len(points)-1)
            i=min(len(points)-2,int(f))
            return points[i].lerp(points[i+1],f-i)
        tube('Back seam','Hem','Head',points,.006,5)
        stitches('Head',lambda t:line(t)+V((0,0,.005)),22,.0024,mat='Copper')
        j='Ear'+side
        leaf('Leaf ear','Shadeleaf',j,(0,0,-1),
             lambda t:(s*(.272+.211*t),1.203+.136*t*t+.032*sin(t*pi),-.051-.052*sin(t*pi)),.079)
    orb('Velvet face','Face','Head',(0,H,-.132),(.289,.239,.235),26,15)
    def z(x,y):
        return -.132-.235*sqrt(1-(x/.289)**2-((y-H)/.239)**2)
    for s in (-1,1):
        x=s*.127
        orb('Firefly eye','Eye','Head',(x,1.373,z(x,1.373)-.004),(.048,.078,.021),16,10,(.158,-s*.396,0))
        for i,(u,y,r) in enumerate([(.172,1.274,.014),(.208,1.294,.0103)]):
            orb('Freckle','Freckle','Head',(s*u,y,z(u,y)-.001),(r,r,.006),8,5,(-.194,-s*.64,0))
    smile=[]
    for j in range(11):
        x=(j-5)*.00859
        y=1.263+.021*(j/5-1)**2
        smile.append((x,y,z(x,y)-.001))
    tube('Seed smile','Smile','Head',smile,.0068,6)
    for p in [smile[0],smile[-1]]:
        bead('Smile dimple','Smile','Head',p,.0069)

def cap():
    def ripple(a):
        return .164*cos(a)+.022*cos(2*a)+.021*sin(3*a+.38)+.009*cos(6*a+.1)
    def top(a,t):
        r=.515*sin(t*1.459)*(.827+.173*t**5)
        r*=1+.022*sin(4*a+.3)*t**3+.018*sin(2*a-.32)
        y=1.897-.396*(1-cos(t*1.35))/(1-cos(1.35))+ripple(a)*t**1.89
        return V((r*sin(a)+.018*(1-t),y,-r*cos(a)*.987-.012*(1-t)))
    def normal(a,t):
        T=top(a,t+.0001)-top(a,t-.0001)
        U=top(a+.0001,t)-top(a-.0001,t)
        return U.cross(T).normalized()
    # Flared crown rolls into a stitched golden edge and a pleated lining.
    loft('Poppy cap','Hat','Cap',[[top(0,0)]]+[[top(a,t/13) for a in circle(40)] for t in range(1,14)])
    rim=[]
    for a in circle(48):
        p=top(a,1)
        rim.append((p.x,p.y-.024,p.z))
    tube('Honey brim','Rim','Cap',rim,.038,9,True,1.14,up=(0,1,0))
    def hem(t):
        a=t*tau
        p=top(a,1)
        return (p.x+.023*sin(a),p.y+.009,p.z-.023*cos(a))
    stitches('Cap',hem,76,.00235)
    gills=[]
    for x,y,k in [(.995,-.012,.1),(.944,-.048,.45),(.87,-.073,1),(.745,-.085,1),(.568,-.076,.74),(.37,-.052,.23),(.19,-.023,0)]:
        row=[]
        for i,a in enumerate(circle(80)):
            p=top(a,1)
            d=k*(.0065 if i%2 else -.0065)
            row.append((p.x*x,1.499+y+d+ripple(a)*x,p.z*x))
        gills.append(row)
    loft('Fluted lining','Lining','Cap',gills)
    # Raised, fitted cream appliques follow the actual cap curvature.
    spots=[
        (.21,.366,.031),(-.56,.51,.063),(.77,.683,.066),(1.49,.43,.043),
        (-1.06,.746,.034),(-1.73,.617,.072),(2.06,.654,.043),(2.78,.471,.069),
        (-2.4,.43,.04),(-2.804,.746,.063),(.13,.761,.029),(-.39,.828,.022),
        (1.422,.839,.027),(2.48,.826,.029),(-2.035,.805,.023),(-2.111,.23,.034)]
    for j,(a,t,r) in enumerate(spots):
        da=r/.5*(1/(sin(t*1.459)*.87))
        dt=2*r/(top(a,t+.01)-top(a,t-.01)).length*.010
        def tuft(b,rho,offset):
            u,v=a+sin(b)*da*rho,t+cos(b)*dt*rho
            return top(u,v)+normal(u,v)*offset
        rows=[]
        for rho,offset in ((.91,-.008),(1,.002),(.84,.009),(.52,.012)):
            rows.append([tuft(b,rho,offset) for b in circle(12 if r>.04 else 9)])
        loft('Cream fleck','Spot','Cap',rows+[[tuft(0,0,.013)]])
    tube('Stem','Shadeleaf','Cap',[(.018,1.854,-.012),(.013,1.922,-.01),(.008,1.956,-.007)],[.027,.022,.013],8)
    leaf('Sprout • sun','Leaf','LeafA',(.42,.25,-1),
         lambda t:(.019-.346*t+.03*sin(t*pi*1.59),1.893+.293*t+.096*sin(pi*t),-.012+.09*t*t),.098)
    leaf('Sprout • bud','Leaf','LeafB',(-.264,.34,-1),
         lambda t:(.016+.217*t,1.89+.121*t+.046*sin(pi*t),-.008-.054*t),.052)

def jacket():
    # Two high side points and dipped leaf panels, like an inverted corolla.
    def hem_delta(a):
        return .087*(1-abs(sin(2*a))**.58)
    def skirt(x,y,z,a):
        return x,y+hem_delta(a)*clamp((.676-y)/.23),z
    profile=[(.455,.25,.222),(.45,.278,.243),(.458,.296,.254),(.479,.297,.255),
             (.56,.273,.237),(.69,.235,.208),(.741,.232,.206),(.87,.23,.202),
             (.967,.219,.193),(1.013,.171,.15),(1.04,.123,.111)]
    bodice=('Root','Chest',lambda x,y,z:(y-.61)*4.1)
    turned('Postmaster coat','Jade',bodice,profile,40,skirt)
    def edge(t):
        a=t*tau
        return (.288*sin(a),.467+hem_delta(a),-.253*cos(a))
    tube('Scalloped hem','Trim','Root',[edge(i/64) for i in range(64)],.019,7,True,up=(0,1,0))
    stitches('Root',lambda t:(.293*sin(t*tau),.5+hem_delta(t*tau),-.252*cos(t*tau)),56,.0022,mat='Emerald')
    tube('Pleat','Trim',bodice,[(0,.528,-.255),(0,.579,-.246),(0,.653,-.224),(0,.716,-.212)],.009,6)
    tube('Seam','Dark teal',bodice,[(0,.76,-.204),(0,.886,-.2),(0,.965,-.192)],.004,5)
    turned('Belt','Chestnut',bodice,[(.684,.233,.199),(.688,.25,.225),(.701,.253,.226),(.761,.248,.222),(.772,.24,.214),(.772,.221,.199)],24)
    for y in (.7,.758):
        tube('Belt welt','Copper',bodice,[(.251*sin(a),y,-.224*cos(a)) for a in circle(24)],.004,4,True,up=(0,1,0))
    buckle('Belt buckle',bodice,(0,.726,-.231),.063,.05,.0105)
    orb('Belt pin','Gold',bodice,(0,.725,-.238),(.039,.007,.009),7,4)
    for s in (-1,1):
        path=[(s*x,y,z) for x,y,z in [(.211,.766,-.091),(.189,.797,-.134),(.16,.851,-.154),(.147,.946,-.151),(.149,1.004,-.069),(.147,1.017,.029),(.153,.965,.162),(.163,.803,.223)]]
        tube('Shoulder strap','Chestnut','Chest',path,.03,8,False,.36,(0,0,1))
        buckle('Strap adjuster','Chest', (s*.162,.861,-.161),.027,.021,.006)
    # The scarf is two padded bands with crossed folds across the throat.
    for s in (-1,1):
        path=[]
        for a in circle(32):
            r=.196+.013*cos(3*a+s)
            path.append((sin(a)*r,1.045+s*.029+s*.016*sin(2*a),-cos(a)*r))
        tube('Marigold wrap','Collar','Chest',path,.051,9,True,1.1,(0,1,0))
    orb('Scarf knot','Collar','Chest',(-.193,1.034,.019),(.074,.073,.082),10,6)
    for j in range(2):
        bone1,bone2=('TailA','TailB') if not j else ('TailC','TailD')
        joint=(bone1,bone2,lambda x,y,z:(-x-.315)*5)
        rows=[]
        for i in range(15):
            t=i/14
            x=-.203-t*(.426+.073*j)
            y=1.042+.042*sin(t*6.2-j*.33)+(.047 if not j else -.167)*t+(.025 if not j else -.04)*sin(pi*t)
            z=.026+(.134+.069*j)*t*t
            w=.056*(sin(pi*t)**.59+.27*(1-t))
            section=[]
            for a in circle(8):
                section.append((x,y+w*sin(a),z+w*(.32*cos(a)+.31*sin(a+t*5))))
            rows.append(section if i<14 else [(x,y,z)])
        loft('Silk streamer','Collar',joint,rows)
    # Sunbell brooch. A gold rim, keyhole and clapper read even in a dim tunnel.
    for i in range(8):
        a=tau*i/8
        orb('Ray','Gold','Chest',(.079*sin(a),.988+.079*cos(a),-.234),(.017,.046,.018),6,4,(0,0,-a))
    orb('Sunbell','Gold','Bell',(0,.979,-.272),(.072,.075,.075),14,9)
    tube('Sunbell lip','Bright gold','Bell',[(.072*sin(a),.973,-.272-.074*cos(a)) for a in circle(18)],.006,6,True,up=(0,1,0))
    bead('Bell key','Sole','Bell',(0,.957,-.343),.012)
    tube('Keyhole','Sole','Bell',[(0,.957,-.344),(0,.931,-.329),(0,.917,-.313)],.0044,5)

def buckle(name,joint,pos,w,h,r):
    pts=[]
    for sx,sy in ((1,1),(-1,1),(-1,-1),(1,-1)):
        corner=[(.96,.65),(.88,.89),(.71,.97)]
        if sx*sy<0: corner.reverse()
        for x,y in corner:
            pts.append((pos[0]+sx*w*x,pos[1]+sy*h*y,pos[2]))
    tube(name,'Gold',joint,pts,r,6,True,up=(0,0,1))

def arms():
    for s,side in ((-1,'L'),(1,'R')):
        sleeve=('Arm'+side,'Fore'+side,lambda x,y,z:(.869-y)*8.4)
        hand='Hand'+side
        def at(t):
            return (s*(.176+t*.174),.978-t*.281,-.012*t)
        tube('Jacket sleeve','Emerald',sleeve,[at(t) for t in (-.14,-.083,.06,.3,.65,.874,1)],
             [.05,.077,.091,.092,.096,.104,.103],12)
        tube('Sleeve cuff','Trim','Fore'+side,[at(t) for t in (.849,.876,.934,1,1.022)],
             [.099,.11,.111,.105,.092],12)
        tube('Wrist','Oak','Fore'+side,[at(t) for t in (.99,1.13,1.29)],[.069,.08,.069],10)
        # Soft thumbs, finger pads and knuckle stitching.
        orb('Mitten palm','Glove',hand,(s*.387,.612,-.033),(.081,.101,.088),11,7,(.23,0,s*.42))
        for j in (-1,0,1):
            orb('Finger','Glove',hand,(s*(.409-.005*abs(j)),.563+.011*abs(j),-.037+j*.05),(.059,.065,.038),8,5,(.1,0,s*.39))
        orb('Thumb','Chestnut',hand,(s*.337,.598,-.096),(.05,.065,.045),8,5,(-.34,.21,s*.1))
        for j in range(3):
            tube('Glove stitch','Copper',hand,[(s*(.453+j*.005),.639-j*.027,-.05),(s*(.459+j*.005),.625-j*.027,-.05)],.0024,4)

def boots():
    for s,side in ((-1,'L'),(1,'R')):
        thigh,shin,foot = 'Leg'+side,'Shin'+side,'Boot'+side
        joint=(thigh,shin,lambda x,y,z:(.388-y)*8.64)
        tube('Knee','Trouser',joint,[(s*.121,.50,.002),(s*.126,.433,0),(s*.134,.341,-.009),(s*.138,.274,.002),(s*.143,.197,.004)],
             [.095,.108,.087,.079,.074],12)
        orb('Knickers','Trouser',thigh,(s*.12,.462,0),(.136,.117,.143),11,6)
        tube('Boot shaft','Oak',shin,[(s*.141,.094,0),(s*.142,.142,0),(s*.14,.219,.002),(s*.137,.267,.003)],
             [.091,.096,.097,.096],12)
        def ankle(x,y,z,a):
            return x+s*.139,y+.009*sin(a)*s,z
        turned('Boot cuff','Copper',shin,[(.199,.096,.097),(.202,.117,.123),(.211,.126,.129),
               (.275,.124,.126),(.296,.113,.12),(.299,.098,.1)],14,ankle)
        stitches(shin,lambda t:(s*.139+.126*sin(t*tau),.219+.009*sin(t*tau)*s,-.127*cos(t*tau)),18,.0026)
        def last(x,y,z,a):
            return (x*(1-.31*z)+s*(.142-z*.07),y,z-.051)
        turned('Boot sole','Sole',foot,[(.006,.094,.151),(.01,.114,.178),(.019,.12,.186),
               (.045,.121,.186),(.053,.116,.177),(.055,.098,.164)],16,last)
        turned('Waxed boot','Oak',foot,[(.044,.112,.176),(.059,.122,.18),(.102,.116,.169),
               (.149,.103,.137,0,.012),(.17,.094,.101,0,.046),(.17,.076,.084,0,.05)],16,last)
        orb('Toecap','Chestnut',foot,(s*.154,.091,-.148),(.114,.078,.092),12,7,
            warp=lambda x,y,z:(x,max(-.041,y),z))
        tube('Toe welt','Ginger',foot,[last(.12*sin(a),.051,-.185*cos(a),a) for a in circle(18)],.0043,5,True,up=(0,1,0))

def satchel():
    # A leather envelope over a softly rounded box and two side pockets.
    def box(name,mat,p,r):
        orb(name,mat,'Pack',p,r,16,10,power=.34)
    box('Mail bag','Oak',(0,.751,.257),(.207,.178,.112))
    box('Bag pocket','Chestnut',(0,.736,.322),(.182,.142,.061))
    for s in (-1,1):
        box('Side gusset','Chestnut',(s*.192,.744,.264),(.031,.125,.083))
        tube('Gusset strap','Copper','Pack',[(s*.224,.675,.267),(s*.225,.761,.265),(s*.222,.863,.265),(s*.194,.916,.264)],
             [.022,.025,.025,.023],7,False,.36,(1,0,0))
        tube('Gusset clasp','Gold','Pack',[(s*.236,.779+.024*signpow(cos(a),.59),.262+.03*signpow(sin(a),.59)) for a in circle(12)],.0059,5,True,up=(1,0,0))
        tube('Bag welt','Ginger','Pack',[(s*.134,.6,.371),(s*.157,.614,.371),(s*.169,.639,.371),(s*.169,.773,.371)],.004,5)
    def flap(u,v):
        drop=(.108-.102*u*u)*v
        y=.898-.147*v+.097*v-drop
        z=.361+.036*sin(1.7*v)-.031*u**4
        return (.201*u,y,z)
    rows=[]
    for i in range(19):
        u=i/9-1
        row=[]
        for v,k in [(0,0),(.06,.009),(.56,.013),(.95,.012),(1,.003),(1,-.012),(.5,-.052),(0,-.055)]:
            x,y,z=flap(u,v)
            row.append((x,y,z+k))
        rows.append(row)
    loft('Envelope flap','Copper','Pack',rows)
    def edge(t):
        x,y,z=flap(t*2-1,1)
        return x,y,z+.005
    def stitch(t):
        x,y,z=flap(t*2-1,.893)
        return x,y,z+.014
    tube('Envelope edge','Ginger','Pack',[edge(j/24) for j in range(25)],.0067,6)
    stitches('Pack',stitch,26,.0028)
    # Folded map. The two scroll ends curl inward rather than ending in flat disks.
    tube('Rolled map','Mail','Pack',[(x,.964,.267) for x in [-.239,-.236,-.227,.227,.236,.239]],
         [.059,.073,.082,.082,.073,.059],16)
    for s in (-1,1):
        spiral=[]
        for j in range(41):
            t=j/40
            a=t*tau*2.26
            r=.069-.066*t
            spiral.append((s*.24,.964+r*cos(a),.267+r*sin(a)))
        tube('Map spiral','Parchment','Pack',spiral,.009,5)
        tube('Scroll strap','Oak','Pack',[(s*x,.964,.267) for x in [.109,.116,.153,.161]],
             [.082,.092,.092,.082],14)
        buckle('Scroll buckle','Pack',(s*.135,.924,.352),.027,.022,.0068)
    for j in range(4):
        a=tau*j/4
        orb('Leaf clasp','Gold','Pack',(.055*sin(a),.791+.055*cos(a),.415),(.025,.046,.008),7,5,(0,0,-a))
    tube('Bezel','Bright gold','Pack',[(.049*sin(a),.791+.049*cos(a),.427) for a in circle(18)],
         .009,6,True,up=(0,0,1))
    orb('Compass pearl','Dew','Pack',(0,.791,.428),(.046,.046,.034),14,8)
    bead('Dew glint','Glint','Pack',(-.013,.808,.457),.009)
    # A letter tucks over the flap when carrying a timed Night Post delivery.
    orb('Express mail','Parchment','Parcel',(0,.86,.448),(.154,.073,.013),14,9,(0,0,.12),.28)
    for s in (-1,1):
        tube('Letter fold','Copper','Parcel',[(s*.149,.918+s*.019,.462),(0,.848,.465)],.005,4)
    bead('Wax seal','Seal','Parcel',(0,.845,.465),.027)

def tools():
    # A faceted thorn blade in a guard of two unfurling leaves.
    h=V((.398,.596,-.055))
    d=V((.252,.658,-.551)).normalized()
    u=V((.93,-.36,0)).normalized()
    n=d.cross(u).normalized()
    def loc(t,x=0,z=0):
        return h+t*d+x*u+z*n
    tube('Wrapped thorn','Chestnut','Thorn',[loc(t) for t in (-.214,-.187,.121,.167)],[.031,.047,.043,.036],9)
    for t in (-.205,-.168,.152):
        tube('Handle ring','Gold','Thorn',[loc(t-.01),loc(t+.01)],.053,9)
    bead('Pommel dew','Dew','Thorn',loc(-.237),.036)
    for s in (-1,1):
        leaf('Fern hilt','Gold','Thorn',n,lambda t:loc(.167+t*t*.098,s*.153*t),.047,False)
    blade=[]
    for t,r in ((.17,.029),(.253,.085),(.367,.074),(.73,.033),(.978,.002)):
        blade.append([loc(t,x*r,z*r) for x,z in [(0,.54),(.74,.23),(1,0),(.74,-.23),(0,-.54),(-.74,-.23),(-1,0),(-.74,.23)]])
    loft('Thorn lance','Steel','Thorn',blade)
    for s in (-1,1):
        tube('Honed edge','Bright steel','Thorn',[loc(t,s*w) for t,w in ((.253,.084),(.367,.074),(.73,.034),(.978,0))],
             [.007,.009,.005,.001],5)
        tube('Reed flute','Groove','Thorn',[loc(t,0,s*.54*r) for t,r in ((.241,.082),(.37,.074),(.648,.043))],
             [.008,.012,.001],5)
    bead('Quillon','Bright gold','Thorn',loc(.185),.061)
    # Acorn shield. Ridged quarters and a little embossed leaf.
    block='Shield'
    orb('Acorn buckler','Chestnut',block,(-.468,.648,-.082),(.083,.253,.217),15,9)
    tube('Buckler rim','Gold',block,[(-.488,.648+.249*cos(a),-.082+.216*sin(a)) for a in circle(26)],
         .015,6,True,up=(1,0,0))
    for j in range(6):
        a=tau*j/6
        bead('Brass tack','Gold',block,(-.519,.648+.203*cos(a),-.082+.174*sin(a)),.014)
    leaf('Shield badge','Gold',block,(-1,0,0),lambda t:(-.547,.514+.276*t,-.015-.149*t),.073,False)
    tube('Badge rib','Bright gold',block,[(-.579,.534,-.03),(-.585,.652,-.094),(-.57,.772,-.15)],.006,5)

def rain_kit():
    # Curved, split-leaf oilskin fitted behind the shoulders. The satchel
    # straps cross over it, leaving the turquoise compass visible in rain.
    fabric=('Mantle','Fringe',lambda x,y,z:(.746-y)*4.62)
    def cape(t,u,d=0):
        a=abs(u)
        scallop=.028*(1-cos(3*pi*u))+.104*a**1.43
        y=1.012-.078*a-t*(.622-.113*a-scallop)
        x=u*(.232+.172*t**.66)
        z=.169-.136*a*a+(.159+.16*a)*t+.024*cos(3*pi*u)*t-.039*sin(pi*t)*cos(u*2.6)
        return V((x,y,z+d))
    rows=[]
    for j in range(12):
        t=j/11
        rows.append([cape(t,i/15,.01) for i in range(-15,16)]+[cape(t,i/15,-.01) for i in range(15,-16,-1)])
    loft('Dew mantle','Oilskin',fabric,rows)
    tube('Lime scallops','Vein',fabric,[cape(1,i/20) for i in range(-20,21)],.014,6)
    for s in (-1,1):
        tube('Cape binding','Shadeleaf',fabric,[cape(i/15,s) for i in range(16)],.011,6)
        for j in (1,2):
            vein=[]
            for i in range(12):
                t=i/11
                vein.append(cape(.47+.465*t,s*(.37+t*(.292 if j==1 else .55)),.01))
            tube('Rain channel','Leaf',fabric,vein,[.006*(1-i/13) for i in range(12)],5)
        p=cape(.864,.69*s,.032)
        bead('Drop of rain','Dew',fabric,p,.022)
        bead('Catchlight','Glint',fabric,p+V((-.006,.009,.018)),.004)
    # The twig fork hangs off the right side of the mail bag, bound in silk.
    j='Sling'
    def fork(x,y,z=0):
        return V((.214+x+.326*(y-.732),y,.306+z))
    tube('Hawthorn stock','Oak',j,[fork(0,y) for y in (.636,.706,.838,.904)],[.018,.026,.021,.026],8)
    tube('Hawthorn grip','Copper',j,[fork(0,y) for y in (.65,.664,.796,.81)],[.021,.032,.031,.021],8)
    tube('Pocket loop','Chestnut',j,[(.175,.745,.362),(.221,.749,.351),(.243,.752,.316),(.223,.754,.259),(.19,.75,.228)],
         .032,7,False,.47,(0,0,1))
    for s in (-1,1):
        tube('Thorn tine','Copper',j,[fork(x*s,y) for x,y in ((0,.888),(.027,.926),(.065,.969),(.091,1.051))],
             [.024,.023,.021,.017],7)
        for y in (.997,1.018,1.039):
            tube('Silk binding','Mail',j,[fork(.081*s,y-.01),fork(.088*s,y+.01)],.024,6)
        tube('Silk string','Spot',j,[fork(.079*s,1.025),fork(.014*s,.976,.024)],.0068,5)
    orb('Seed sling','Chestnut',j,fork(0,.971,.029),(.038,.027,.021),8,5)
    bead('Seed','Gold',j,fork(0,.984,.042),.021)

def model():
    start()
    skeleton()
    hood()
    cap()
    jacket()
    arms()
    boots()
    satchel()
    tools()
    rain_kit()
    return rig()
