from reef import *
# A swimmer assembled from thousands of tiny polyps, each with a lantern.
asset('lace',10)
for i in range(9):
    p=(.31*sin(i*2.1),i*.94,.29*cos(i*2.1))
    r=1+.77*sin(pi*i/8)
    ball(p,(r,.87,r),'663b99' if i%2 else 'cd477e',14)
    hoop(p,r,.092,sun if i%2 else pink,18,axis='y')
    for j in range(5):
        a=j*TAU/5+i*.57
        ball(at(p,cos(a)*r,.29,sin(a)*r),(.131,.23,.131),ice,6)
        tube([(*at(p,r*cos(a),0,r*sin(a)),.21),(*at(p,r*1.23*cos(a),.77,r*1.23*sin(a)),.166),(*at(p,r*1.65*cos(a),1.43,r*1.65*sin(a)),.015)],0,'fa8584',6,1)
for i in range(12):
    a=i*TAU/12
    pts=[]
    for j in range(21):
        q=j/20;r=1+4*sin(q*2.64)
        u=a+q*1.47
        pts.append((cos(u)*r,-q*(11+3*sin(a*4)),sin(u)*r,.17-.146*q))
        if j%3==0:ball(pts[-1][:3],.21-.102*q,sun if i%2==0 else glow,7,2)
    tube(pts,0,'952b86' if i%3 else pink,6,2)
finish({2:(2,.14)})
asset('ribs',8)
tube([(0,sin(t*.55)*.76,t-8,.64) for t in range(17)],0,'738e92',6)
for t in range(8):
    z=t*2-7
    r=4+1.61*sin(t*.62)
    for s in [-1,1]:
        tube([(0,0,z,.53),(s*r*.77,1.52,z-.4,.45),(s*r,r,z-1,.42),(s*r*.8,1.62*r,z-1.71,.26),(s*r*.14,2*r,z-2.4,.042)],0,'d2b68b',7,s=3)
        ball((s*r*.8,1.62*r,z-1.71),.33,sun,6)
finish()
asset('ice',8)
for i in range(13):
    a=i*2.4;h=R(4,13)
    x=cos(a)*i*.32;z=sin(a)*i*.32
    tube([(x,0,z,1.3),(x*1.1,h*.82,z*1.1,1.01),(x*1.2,h,z*1.34,.015)],0,lambda i,j:['4374cem','2a56a6','45ccfbg','5373bb','6bfaff+','bad4eb'][j],6)
finish()
asset('vault',8)
for i in range(5):
    r=2+i*1.5
    hoop((0,0,0),r,.28,'3286a2' if i%2 else gold,32,axis='y')
    for j in range(9):
        a=TAU*j/9
        ball((r*cos(a),0,r*sin(a)),.45,sun if i%2 else glow,8)
for j in range(9):
    a=TAU*j/9;x=cos(a);z=sin(a)
    tube([(x*.9,4,z*.9,.16),(x*1.17,1,z*1.17,.48),(x*5,-.4,z*5,.41),(x*8,-3,z*8,.38),(x*8.6,-11,z*8.6,.12)],0,pearl,6,s=2)
    tube([(x*8.6,-11,z*8.6,.11),(x*7.1,-14,z*7.1,.74),(x*5,-15,z*5,.01)],0,steel,6)
    ball((x*7.1,-14,z*7.1),.59,glow,7)
ball((0,-3.8,0),3.12,'f98d44g',18)
for j in range(3):hoop((0,-3.8,0),3.25+j*.71,.115,ice,24,axis='xyz'[j])
finish()
# Canopy fans are rooted upside-down in the upper forest.
asset('frond',6)
for s in [-1,1]:
    for i in range(6):
        a=s*(i+.5)*.39
        rows=[]
        for j in range(10):
            t=j/9;w=sin(t*pi)*.66+.023
            p=(sin(a)*4.71*t,cos(a)*4.71*t+2.61*t*t,-t*t*2.61)
            rows.append([at(p,-w,.05),at(p,0,.2,.141),at(p,w)])
        skin(rows,lambda j,k: ['24356c','225891','147782','397b83','62ac82','82e0bf','6fd896','84fbac','ccff8a+'][j],closed=False)
        tube([row[1] for row in rows],.042,glow,4)
finish()
