from reef import *
# Plant clumps use a continuous height field in the vertex shader.
for k in range(3):
    asset(['kelp','ribbon','lotus'][k],6)
    for t in range([2,3,5][k]):
        h=R(.6,1.2)*[15,7.2,2.18][k]
        a=t*2.45
        def stem(q):
            return cos(a)*q*1.5+.62*q*sin(6*q+a),h*q,sin(a)*q*1.5+.32*q*cos(9*q+a)
        tube([(*stem(i/8),.134*(1.08-i/8)) for i in range(9)],0,['196580','18436e','aa3671'][k],5)
        for j in range([9,6,3][k]):
            x,y,z=stem(.11+j*[.091,.131,.23][k])
            A=j*2.36+t
            size=R(.75,1.3)*[1.7,1.36,.93][k]
            u=[]
            for l in range(6):
                q=l/5
                w=size*(.016+sin(q*pi)*.255)
                r=size*q*(1.16+.12*cos(q*6))
                cy=y+size*(q*q+.31*sin(q*5))
                cx=x+r*cos(A);cz=z+r*sin(A)
                u.append([(cx-sin(A)*w,cy,cz+cos(A)*w),(cx,cy+w*.46,cz),(cx+sin(A)*w,cy-.23*w,cz-cos(A)*w)])
            skin(u,lambda i,j: [['186b72','15978e','31c092','83e9a4','c5ff86+'],['325592','4564ae','6268ca','8963dd','ffc585+'],['cb4579','fb5f78','fc8084','ffb35e','fff486+']][k][i],closed=False)
            if j%3==0:ball(at((x,y,z),.1,.18,0),(.15,.26,.15),sun if k<2 else pink,6)
    finish()
asset('fan',6)
def fork(p,a,l,r,d):
    u=at(p,l*cos(a),l*sin(a),R(-.17,.17))
    tube([(*p,r),(*u,r*.72)],0,['ffed91+','f98771','ef4765','bf3e73','972258'][d],4)
    if d:
        for k in [-1,1]:fork(u,a+k*R(.19,.77),l*.77,r*.73,d-1)
    else:ball(u,.076,sun,5)
for a in [.51,1.58,2.61]:fork((0,0,0),a,.78,.136,3)
finish()
for j in range(3):
    asset(['crag','reef','basalt'][j],7)
    for m in range([1,4,5][j]):
        n=9 if j<2 else 6
        a=m*2.4
        h=R(.63,1.25) if j else 1.12
        r=1 if not j else R(.37,.69)
        D=[R(.87,1.18) for i in range(n)]
        rings=[]
        for q,w in [(-.17,.87),(.31,1),(.77,.91),(.95,.75),(1,.25)]:
            rings.append([(cos(a)*m*.175+cos(i*TAU/n)*r*w*D[i]+q*.13,(q+R(-.056,.055))*h,sin(a)*m*.148+sin(i*TAU/n)*r*w*D[i]) for i in range(n)])
        skin(rings,lambda i,l:['102045','192956','26486b','347988'][i] if j<2 else ['211d42','302043','57365b','804762'][i])
    finish()
asset('chimney',8)
for m in range(5):
    a=m*2.4; x=cos(a)*m*.32; z=sin(a)*m*.32
    h=R(1.3,4.55)
    profile=[(0,.86),(.25,.58),(.72,.43),(.91,.34),(.97,.46),(1,.41),(.97,.32),(.8,.25)]
    skin([[(x+r*cos(j*TAU/8),q*h+.072*sin(j*7),z+r*sin(j*TAU/8)) for j in range(8)] for q,r in profile],lambda i,j:['272345','39335a','773950','b14337','f55227','ffb336+','ffda67+'][i])
    for j in range(3):
        tube([(x,0,z,.154),(x+cos(j*2)*.6,h*.46,z+sin(j*2)*.6,.077),(x+cos(j*2)*.39,h*.75,z+sin(j*2)*.39,.018)],0,orange,5)
finish()
asset('spire',8)
for j in range(4):
    h=[11,6,4,8][j]
    p=(cos(j*2.22)*j*.75,0,sin(j*2.22)*j*.68)
    tube([(*p,1.45),(*at(p,0,h*.14),1.33),(*at(p,0,h*.79),.76),(*at(p,0,h*.83),1.01),(*at(p,0,h),.21),(*at(p,0,h*1.27),.034)],0,lambda i,k:steel if i==2 else '477a93' if k%3==0 else navy,8)
    for q in [.27,.61,.82]:hoop(at(p,0,h*q),1.254-q*.445,.075,sun if q==.61 else gold,8,axis='y')
    for k in range(5):
        a=k*TAU/5
        tube([at(p,cos(a)*1.4,h*.07,sin(a)*1.4),at(p,cos(a)*.878,h*.733,sin(a)*.878)],.048,glow,4)
    ball(at(p,0,h),.22,sun,7)
