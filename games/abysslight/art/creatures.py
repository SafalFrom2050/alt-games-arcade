from reef import *
# Kestrel, a bumblebee-sized research tug
asset('kestrel',1)
hull([(-1.38,-.05,.12,.16),(-1.1,0,.59,.46),(-.4,.04,.85,.69),(.55,0,.85,.71),(1.13,-.07,.62,.48),(1.64,-.1,.13,.13)],lambda i,j: [gold,gold,gold,gold,pearl,pearl,pearl,gold,gold,gold,orange,orange,ink,ink,navy,navy,navy,navy,ink,orange][j],20)
# smoked observation bubble, heavy gold yoke, dorsal sensor
ball((0,.42,.31),(.76,.66,.98),glass,22)
hoop((0,.42,.32),.744,.061,orange,26,axis='y',sy=1.33)
hoop((0,.49,.32),.754,.028,pearl,26,axis='y',sy=1.31)
for z in [-.261]:
    tube([(.74*sin(j*.196),.4+.68*cos(j*.196),z+.09*cos(j*.196)) for j in range(-8,9)],.044,gold)
tube([(0,.56,-.69),(0,1.064,-.04),(0,1.11,.36),(0,.56,1.28)],.052,ink,s=3)
tube([(-.514,.773,.708,.014),(-.387,.908,.736,.042),(-.23,.973,.738,.037),(-.115,1.001,.726,.006)],0,'92e8f8g',8,s=3)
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
    for j in range(3):
        z=-1+.137*j
        tube([(x-.2,.41+j*.032,z),(x,.458+j*.038,z),(x+.2,.41+j*.032,z)],.029,ink)
    tube([(x,.45,-.88),(x,.81,-1.32),(x,.93,-1.3),(x,.59,-.55),(x,.46,-.28)],.064,orange)
    tube([(x,.56,-1.01),(x,.88,-1.32)],.027,ice)
    ball((x,.016,.87),.171,pearl)
    ball((x,.016,.965),.108,ice)
    for j in range(3):ball((x+s*.394,.137,-.77+j*.246),.054,ice if j==0 else sun,7)
    blade([(s*1.19,.12,-.29,.55,.09),(s*1.67,.06,-.6,.57,.135),(s*2.18,.13,-1.13,.26,.068),(s*2.41,.34,-1.47,.018,.01)],lambda i,j:pearl if i==3 else gold if i<4 else orange,bone)
    tube([(s*1.33,.12,.19),(s*1.68,.06,-.04),(s*2.16,.13,-.86),(s*2.39,.328,-1.445)],.035,ink,5,bone,2)
    ball((s*2.32,.267,-1.38),(.078,.067,.15),glow if s==1 else red,9,bone)
    # Two white regatta bands, including the strip over the articulating wing tip.
    blade([(1.625*s,.068,-.566,.573,.141),(1.757*s,.075,-.672,.559,.14),(1.849*s,.082,-.778,.531,.125)],pearl,bone,3)
    blade([(2.148*s,.133,-1.126,.316,.074),(2.313*s,.227,-1.362,.146,.061),(2.433*s,.359,-1.477,.029,.012)],orange,bone,3)
    tube([(s*.939,.481,-.641),(s*.922,.527,-.406),(s*.911,.438,-.083)],.031,pearl,6)
    # landing claws, winch
    tube([(s*.71,-.23,.28),(s*.82,-.68,.4),(s*.74,-.84,-.51),(s*.72,-.48,-.84)],.084,ink,8)
    tube([(s*.74,-.77,-.78),(s*.76,-.825,.19),(s*.73,-.74,.75)],.067,pearl)
    tube([(s*.4,.023,-.98),(s*.61,.19,-1.27),(s*.779,.19,-1.16)],.062,steel)
    tube([(s*.57,-.51,.64,.11),(s*.58,-.51,1.56,.064),(s*.48,-.39,1.72,.04)],0,gold,7)
finish({1:(1,.23),2:(1,-.23)})
# Iris, bearer of the city. Keep a single unbroken swimming line from nose
# to flukes. The outer wings have their own travelling wave in the renderer.
asset('iris',2)
rows=[(-15,.5,.055,.04),(-13,.38,.43,.35),(-10,.04,.59,.48),(-7,-.26,1,.77),
      (-3,-.09,1.85,1.37),(1,.25,2.44,1.88),(3.6,.3,2.439,1.722),
      (5.31,.236,2.105,1.368),(6.129,.178,1.633,.968),
      (6.835,.153,1.024,.582),(7.193,.19,.476,.311),(7.274,.213,.039,.024)]
