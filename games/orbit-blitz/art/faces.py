"""Sculpted facial planes, curved inlays and flexible fins for the Sunseed League."""
from forge import *

def stroke(c,points,radii,side=(0,1,0),n=9,steps=3):
    # The same Catmull-Rom spine guides both edges of a tapered fin.
    data=[(*v,*r) for v,r in zip(points,radii)]
    rows=[]
    for j,(p,q) in enumerate(zip(data,data[1:])):
        a=data[max(0,j-1)];b=data[min(len(data)-1,j+2)]
        for k in range(steps+(j==len(data)-2)):
            t=k/steps
            rows.append([u+.5*((v-o)*t+(2*o-5*u+4*v-z)*t*t+(-o+3*u-3*v+z)*t**3) for o,u,v,z in zip(a,p,q,b)])
    shape=[]
    for j,(x,y,z,w,h) in enumerate(rows):
        d=V(rows[min(len(rows)-1,j+1)][:3])-V(rows[max(0,j-1)][:3])
        b=d.cross(V(side)).normalized();r=b.cross(d).normalized()
        shape.append([V((x,y,z))+r*max(.001,w)*cos(tau*k/n)+b*max(.001,h)*sin(tau*k/n) for k in range(n)])
    rings(c,shape,n)

def eyes_and_smile(i,skin,dark,belly,iris):
    # Continuous cheek, jaw and brow. The eyes and muzzle follow the curvature
    # in both directions so they read in profile without external eyeballs.
    joint(2)
    W=[.542,.527,.533,.572,.527,.501,.557,.537,.54,.525,.551,.512][i]
    rows=[(0,1.459,.094,.037,.069),(0,1.484,.102,W*.34,.19),(0,1.544,.072,W*.624,.326),
          (0,1.627,.048,W*.809,.428),(0,1.756,.021,W*.954,.486),(0,1.854,.008,W,.493),
          (0,1.971,-.013,W*.99,.481),(0,2.088,-.032,W*.938,.446),(0,2.187,-.032,W*.805,.377),
          (0,2.263,-.041,W*.586,.278),(0,2.314,-.046,W*.306,.151),(0,2.329,-.05,.031,.032)]
    loft(skin,rows[3:],36)
    loft('~'+belly,rows[:4],36)
    def depth(x,y):
        _,a,z,w,d=rows[-2]
        for (_,a,z,w,d),(_,b,q,r,h) in zip(rows,rows[1:]):
            if y<=b:break
        t=min(1,max(0,(y-a)/(b-a)))
        return z+t*(q-z)+(d+t*(h-d))*sqrt(max(.012,1-(x/(w+(r-w)*t))**2))
    def decal(c,seq,lift=.013):
        line=[]
        for x,y0,y1 in seq:
            a=[]
            for j in range(5):
                y=y0+(y1-y0)*j/4
                a.append((x,y,depth(x,y)+lift))
            line.append(a+[(u,v,z-.006) for u,v,z in reversed(a)])
        rings(c,line,10)
    def oval(c,x,y,w,h,offset,tilt=0,n=13):
        shape=[]
        for j in [-1,0,1,2]:
            a=pi*j/4
            layer=[]
            for k in range(n):
                dx=w*cos(k*tau/n)*cos(a)
                u=x+dx;v=y+h*sin(k*tau/n)*cos(a)+dx*tilt
                layer.append((u,v,depth(u,v)+offset+.004*sin(a)))
            shape.append(layer)
        rings(c,shape,n)
    def stroke2(c,points,z=.016):
        pts=[(x,y,depth(x,y)+z) for x,y,r in points]
        stroke(c,pts,[(r,min(r,.006)) for x,y,r in points],n=6,steps=2)
    # A cream lower mask wraps beneath the nose and sweeps up at the ears.
    half=[(0,1.611,1.796),(.049,1.611,1.793),(.088,1.611,1.783),(.125,1.611,1.767),(.156,1.611,1.758),
          (.191,1.611,1.753),(.221,1.611,1.753),(.267,1.611,1.765),(.306,1.611,1.782),(.336,1.619,1.808),
          (.377,1.643,1.834),(.413,1.72,1.848),(.438,1.778,1.861)]
    decal('~'+belly,[(x*W/.542,lo,hi) for x,lo,hi in [(-x,lo,hi)for x,lo,hi in reversed(half[1:])]+half],.015)
    if i in (1,3,5,7,9,10):
        for s in [-1,1]:
            decal('~'+belly,[(x*s*W/.542,low,high) for x,low,high in [(.286,1.612,1.719),(.337,1.62,1.73),(.393,1.657,1.737),(.425,1.703,1.747),(.446,1.732,1.765)]],.021)
    # A small rounded triangular nose, fixed to the skull through a laugh.
    loft('!281932',[(0,1.724,.529,.013,.018),(0,1.746,.531,.047,.029),(0,1.771,.527,.068,.032),(0,1.791,.52,.051,.023),(0,1.798,.52,.022,.012)],12)
    bulb('!a57785',(-.015,1.785,.552),(.017,.005,.004),8,4)
    stern=i in (1,3,7,9,10)
    for s in [-1,1]:
        joint(2)
        # Two small cheek marks double as home and away colours.
        oval('kit' if i in (1,5,7,8,9) else '!ff6b51',s*.344,1.752,.057,.026,.03,-s*.225)
        for j in range(2):
            oval(dark,s*(.407+.014*j),1.889+.096*j,.037-.006*j,.032-.007*j,.013,.26*s,9)
        brow=['!753341','!273494','!552351','!244b4d','!282157','!9b3533','!0a466a','!661535','!542086','!122a75','!251a45','!8e2641'][i]
        lean=.046 if stern else -.005
        stroke2(brow,[(s*.114,2.033-lean,.004),(s*.174,2.065-lean,.018),(s*.262,2.099,.024),
                       (s*.335,2.111,.017),(s*.388,2.082,.003)])
        joint(14)
        def eye(t):
            x=s*(.083+.296*t)
            base=1.802-lean*.19+.162*t
            sy=sin(pi*t)
            return (x,base-.081*sy**.8,base+(.113-lean*.52)*sy**.89)
        curve=[eye(k/10) for k in range(11)]
        decal('!fff7e9',curve,.017)
        u=s*.221+.018;v=1.883-lean*.27+.009*s
        oval('!211a39',u,v,.075,.098-lean*.33,.023,.258*s,15)
        oval('!'+iris,u,v-.012,.063,.078-lean*.326,.029,.209*s,15)
        oval('!17162e',u-.012*s,v+.013,.046,.064-lean*.224,.034,.206*s,12)
        oval('!ffffff',u-.019,v+.029,.018,.023,.042,0,9)
        oval('!adfaff',u+.04*s,v-.036,.008,.008,.041,0,7)
        stroke2('!1e1733',[(x,hi,.006+.014*sin(j*pi*.076))for j,(x,low,hi) in enumerate(curve)]+[(.395*s,1.983,.003)],.043)
        stroke2('!351935',[(x,lo,.003+.008*j/10)for j,(x,lo,hi) in enumerate(curve)],.031)
        joint(17)
        stroke2('!291532',[(s*.086,1.842,.004),(s*.179,1.817,.011),(s*.277,1.852,.014),(s*.377,1.948,.002)],.022)
    joint(16)
    # A closed smirk, with a dimple on the raised side.
    stroke2('!502035',[(-.118,1.696,.002),(-.062,1.655,.006),(.028,1.643,.008),(.107,1.656,.006),(.165,1.703,.006)],.033)
    stroke2('!6b2937',[(.137,1.703,.003),(.161,1.707,.007),(.18,1.69,.003)],.033)
    joint(2)
    for s in [-1,1]:
        for c,off,w,r in [('161432',-.014,.083,.177),('kit',.049,.076,.165),('trim',.098,.05,.119),('!d0f7ff',.129,.026,.095),('kit',.142,.02,.077)]:
            bulb(c,(s*(W+off),1.839,-.036),(w,r,r*.908),12,8)
    rope('trim',[(W*cos(a*pi/12),1.848,-.502*sin(a*pi/12)) for a in range(13)],.043,8)