finish()
asset('gate',8)
for r,w,c in [(5,.68,navy),(4.4,.12,glow),(5.61,.057,gold),(6.12,.11,steel)]:
    hoop((0,0,0),r,w,c,32)
for j in range(16):
    a=j*TAU/16
    def pt(t,z=0):return (t*cos(a),t*sin(a),z)
    tube([(*pt(4.51),.102),(*pt(5.1),.47),(*pt(6.01),.32),(*pt(7.25 if j%4==0 else 6.28),.02)],0,pearl if j%4==0 else steel,6)
    for s in [-1,1]:tube([pt(4.78,.73*s),pt(5.34,.72*s)],.109,sun,5)
finish()
asset('wreck',8)
hull([(-8,1,.05,.05),(-6,1,2.3,2.02),(-2,1,2.98,2.56),(2,1,2.57,2.33),(7,1,.41,.51),(9,1,.04,.033)],lambda i,j:orange if i in (2,6) else steel if j>8 else 'a57052' if j%3==0 else navy,16)
for j in range(6):
    z=j*1.7-5.4
    hoop((0,1,z),2.9-.044*(z+1)**2,.15,steel if j%2 else orange,14,sy=.951)
for s in [-1,1]:
    blade([(s*1.52,1,1,3,.42),(s*3.6,1.4,-.6,2.62,.36),(s*7.43,2.28,-4.32,.32,.19),(s*7.7,2.29,-4.65,.071,.02)],lambda i,j:orange if i%2==0 else '687377')
    for j in range(7):ball((s*1.32,3.13-.067*(j-3)**2,j-3.3),(.38,.29,.24),sun if j%3==0 else glass,7)
    tube([(s*1.3,1.1,-2,.28),(s*1.5,4.3,-2.6,.19),(s*2.3,7,-3.4,.057)],0,steel)
    for j in range(3):tube([(s*1.4,4+j*.8,-2.6-j*.26),(s*5.87,2.4,-4.5+j*.57)],.042,ink,4)
    ball((s*1.33,1,-5.97),(.94,.94,1.42),ink)
    hoop((s*1.33,1,-7.18),.73,.146,orange,12)
finish()
# Mobile rescue capsule. Clear visor reveals a suited diver.
asset('pod',9)
ball((0,0,0),(.82,1.34,.82),orange,14)
for s in [-1,1]:
    ball((0,.28,s*.224),(.736,.852,.693),glass,12)
    ball((0,.32,s*.61),(.549,.554,.461),pearl,12)
    ball((0,.32,s*.802),(.493,.352,.316),ink,12)
    for x in [-.17,.17]:ball((x,.35,s*1.088),(.051,.091,.033),glow,6)
    tube([(s*.27,-.65,.43),(s*.6,-.18,.73),(s*.76,.21,.65)],.127,gold,7)
    ball((s*.76,.21,.65),.163,pearl,8)
    tube([(s*.41,-1.22,0),(s*.885,-.51,0),(s*.885,.67,0),(s*.37,1.21,0)],.123,ink,7)
for y in [-1.06,.926,1.24]:
    hoop((0,y,0),.711 if y!=1.24 else .412,.086,sun if y!=.926 else pearl,14,axis='y')
ball((0,1.45,0),.231,sun,9)
finish()
asset('beacon',9)
for j in range(7):
    a=j*TAU/7
    tube([(cos(a)*.84,-1.5,sin(a)*.84,.06),(cos(a)*1.21,0,sin(a)*1.21,.228),(cos(a)*.74,1.63,sin(a)*.74,.048)],0,steel,6)
ball((0,0,0),(.631,1.36,.631),glow,9)
for y in [-.76,0,.76]:hoop((0,y,0),1.178,.101,gold if y==0 else ice,14,axis='y')
finish()
asset('breath',9)
for j in range(8):
    a=j*2.42
    tube([(0,-2.2,0,.73),(cos(a),-.56,sin(a),.38),(cos(a)*1.58,.51,sin(a)*1.58,.071)],0,'2ab797',6)
    ball((cos(a),.14,sin(a)),.28,lime,7)
ball((0,.11,0),.78,'9affa3g',10)
finish()
asset('harbor',8)
for r,y,w,c in [(6,0,.86,navy),(5.31,.41,.26,glow),(6.84,0,.13,pearl),(6,-1.19,.29,orange),(5.45,-2.26,.12,sun),(7.75,.51,.098,gold)]:hoop((0,y,0),r,w,c,32,axis='y')
for j in range(9):
    a=j*TAU/9
    x,z=cos(a)*6,sin(a)*6
    tube([(x*.76,-4,z*.76,.13),(x,-1.31,z,.48),(x,.2,z,.72),(x,.89,z,.49),(x*1.2,3.42,z*1.2,.051)],0,lambda i,k:[steel,orange,pearl,steel][i],7)
    ball((x*1.2,3.42,z*1.2),.26,ice,7)
finish()