body=smooth(rows,5)
def flank(y,z):
    p,q=next(((p,q) for p,q in zip(body,body[1:]) if p[0]<=z<=q[0]),body[-2:])
    _,h,w,d=mix(p,q,(z-p[0])/(q[0]-p[0]))
    return w*sqrt(max(.008,1-((y-h)/d)**2))
def hide(i,j):
    if 21<=j<=32:return 'd1f5ea'
    if 20<=j<=33:return '74e7ec'
    if 2<=j<=15:return '142868'
    return '154e8e'
hull(rows,hide,36,sub=5)

def iris_eye(s):
    # A curved, recessed eye with a warm annulus, a dark pupil, reflected sky,
    # and a long protective brow whose tip meets the orbital ridge.
    def gem(y,z,w,h,d,c,k=24):
        bands=[]
        for r,offset in [(.051,d-.095),(.879,d-.077),(1,d-.018),(.913,d+.007),(.612,d+.021),(.311,d+.03),(.012,d+.034)]:
            band=[]
            for j in range(k):
                a=TAU*j/k
                u=z+r*w*cos(a)
                v=y+r*h*sin(a)-.143*(u-z)
                band.append((s*(flank(v,u)+offset),v,u))
            bands.append(band)
        skin(bands,c,6)
    gem(.398,5.38,.676,.527,.049,'0c1436e')
    gem(.398,5.38,.602,.467,.081,'ff9f31e')
    gem(.412,5.412,.517,.411,.114,'ffdd65e')
    gem(.445,5.405,.476,.39,.154,'235078e')
    gem(.471,5.413,.382,.324,.199,'071435e')
    gem(.564,5.542,.101,.091,.245,'fffff5e',12)
    gem(.359,5.157,.047,.042,.246,'8feaffe',10)
    tube([(s*(flank(y,z)+d),y,z,r)for y,z,r,d in [(.966,4.189,.019,.003),(1.032,4.657,.116,.052),
          (.979,5.037,.16,.104),(.828,5.462,.167,.19),(.65,5.841,.109,.145),(.593,6.069,.014,.051)]],0,'1a60a4',11,s=3)
    # The two echo marks taper into the waterline.
    for j in (0,1):
        tube([(s*(flank(y,z-j*.338)+.032),y,z-j*.338,r) for y,z,r in
              [(.459,4.532,.013),(.597,4.44,.073),(.761,4.298,.066),(.847,4.121,.003)]],0,ice if j==0 else glow,7,s=3)

