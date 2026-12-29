from reef import *
# Kestrel, a bumblebee-sized research tug
asset('kestrel',1)
hull([(-1.38,-.05,.12,.16),(-1.1,0,.59,.46),(-.4,.04,.85,.69),(.55,0,.85,.71),(1.13,-.07,.62,.48),(1.64,-.1,.13,.13)],lambda i,j: [gold,gold,gold,gold,pearl,pearl,pearl,gold,gold,gold,orange,orange,ink,ink,navy,navy,navy,navy,ink,orange][j],20)
# smoked observation bubble, heavy gold yoke, dorsal sensor
ball((0,.42,.31),(.76,.66,.98),glass,22)
hoop((0,.42,.32),.744,.061,orange,26,axis='y',sy=1.33)
hoop((0,.49,.32),.754,.028,pearl,26,axis='y',sy=1.31)
for z in [-.27,.49]:
    tube([(.74*sin(j*.196),.4+.68*cos(j*.196),z+.09*cos(j*.196)) for j in range(-8,9)],.044,gold)
tube([(0,.56,-.69),(0,1.064,-.04),(0,1.11,.36),(0,.56,1.28)],.052,ink,s=3)
ball((-.32,.89,.59),(.23,.077,.32),'92e8f8g',10)
ball((0,.51,-.72),(.46,.16,.27),ink,12)
for j in range(-2,3):ball((j*.128,.55,-.97+abs(j)*.019),(.042,.058,.028),ice if j==0 else glow,7)
tube([(0,.535,-.72,.093),(0,1.19,-.96,.023)],0,steel,8)
ball((0,1.19,-.96),.085,sun)
# central propeller casing
for z,r,w,c in [(-1.1,.39,.11,ink),(-1.24,.37,.074,gold),(-1.3,.286,.04,glow)]:
    hoop((0,-.026,z),r,w,c)
ball((0,-.03,-1.29),(.27,.27,.047),glass)
for s in (-1,1):
    bone=1 if s>0 else 2
    x=1.035*s
    # housing shoulders with layered louvers and inspection ports
    hull([(-1.44,.01,.32,.32,x),(-.94,.05,.41,.41,x),(-.44,.11,.43,.45,x),(.27,.08,.35,.34,x),(.76,-.01,.25,.22,x),(.93,-.01,.05,.08,x)],lambda i,j: ink if i==0 else pearl if i in (2,7) else orange if j>=8 else gold,16)
    for z,r,c,w in [(-1.445,.309,ink,.062),(-1.48,.34,steel,.035),(-1.51,.251,glow,.043),(-1.452,.22,navy,.035)]:
        hoop((x,.01,z),r,w,c,16)
    ball((x,.01,-1.465),(.227,.227,.02),glass,12)
    for j in range(6):
        a=TAU*j/6
        tube([(x,.01,-1.54),(x+.135*cos(a),.01+.135*sin(a),-1.54),(x+.214*cos(a+.3),.01+.214*sin(a+.3),-1.54)],.029,ice,4,3 if s==1 else 4)
    ball((x,.01,-1.54),.115,glow,9)
    for j in range(4):
        z=-1.02+.145*j
        tube([(x-.2,.41+j*.032,z),(x,.458+j*.038,z),(x+.2,.41+j*.032,z)],.029,ink)
    tube([(x,.45,-.88),(x,.81,-1.32),(x,.93,-1.3),(x,.59,-.55),(x,.46,-.28)],.064,orange)
    tube([(x,.56,-1.01),(x,.88,-1.32)],.027,ice)
    ball((x,.016,.87),.171,pearl)
    ball((x,.016,.965),.108,ice)
    for j in range(3):ball((x+s*.394,.137,-.77+j*.246),.054,ice if j==0 else sun,7)
    blade([(s*1.19,.12,-.29,.55,.09),(s*1.67,.06,-.6,.57,.135),(s*2.18,.13,-1.13,.26,.068),(s*2.41,.34,-1.47,.018,.01)],lambda i,j:pearl if i==3 else gold if i<4 else orange,bone)
    tube([(s*1.33,.12,.19),(s*1.68,.06,-.04),(s*2.16,.13,-.86),(s*2.39,.328,-1.445)],.035,ink,5,bone,2)
    ball((s*2.32,.267,-1.38),(.078,.067,.15),glow if s==1 else red,9,bone)
    # landing claws, winch
    tube([(s*.71,-.23,.28),(s*.82,-.68,.4),(s*.74,-.84,-.51),(s*.72,-.48,-.84)],.084,ink,8)
    tube([(s*.74,-.77,-.78),(s*.76,-.825,.19),(s*.73,-.74,.75)],.067,pearl)
    tube([(s*.4,.023,-.98),(s*.61,.19,-1.27),(s*.779,.19,-1.16)],.062,steel)
    tube([(s*.57,-.51,.64,.11),(s*.58,-.51,1.56,.064),(s*.48,-.39,1.72,.04)],0,gold,7)
