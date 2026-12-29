"""The nine architectural silhouettes of the Stillsea."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from forge import *
chalk='f5d69b';clay='ab6347';teal='196771';verd='2486841';slate='304758';blush='ff8476';lily='ed4e7d'
def drape(a,l):
    a=V(a)
    sweep([(*a,.073),(*(a-Y*l*.66+X*.15),.047),(*(a-Y*l),.007)],moss,5,False)
    for i in range(6):
        p=a-Y*(l*i/7)
        leaf(p,p+V((rnd(-.28,.28),-.35,rnd(-.22,.22))),.116,pick(lime,jade,moss),detail=True)
def column(x,h,r,c=chalk):
    rod((x,-1,0),(x,h,0),(r,r*.79),c,10,soft=False,edge=.04)
    for i in range(5):
        y=[.17,.49,h*.63,h-.51,h-.12][i]
        rod((x,y,0),(x,y+.24,0),r*(1.15-.057*i),[slate,clay,brass,verd,clay][i],10)
    for i in range(0,10,2):
        t=T*i/10
        a=V((x+r*.93*cos(t),.7,r*.93*sin(t)))
        rod(a,a+V((0,h-.98,0)),.061,clay,5,True,False,0)
def balcony(x,y,r):
    ring((x,y,0),Y,r+.111,.086,slate,14,5)
    ring((x,y+.265,0),Y,r+.156,.021,brass,14,4)
    for i in range(14):
        k=T*i/14
        p=V((x+(r+.156)*cos(k),y,(r+.156)*sin(k)))
        rod(p,p+Y*.286,.015,slate,4,True,False,0)
def stair(x,y,z,n):
    for s in [-1,1]:rod((x+s*.112,y,z),(x+s*.112,y+n*.133,z),.017,slate,5,edge=0)
    for i in range(n):
        rod((x-.108,y+i*.133,z),(x+.108,y+i*.133,z),.016,brass,4,True,False,0)
def tree(a,r,c,d):
    a=V(a)
    for i in range(5):
        t=T*i/5
        b=a+V((r*.61*cos(t),rnd(.18,.63)*r,r*.61*sin(t)))
        rod(a-Y*.38,b,(.18*r,.062*r),slate,6,True,False,0)
        bulb(b,(.721*r,.43*r,.626*r),c if i%3 else d,7,4,soft=False)
    bulb(a+Y*r*.82,(r,.48*r,.94*r),d,9,5,soft=False)
def palace():
    start('Duct')
    for s in [-1,1]:
        column(s*3.55,7,.764)
        tree((s*3.67,7.55,0),1.24,moss,jade)
    path=[]
    for j in range(17):
        t=pi*j/16;path.append((3.53*cos(t),3.35+3.53*sin(t),0,.498,.599))
    for k in [-1,1]:
        sweep([(x,y,z+k*.43,.139,.236)for x,y,z,_,_ in path],clay,6,False,side=Z)
    sweep(path,chalk,8,False,.62,Z)
    for y,r,c in [(7,.39,chalk),(7.36,.172,verd),(7.57,.116,gold)]:
        rod((-3.59,y,0),(3.59,y,0),r,c,8,p=.46,edge=0)
    for x in [-3.55,3.55]:
        balcony(x,3.16,.808)
        stair(x,.36,.834,24)
    for s in [-1,1]:
        rod((-3.56,7.98,s*.48),(3.56,7.98,s*.48),.034,slate,6,edge=0)
        for i in range(12):
            x=-3.56+i*.643
            rod((x,7.612,s*.48),(x,7.99,s*.48),.022,brass,5,True,edge=0)
    for i in range(8):drape((rnd(-3.51,3.51),7.39,rnd(.36,.48)),rnd(.49,2.4))
    export(1.4)
    start('Spire',(11,0,0))
    column(0,10.3,1.65,slate)
    for i in range(8):
        t=T*i/8;v=V((cos(t),0,sin(t)))
        sweep([(*(v*1.56+Y*2),.25),(*(v*1.79+Y*9.41),.29),(*(v*1.345+Y*10.47),.271)],verd,7,False)
        rod(v*1.67+Y*7,v*1.67+Y*8.7,.08,'ffae4e2',6,True,False,0)
    for y,d in [(9,2.14),(9.66,1.85),(10.36,1.76),(11.1,1.31)]:
        rod((0,y,0),(0,y+.37,0),(d,d*.87),clay,14)
    rod((0,10.77,0),(0,12.644,0),(1.28,.71),verd,12)
    rod((0,12,0),(0,14,0),(.731,.046),brass,9)
    balcony(0,5.76,1.794)
    for j in range(16):
        t=j*T/16;v=V((cos(t),0,sin(t)))
        p=v*1.69+Y*4.86
        rod(p,p+Y*.413,.086,'ffcb642',6,True,False,0)
    export(1.45)
    start('Wheel',(18,0,0))
    for r,t,c in [(4.38,.23,brass),(3.98,.136,teal),(3.1,.08,gold),(1.3,.13,clay)]:ring((0,0,0),Z,r,t,c,40,6)
    for j in range(20):
        t=j*T/20;u=V((cos(t),sin(t),0))
        rod(u*4.36,u*4.96,.22,brass,7,edge=0,p=.56)
        if j%2==0:
            rod(u*1.376,u*3.96,.13,verd,7,edge=0)
            leaf(u*1.08,u*3.81,.39,clay,(-u.y*.61,u.x*.61,0),side=(-u.y,u.x,0))
    export()
    start('Pier',(25,0,0))
    column(0,4.14,.56)
    stair(0,.4,.6,22)
    balcony(0,3.45,.612)
    tree((0,4.25,0),.81,moss,jade);drape((.245,4.6,.46),1.53)
    export()
    start('Isle',(33,0,0))
    bulb((0,.21,0),(2.09,.674,1.85),teal,9,5,soft=False)
    for j in range(5):
        t=T*j/5;tree((1.43*cos(t),.661,1.425*sin(t)),.67,moss,jade)
    tree((0,1,0),1.64,lily,blush)
    export()
    start('Floe',(43,0,0))
    for j in range(9):
        x=rnd(-2,2);z=rnd(-1,1)
        sweep([(x,-1,z,.643),(x*1.36,rnd(1,3.7),z,.57),(x*1.7,rnd(4,6.4),z,.022)],pick('55bbc9','b9f9ec','347f9b'),6,False)
    export()
    start('Furnace',(54,0,0))
    rod((0,-1,0),(0,4.79,0),(2.1,1.346),slate,14)
    for i in range(9):
        t=i*T/9;v=V((cos(t),0,sin(t)))
        rod(v*1.98+Y*.481,v*1.37+Y*4.3,.152,'ff6c332',6,False,False,0)
    for y in [3.62,4.46,5.16]:rod((0,y,0),(0,y+.26,0),1.743,clay,12)
    rod((0,4.366,0),(0,9,0),(1.42,.694),copper,9)
    rod((0,8.63,0),(0,9.6,0),(.83,1.162),slate,9)
    export()
    start('Sail',(64,0,0))
    for s in [-1,1]:
        sweep([(s*2.61,-1,0,.592),(s*2.47,3.7,.1,.36),(s*1.32,7.43,0,.225),(0,9.2,.31,.063)],teal,8,False)
        for j in range(5):
            y=3.51+j*.822
            leaf((s*(2.4-j*.22),y,0),(s*.03,y-.27,.39),.57,pick(blush,clay,rose),(0,-.4,.28),side=Y)
    export()
    start('Lamp',(76,0,0))
    bulb((0,0,0),(.161,.264,.165),'ffcc632',7,5,.65)
    for s in [-1,1]:
        rod((0,s*.22,0),(0,s*.29,0),.145,brass,7,edge=0)
    export()
    for i,c in enumerate([petal,rose,lime,gold,ink,mint,clay]):
        start('Chip'+str(i),(80+i,0,0))
        leaf((0,-.64,0),(0,.64,.1),.43,c,(0,.14,.23),side=X)
        export()
    start('Barge',(84,0,0))
    sweep([(-1.29,.051,0,.035,.027),(-.88,.02,0,.169,.294),(.72,.02,0,.17,.298),(1.21,.041,0,.085,.126)],slate,8,False,.52)
    bulb((-.29,.266,0),(.642,.156,.224),chalk,9,5,.48)
    rod((-.91,.436,0),(.346,.436,0),.074,clay,6,p=.52,edge=0)
    for i in range(5):
        for s in [-1,1]:
            a=V((-.74+.21*i,.287,s*.229))
            rod(a,a+Y*.069,.058,slate if i%2 else 'ffd4712',5,False,False,0)
    rod((.424,.13,0),(.424,.88,0),.022,slate,6,edge=0)
    leaf((.424,.81,0),(.904,.69,-.075),.101,'df3448',side=Y)
    export(.21)
    start('Gull',(87,0,0))
    for s in [-1,1]:
        sweep([(0,0,0,.057),(s*.39,.183,-.06,.068),(s*.78,.2,-.36,.007)],bone,5,False)
    export()
    # The cuttings on the last page are descendants of Keeper's shoulder garden.
    start('Cutting',(90,0,0))
    bulb((0,.068,0),(.358,.166,.358),verd,12,5)
    ring((0,.094,0),Y,.322,.041,gold,16,5)
    for i in range(10):
        t=i*T/10
        u=V((cos(t),0,sin(t))); l=V((-sin(t),0,cos(t)))
        leaf((0,.046,0),u*rnd(.58,.88)+Y*rnd(.034,.235),.208,pick(moss,jade,lime),(0,.075,0),side=l)
        leaf((0,.113,0),u*.477+Y*.23,.117,pick(moss,jade),(0,-.054,0),side=l)
    for j,(n,r,h,w,d) in enumerate([(11,.797,.334,.241,-.117),(9,.625,.54,.214,-.114),(7,.463,.649,.173,-.069)]):
        for i in range(n):
            t=(i+.31*j)*T/n
            u=V((cos(t),0,sin(t))); l=V((-sin(t),0,cos(t)))
            c=[pick('ca184c','e52d67',lily),pick(rose,'ff7786','fa4a83'),pick('ffd083',petal,blush)][j]
            leaf((0,.16,0),u*r+Y*(h+rnd(-.075,.075)),w,c,(0,d,0),side=l)
    bulb((0,.464,0),(.225,.217,.225),'ffcf612',9,6)
    for i in range(8):
        t=i*T/8
        p=V((cos(t)*.205,rnd(.588,.725),sin(t)*.205))
        rod(Y*.412,p,.015,brass,4,True,False,0)
        bulb(p,(.051,.068,.051),white,5,4,detail=True)
    export(.226)
if __name__=='__main__':
    init('Nine waterways')
    palace()
    finish('basin')