for s in (-1,1):
    iris_eye(s)
    # A gold-tipped crown and swept crest growing from the head.
    tube([(s*.037,.406,7.15,.106),(s*.168,.951,6.47,.143),(s*.513,1.533,5.36,.186),
          (s*.861,1.958,4,.247),(s*1.376,2.35,2.03,.169),(s*1.619,2.586,.764,.006)],0,'39c9dd',11,s=4)
    tube([(s*.041,.456,7.132,.024),(s*.143,1.026,6.587,.054),(s*.461,1.643,5.453,.059),
          (s*.868,2.106,4,.052),(s*1.368,2.505,2.03,.049),(s*1.629,2.585,.747,.006)],0,ice,7,s=4)
    # A shallow smile following the real profile instead of a protruding jaw.
    tube([(s*.013,.194,7.311,.009),(s*.43,.113,7.23,.035),(s*.91,.006,6.929,.044),
          (s*1.269,-.059,6.659,.032),(s*1.666,-.03,6.054,.009)],0,'15285b',7,s=4)
    for j in range(3):
        z=3.96-j*.923
        tube([(s*.831,1.592,z,.189),(s*1.293,2.126,z-.68,.227),(s*1.777,2.697,z-1.651,.209),
              (s*(2.14+.31*j),2.958+j*.15,z-2.944,.133),(s*(2.55+.426*j),2.943+.074*j,z-4.178,.009)],
             0,['38dbeb','13adbd','3760aa'][j],11,5,3)
        ball((s*(2.529+.429*j),2.944+.074*j,z-4.116),(.076,.069,.141),sun,8,5)
    # One long continuous flipper with a raised leading edge, a half-length
    # second lobe and two slim streamers under the wing.
    path=[(1.839,-.141,1.323,1.411,.504),(3.168,-.024,.945,2.02,.451),(5.891,-.228,-.728,1.765,.373),
          (8.37,-.696,-2.934,1.162,.263),(10.21,-1.121,-5.694,.708,.147),(11.15,-1.056,-8.372,.226,.078),
          (11.681,-.727,-9.89,.029,.008)]
    path=[(s*x,y,z,w,h)for x,y,z,w,h in path]
    def wing(i,j):
        if j in (1,2):return '2de3e6' if i<21 else 'ffda79'
        if j in (3,4):return '74efe1'
        if j in (0,7):return '1678b7'
        return '24b4d2'
    blade(path,wing,1,4)
    tube([(x,y,z+w,.116*(1-i*.143)) for i,(x,y,z,w,h) in enumerate(path)],0,glow,7,1,4)
    tube([(x,y+h+.012,z+.61*w,.048*(1-i*.138))for i,(x,y,z,w,h)in enumerate(path)],0,ice,6,1,4)
    blade([(s*1.263,-.574,-1.464,1.436,.315),(s*2.71,-1.167,-2.051,1.388,.294),(s*4.69,-2.013,-3.713,1.052,.174),
           (s*6.31,-2.28,-6.47,.413,.122),(s*6.913,-2.131,-8.596,.017,.02)],lambda i,j:'193789' if j in (0,1,6,7) else '58dbc9',1,4)
    for j,(x,y,z,w,h) in enumerate(smooth(path,4)[3:20]):
        ball((x,y+.58*h,z+.816*w),(.099,.044,.199 if j%3==0 else .09),ice if j%3==0 else '85fefa+',7,1)
    # Flukes fan in the vertical stroke, with a pale edge visible from below.
    flukes=[(s*.069,.382,-12.241,1.115,.321),(s*1.116,.465,-13.726,1.764,.397),
            (s*3.264,1.197,-14.652,1.521,.25),(s*4.898,1.93,-16.354,.736,.131),(s*5.596,2.269,-18.611,.012,.01)]
    blade(flukes,lambda i,j:['265aa7','59e3e9','37bde2','7de8eb','197eae','2184b0','293882','18318c'][j],2,4)
    tube([(x,y,z+w,.104*(1-i*.22)) for i,(x,y,z,w,h) in enumerate(flukes)],0,glow,6,2,4)
    for j in range(3):
        z=2.748-j*.512
        tube([(s*(flank(y,z+b)+.026),y,z+b,r) for y,b,r in [(1.652,-.453,.01),(1.459,-.369,.078),(1.159,-.187,.109),(.883,0,.03)]],
             0,ice if j==0 else '5bf1de',7,s=3)
    for j,(z,y,w,h) in enumerate(body[4:32]):
        a=.361+.082*sin(j*.718)
        ball((s*(w+.012)*cos(a),y+(h+.023)*sin(a),z),(.064,.079,.132),ice if j%6==0 else '4ed5e0+',7)
        if j%2==0:
            ball((s*(w+.016)*cos(a+.257),y+(h+.017)*sin(a+.257),z-.14),(.049,.043,.055),glow,6)
    for k in range(3):
        tube([(s*1.93,-.32,1.2-k,.057),(s*(3.05+.421*k),-1.941,-.828-k,.063),(s*(4.68+.457*k),-2.616,-4.31-1.4*k,.056),
               (s*(4.116+.697*k),-1.881,-8.431-k*1.29,.037),(s*3.09,-1.31,-12-k*1.557,.008)],
             0,['28ecf4+','726cf5','ffc25e+'][k],6,5,4)
for j,(z,y,w,h) in enumerate(smooth(rows,2)[2:12]):
    tube([(0,y+h-.062,z,.179),(0,y+h+.259,z-.382,.141),(0,y+h+.412,z-.868,.013)],0,'ffe082' if j%2==0 else '64edf2',7)
tube([(0,.305,7.27,.046),(0,.67,7.057,.089),(0,1.866,6.502,.074),(0,2.869,4.123,.048),(0,3.197,1.002,.018)],0,sun,8,s=5)
ball((0,3.197,1.002),(.067,.062,.156),ice,8)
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
