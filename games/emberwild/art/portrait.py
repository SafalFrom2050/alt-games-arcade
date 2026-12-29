"""Small lofts and conforming features for Nim and Sedge.
Every shape is editable mesh geometry in the character's own frame.
"""
from workshop import *

def through(points, steps=3):
    """Interpolate a sculpted spine. Width and height travel with the samples."""
    pts=[tuple(p) for p in points]
    result=[]
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        p=pts[max(0,i-1)]
        q=pts[min(i+2,len(pts)-1)]
        for k in range(steps):
            t=k/steps
            result.append(tuple(y+(z-x)*.5*t+(2*x-5*y+4*z-w)*.5*t*t+(-x+3*y-3*z+w)*.5*t*t*t for x,y,z,w in zip(p,a,b,q)))
    return result+[pts[-1]]

def brush(path,colors,n=8,side=None,steps=3):
    sections=through(path,steps)
    if type(colors)!=str:
        colors=[colors[min(len(colors)-1,i//steps)] for i in range(len(sections)-1)]
    tube([(*v[:3],*(max(.001,z) for z in v[3:])) for v in sections],colors,n,True,side)

def silhouette(y,r,h,z=0,x=0):
    return (y,r,h,x,z)

def surface(rows,colors,n=36):
    # Use the same meridians for the skin and the inset facial planes.
    lathe((0,0,0),rows,colors,n)
    def z(x,y):
        a,b=next(((a,b) for a,b in zip(rows,rows[1:]) if y<=b[0]),rows[-2:])
        t=max(0,min(1,(y-a[0])/(b[0]-a[0])))
        w,d,u,v=[a[i]+(b[i]-a[i])*t for i in range(1,5)]
        return v+d*sqrt(max(.003,1-((x-u)/w)**2))
    return z

def ribbon(f,path,color,z=.01,depth=.004,n=6,steps=3):
    """Widths on a drawn line are given in screen-facing tangent space."""
    line=through(path,steps)
    rows=[]
    for i,(x,y,w) in enumerate(line):
        a,b=line[max(0,i-1)],line[min(i+1,len(line)-1)]
        dx=b[0]-a[0];dy=b[1]-a[1]
        r=max(.0001,math.hypot(dx,dy))
        row=[]
        for angle in angles(n):
            u=x+dy/r*w*cos(angle)
            v=y-dx/r*w*cos(angle)
            row.append((u,v,f(u,v)+z+sin(angle)*depth))
        rows.append(row)
    rings(rows,color)

def jewel(f,x,y,w,h,color,z=.015,lift=.004,tilt=0,n=16,bands=3):
    # A convex inlay rather than an eyeball on the outside of a sphere.
    rows=[]
    for t in [-.4]+[j/bands for j in range(bands+1)]:
        row=[]
        for a in angles(n):
            u=x+w*cos(a)*cos(t*pi/2)
            v=y+h*sin(a)*cos(t*pi/2)+tilt*(u-x)
            row.append((u,v,f(u,v)+z+lift*sin(t*pi/2)))
        rows.append(row)
    rings(rows,color)

def patch(f,columns,color,z=.004):
    # A tapered patch between two contours. Close the shell beneath the skin.
    r=[]
    for x,low,high in through(columns,3):
        row=[]
        for i in range(7):
            y=low+(high-low)*i/6
            row.append((x,y,f(x,y)+z))
        row.extend([(x,y,f(x,y)+z-.006) for x,y,_ in reversed(row[:])])
        r.append(row)
    rings(r,color)

def expression(f,x,y,w,h,s,amber,sign=1,roundness=1):
    # Keep the lash and tear duct attached to the same face at any rotation.
    def line(t,lower=False):
        b=sin(pi*t)**.84
        return (x+s*w*(t*2-1),y+sign*h*.65*(t-.5)+h*b*(-.65 if lower else 1))
    arc=[line(i/6) for i in range(7)]
    patch(f,[(u,line(i/6,True)[1]-.002,v+.002) for i,(u,v) in enumerate(arc)],'fff3dbq',.012)
    px=x-s*w*.077;py=y+h*.105
    jewel(f,px,py,.69*h*roundness,.805*h,'321b28q',.016,.003)
    jewel(f,px,py-.105*h,.56*h*roundness,.65*h,amber,.021,.003)
    jewel(f,px,py+.034*h,.407*h*roundness,.558*h*min(roundness,1.09),'201326q',.026,.003)
    jewel(f,px-.19*h,py+.32*h,.182*h*roundness,.195*h*roundness,'fffdece',.031,.003,n=9,bands=2)
    jewel(f,px+.298*h,py-.28*h,.078*h,.084*h,'ffd592e',.03,.003,n=7,bands=2)
    lash=[(*p,h*th) for p,th in zip(arc,[.032,.095,.123,.142,.168,.168,.103])]
    lash.append((x+s*w*(1.195 if roundness==1 else 1.04),arc[-1][1]+h*.37,.0008))
    ribbon(f,lash,'29182cq',.023,.004,6,2)
    ribbon(f,[(*line(t,True),wgt*h) for t,wgt in [(0,.014),(.35,.036),(.65,.047),(.88,.074),(1,.076)]],'59242eq',.019,.0025,5,2)

def smile(f,x,y,w,h):
    patch(f,[(x-w,y,y+.002),(x-.65*w,y-h*.65,y-h*.13),(x+.06*w,y-h,y-h*.23),(x+w*.8,y-.47*h,y-.04*h),(x+w,y+.07*h,y+.08*h)],'561c2eq',.011)
    patch(f,[(x-.32*w,y-h*.77,y-.71*h),(x+.11*w,y-.89*h,y-.58*h),(x+.41*w,y-.76*h,y-.606*h),(x+.61*w,y-.6*h,y-.59*h)],'f57968q',.015)
    patch(f,[(x-.71*w,y-.174*h,y-.141*h),(x+.02*w,y-.467*h,y-.26*h),(x+.59*w,y-.32*h,y-.163*h),(x+.8*w,y-.08*h,y-.045*h)],'ffefd4q',.017)