def crest(i,skin,dark,belly):
    joint(13)
    for s in (-1,1):
        def curve(c,points,wide,side=(0,1,0)):
            stroke(c,[(s*x,y,z)for x,y,z in points],wide,side,n=9)
        if i in (0,2,11):
            # A wave of coral, with the inside face picked out in the crest colour.
            n=4 if i==2 else 3
            for j in range(n):
                x=.943-(.058 if j==0 else 0)+(.056 if i==11 else 0)
                y=2.115-j*(.143 if n==4 else .201)
                tip=y+(.309-.069*j if i==0 else .194-.032*j)
                path=[(.339,y-.091,-.134),(.586,y-.047,-.114),(.765,y+.016,-.144),(x-.037,(y+tip)*.51,-.201),(x,tip,-.26)]
                curve(dark if i!=2 else 'bc2885',path,[(.085,.09),(.118,.122),(.106,.102),(.074,.056),(.004,.004)])
                curve('ff7751' if i==0 else skin,[(x,y+.026,z+.062) for x,y,z in path[:-1]]+[(x,tip-.034,-.229)],[(.032,.038),(.078,.076),(.062,.059),(.038,.023),(.002,.003)])
            if i==0:
                curve('e8472e',[(.162,2.223,.013),(.244,2.408,-.049),(.345,2.567,-.081)],[(.053,.06),(.035,.03),(.022,.023)],(1,0,0))
                bulb('!ffcf20',(s*.345,2.567,-.081),(.087,.091,.086),12,7)
        elif i in [1,5]:
            x=.693 if i==1 else .586
            high=2.89 if i==1 else 3.044
            for inner,col in [(0,skin),(1,'1b277d' if i==1 else dark)]:
                dz=.094 if inner else 0
                f=.648 if inner else 1
                curve(col,[(.231,2.126,-.106+dz),(.347,2.331,-.129+dz),(.49,2.55,-.236+dz),
                           (x-.037,high-.136,-.343+dz*.72),(x,high-.082*inner,-.401+dz*.44)],
                      [(.091*f,.072*f),(.188*f,.114*f),(.168*f,.097*f),(.085*f,.058*f),(.004,.003)],(1,0,0))
        elif i in [7,10]:
            # Swept bat sails and an ivory racing stripe.
            path=[(.281,2.036,-.126),(.477,2.198,-.144),(.613,2.444,-.187),(.65,2.632,-.203),(.606,2.771,-.193)]
            curve(skin,path,[(.177,.13),(.187,.133),(.154,.106),(.069,.068),(.002,.003)],(1,0,0))
            curve(dark,[(x,y,z+.084) for x,y,z in path[:-1]]+[(.616,2.702,-.143)],[(.117,.053),(.131,.081),(.09,.057),(.028,.013),(.002,.002)],(1,0,0))
            curve(skin,[(.364,2.144,-.079),(.629,2.198,-.127),(.797,2.379,-.156)],[(.153,.093),(.112,.066),(.004,.003)])
            curve(belly,[(.315,2.113,.153),(.477,2.209,.099),(.589,2.337,.046)],[(.009,.009),(.042,.046),(.001,.002)])
        elif i in (3,4,9):
            q=.176 if i==9 else .0 if i==4 else -.068
            path=[(.321,2.106,-.079),(.577,2.182,-.106),(.693,2.291,-.134),(.728,2.481+q,-.181),(.676,2.614+q,-.251)]
            curve(belly,path,[(.146,.146),(.133,.139),(.109,.111),(.053,.056),(.002,.003)])
            ring('*ffb425',(s*.699,2.325,-.144),.116,.109,.021,12,'y')
            if i==4:
                curve(dark,[(.335,2.049,-.197),(.686,1.931,-.181),(.883,2.049,-.306)],[(.154,.16),(.15,.104),(.014,.01)])
        else:
            for j in range(3):
                y=2.21-j*.169;x=.489+j*.072
                curve(skin if i==8 else dark,[(.203,y,-.13),(x,y+.052,-.18),(x+.213,y-.064,-.241),
                     (x+.24,y-.261,-.309),(x+.161,y-.343,-.293)],[(.122,.131),(.137,.123),(.105,.105),(.091,.082),(.049,.051)])
                bulb(belly,(s*(x+.165),y-.345,-.278),(.064,.074,.066),8,5)
            curve(dark,[(.103,2.27,-.036),(.118,2.499,-.134),(.243,2.674,-.159)],[(.051,.041),(.036,.041),(.026,.027)],(1,0,0))
            bulb('!ffdb46',(.241*s,2.674,-.159),(.077,.076,.075),10,6)
    if i in [0,1,3,5,7,9,10,11]:
        for j in range(3):
            f=.132 if i in [1,5] else .02 if i==7 else -.039 if i==0 else .035
            x=.123*(j-1)
            k=.102 if j==1 else 0
            stroke(skin if i==0 else dark,[(x*.556,2.218,.287),(.022+x,2.301+k*.29,.191),(-.038+x,2.379+f+k,.034),
                   (x*1.525-.221,2.391+f+k*1.27,-.217)],[(.006,.006),(.092,.083),(.073,.076),(.003,.003)],side=(1,0,0))
    else:
        for j in range(3):bulb(belly,((j-1)*.089,2.16-abs(j-1)*.024,.328),(.031,.039,.029),8,5)
    joint(15)
    t=.348 if i in [7,10] else .126 if i in [0,2,11] else 0
    stroke(skin,[(0,.786,-.141),(0,.698,-.446),(.021,.738,-.601-t),(.097,.907,-.741-t),(.139,1.129,-.783-t)],
           [(.087,.093),(.118,.093),(.104,.084),(.075,.066),(.042,.042)])
    bulb(dark,(.134,1.112,-.776-t),(.097,.111,.099),10,6)