finish({1:(1,.23),2:(1,-.23)})
# Iris, bearer of the city. Flexible spine runs down negative Z.
asset('iris',2)
rows=[(-15,.5,.055,.04),(-13,.38,.43,.35),(-10,.04,.59,.48),(-7,-.26,1,.77),(-3,-.09,1.85,1.37),(1,.25,2.44,1.88),(4,.23,2.24,1.59),(5.67,.17,1.88,1.07),(6.61,.22,1.13,.56),(6.93,.29,.12,.14)]
hull(rows,lambda i,j: 'e3fcdd' if 15<=j<=21 else '6fefe2' if 14<=j<=22 else '213078' if 2<=j<=9 else '206699',24,sub=4)
for s in (-1,1):
    # prow whiskers and prismatic crown
    tube([(s*.32,.7,6.33,.29),(s*1.59,1.02,5.65,.35),(s*2.29,.91,4.62,.29),(s*3,1.57,2.6,.195),(s*3.2,2.44,1,.02)],0,'82f9ef',9,s=3)
    tube([(s*1.18,.12,6.58,.127),(s*2.97,-.31,6.16,.087),(s*4.54,.63,5.63,.067),(s*6,.51,3.8,.03)],0,sun,6,5,4)
    for i in range(5):
        x,y,z=1.1+i*.39,1.64+.18*i,4-i*1.4
        tube([(s*1,.97,z,.28),(s*x,y,z-.71,.25),(s*(x+.53),y+.63,z-1.5,.105),(s*(x+1.2),y+.91,z-3,.012)],0,'22cabc',8,5,2)
        ball((s*(x+.86),y+.78,z-2.27),(.081,.09,.21),sun,7,5)
    # enormous layered swimming lobes
    for k in range(5):
        f=1-k*.136
        path=[(1.6,.11,1.02,2.13,.52),(3.5,.48,.88,2.1,.48),(6.05,.64,-.33,1.7,.26),(8.63,.32,-2.53,1.08,.14),(11.8,1.42,-6.5,.013,.01)]
        path=[(s*x*f,y-k*.235,z-k*1.66,w*(1-.107*k),h) for x,y,z,w,h in path]
        blade(path,lambda i,j:['238ea4','245db2','694fac','493188','332667'][k] if j>0 else '36bbae',1,4)
        tube([(x,y+h,z+w,.145*(1-i*.229)) for i,(x,y,z,w,h) in enumerate(path)],0,glow if k%2==0 else pink,6,1,4)
        for j,(x,y,z,w,h) in enumerate(smooth(path,4)[5:14]):
            ball((x,y+h,z+.32*w),(.128,.058,.14+.076*cos(j)),ice if j%3==0 else '4affea+',6,1)
    for k in range(3):
        blade([(s*.12,.32,-11.6-k*.7,.5,.19),(s*1.39,.39,-13.58-k*.65,1.04,.178),(s*3.61,.6,-14.3-k*.92,.6,.13),(s*(5.43-k*.7),1.21,-15.57-k*1.33,.021,.012)],lambda i,j:glow if j==1 else '168dce' if k==0 else '5f49af',2,3)
    # face, nostril, paired iris eyes, gold waterline
    for i in range(3):
        x,y,z=2.033+.138*i,.36+i*.058,4.99-i*.57
        for dx,r,c in [(0,.505,ink),(.081,.4,sun),(.17,.26,ink),(.25,.124,ice)]:
            h=1-i*.228
            ball((s*(x+dx),y+(.099 if c==ice else 0),z),(.25*h,r*h,r*h*1.2),c,12)
    tube([(0,.05,6.84),(s*1.34,-.14,6.39),(s*1.94,-.27,5.44),(s*2.18,-.31,4.34)],.059,navy,6,s=3)
    tube([(0,-.12,6.68),(s*1.34,-.29,6.23),(s*1.94,-.42,5.3),(s*2.18,-.47,4.34)],.047,glow,6,s=3)
    # gill slits and flanks
    for j in range(7):
        z=3.03-j*.63; x=2.37-abs(z-.8)*.06
        tube([(s*(x-.33),1.22,z,.034),(s*(x+.03),.45,z-.21,.14),(s*(x+.085),-.09,z-.27,.095),(s*(x-.11),-.62,z-.01,.018)],0,glow if j%3 else sun,6,s=3)
    for k in range(5):
        path=[]
        for j,(z,y,w,h) in enumerate(smooth(rows,4)[3:32]):
            a=.28+k*.289+.135*sin(z*1.22+k*.72)
            p=(s*(w+.059)*cos(a),y+(h+.047)*sin(a),z)
            if k%2==0:
                ball(p,(.073+.069*k/4,.085,.087+.147*(.5+.5*sin(z))),ice if j%3==0 else glow,6)
            else:path.append(p)
        if path:tube(path,.039,glow if k==1 else pink,5)
    for k in range(4):
        tube([(s*1.27,-.48,2-k,.129),(s*2.7,-1.87,-k,.08),(s*2.65,-1.93,-4-1.4*k,.06),(s*1.58,-1.17,-7-k*1.38,.035),(s*1.95,-1.68,-10-k*1.56,.015)],0,glow if k<2 else sun,5,5,4)
for j,(z,y,w,h) in enumerate(smooth(rows,2)[2:-3]):
    ball((0,y+h,z),(.27,.15,.55),gold if j%3==0 else '4ddff9',9)
    tube([(0,y+h,z,.196),(0,y+h+.46,z-.51,.146),(0,y+h+.71,z-1.19,.017)],0,sun,7)
finish({1:(0,.07),2:(2,.18),5:(0,.14)})
# Hunter with an opening lower jaw
asset('needle',3)
hull([(-4.8,.1,.07,.09),(-2,0,.29,.4),(.34,.23,.87,.72),(1.6,.15,.64,.52),(2.86,.36,.04,.04)],lambda i,j:'42285c' if j>8 else '7c284d',14)
hull([(.46,-.21,.41,.21),(1.8,-.48,.55,.15),(2.78,-.19,.06,.06)],'ba3651',10,3)
for s in [-1,1]:
    blade([(s*.4,.17,0,1.11,.24),(s*1.55,-.21,-.67,.53,.13),(s*2.95,-1.05,-1.83,.02,.02)],lambda i,j:red if j==1 else 'b12e50',1)
    for j in range(5):
        ball((s*(.75-.076*j),.36,1.01+j*.245),(.094,.118,.143),red,8)
        x=.48-.072*j;z=1.4+.225*j
        for b,y,h in [(3,-.4,.3),(0,.08,-.31)]:
            tube([(s*x,y,z,.08),(s*x,y+h,z+.11,.003)],0,pearl,5,b)
    tube([(s*.69,.76,.04),(s*.71,.46,-.87),(s*.46,.31,-2.1),(s*.27,.09,-3.85)],.058,red,6)
    tube([(0,0,-3.85,.26),(0,s*.67,-4.36,.33),(0,s*1.46,-5.52,.012)],0,'df4538',7,2,3)
tube([(0,.7,.49,.32),(0,1.04,-.35,.25),(0,1.79,-1.66,.012)],0,orange,7)
finish({3:(0,.19),1:(0,.16)})
for name,palette in [('dart',['2094b6',sun]),('koi',['fe5d60',white]),('moth',['9659f5',glow])]:
    asset(name,4)
    hull([(-.56,0,.045,.077),(-.04,0,.132,.21),(.43,0,.113,.147),(.62,0,.006,.01)],lambda i,j:palette[1] if i==2 or j==3 else palette[0],7,sub=1)
    for s in [-1,1]:
        ball((s*.108,.048,.38),.043,ink,5)
        tube([(0,0,-.45,.074),(0,.14*s,-.626,.066),(0,.26*s,-.779,.003)],0,palette[1],4,2)
        if name=='moth':blade([(s*.08,.04,.04,.212,.09),(s*.86,.24,-.38,.015,.01)],palette[0],1)
    finish()
asset('veil',5)
hull([(-.79,.22,.03,.039),(-.54,.34,.77,.48),(0,.53,1.08,.62),(.54,.34,.77,.48),(.79,.22,.03,.039)],lambda i,j:'ad75e3' if j<7 else 'f45ca3',14)
hoop((0,.206,0),.98,.063,pink,18,axis='y',sy=.71)
for i in range(9):
    a=TAU*i/9
    tube([(cos(a)*(.65+.18*sin(t*.91+a)),-t*.42,sin(a)*.52,.048-.004*t) for t in range(8+i%3)],0,pink if i%2 else 'c075e6',4,5)
    ball((cos(a)*.83,.84,sin(a)*.45),.101,ice,6)
finish()
