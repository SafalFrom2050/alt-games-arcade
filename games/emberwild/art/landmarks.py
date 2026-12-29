from workshop import *
# Landmarks and regional silhouettes. The flywheel and sail share a pivot in runtime.
part('mill',group='Wind library')
lathe((0,0,0),[(-.2,1.2),(.53,1.24),(.67,1.071),(2.61,.94),(2.71,.981),(3.94,.87),(4.052,1.11),(4.181,1.16),(4.24,1.112),(4.447,.743),(4.51,.683),(4.89,.31),(5.2,.01)],[stone,bark,'f2c680',gold,'f7daa2',bark,red,gold,teal,gold,teal,gold],14,False)
for a in angles(9):
    x,z=sin(a),cos(a)
    stick((1.121*x,.338,1.121*z),(.921*x,4,.921*z),.069,bark,6)
    ball((.99*x,2.22,.99*z),(.169,.319,.173),[bark,light,light,gold],8)
stick((0,3.22,.31),(0,3.22,1.698),.21,iron if 'iron' in globals() else ink)
part('fan',(0,3.22,1.72),(0,0,2.8))
hoop((0,3.22,1.72),.482,.073,gold,False)
ball((0,3.22,1.72),.241,light)
for a in angles(6):
    x,z=sin(a),cos(a)
    stick((0,3.22,1.72),(2.771*x,3.22+2.771*z,1.72),.058,bark,6)
    for j in range(6):
        k=.629+j*.321
        stick((k*x,3.22+k*z,1.72),(k*x+z*.48,3.22+k*z-x*.48,1.78),.154,[red,pink,'ffc760','ffda85','fff0ad','ffdc7c'][j],4,.139)
    ball((2.74*x,3.22+2.74*z,1.72),.082,light,6)
part('pavilion',group='Floating kitchens')
for j in range(3):
    r=1-j*.18;y=1.654*j
    for a in angles(6):
        x,z=r*1.354*sin(a),r*1.354*cos(a)
        stick((x,y-.9,z),(x,y+1.623,z),.14,red)
        ball((x,y+1.332,z),(.236,.311,.236),['ff7b31',light,red],8)
    lathe((0,y,0),[(.323,1.673*r),(.43,1.673*r),(.58,1.403*r),(1.22,1.379*r),(1.44,1.821*r),(1.541,2.157*r),(1.634,2.277*r),(1.711,1.812*r),(1.91,1.317*r),(2.18,.963*r)],[gold,coal,teal,bark,coal,gold,'20677b','137783','359793'],8,False)
tube([(0,5.31,0,.61),(0,5.874,0,.353),(0,6.111,0,.19),(0,6.717,0,.019)],[teal,gold,light])
part('bottle')
lathe((0,0,0),[(-.2,1.18),(.28,1.24),(1.354,1.49),(1.774,1.442),(2.218,.847),(2.779,.61),(3.14,.68),(3.331,.541),(3.35,.36),(3.756,.324)],['453655','904344','ffc567',red,'91333a',gold,bark,teal,coal],10,False,.097)
hoop((0,1.21,1.396),.603,.104,gold,False)
ball((0,1.21,1.453),(.502,.521,.211),'ff884ae',9,False)
for i in [-1,1]:hoop((1.45*i,2,0),.586,.13,bark,False,12)
part('bunting')
for i in [-1,1]:
    stick((2.49*i,0,0),(2.49*i,3.7,0),.068,bark)
    ball((2.49*i,3.7,0),.144,light,6)
for j in range(12):
    x=-2.49+j*.415;y=2.62+x*x*.134
    stick((x,y,0),(x+.415,2.62+(x+.415)**2*.134,0),.024,gold,4)
    tube([(x+.209,y,0,.19,.028),(x+.209,y-.256,.05,.167,.036),(x+.18,y-.69,.116,0,0)],[[teal,red,'ffb452','6cd7cf'][j%4]+('w' if j%4!=3 else 'w'),white+'w'],4,False,(1,0,0))
part('springtree')
tube([(0,-.3,0,.716),(0,.52,0,.455),(-.493,1.291,0,.337),(-.416,2.134,-.17,.32),(.49,3.091,0,.194),(.66,4.57,-.37,.034)],['503044','784044','592e42','935148','46263c'],7,False)
for j in range(9):
    a=2.41*j;x=(2.63-j*.154)*sin(a);z=(2.63-j*.154)*cos(a)
    y=2.44+j*.264
    tube([(-.287,1.87+j*.149,0,.167),(x*.672,y-.53,z*.672,.114),(x,y,z,.036)],['5b2c42','804242'],6,False)
    for k in range(3):
        ball((x+R()*.53,y+R()*.43,z+R()*.43),(.967,.561,.88),['ce4a59w','ff8485w','ffb8a3w'],6,False,.44)
    for k in range(3):
        ball((x+R()*.77,y+.68,z+R()*.593),(.247,.181,.242),'ffe4b7w',5,False,.5)
part('peak')
lathe((0,0,0),[(-2,3.2),(.41,2.811),(2.1,2.61),(3.87,2.11),(5.5,1.81),(5.733,1.84),(6.68,1.3),(7.269,.813,.946,.183),(8.533,.09,.158,.58)],['464271','53537d','737497','7b82a4','8a92ba','c7e4eb','fffcdf','fffdef'],9,False,.183,.68)
part('bridgefoot')
for i in [-1,1]:
    tube([(i*1.77,-6.2,0,.626),(i*1.61,-4,0,.323),(i*1.57,-3.19,0,.426),(i*1.31,-1.64,0,.513),(i*.79,-.788,0,.672),(i*.241,-.332,0,.882)],['3d496d','a1b6b2','5a6489','9ebdb7','aab4b4'],7,False)
    hoop((i*1.61,-3.47,0),.428,.115,gold,True,8)
part('kite')
petal((0,0,.32),(0,.021,-1.16),.49,[pink,gold,light,red],(0,.16,0),(1,0,0))
for i in [-1,1]:petal((0,.021,.12),(i*1.096,.22,-.67),.292,[teal,mint,white,gold],(0,.21,0),(0,0,1))
part('moss')
for j in range(14):
    a=j*2.39;r=R()
    ball((r*sin(a),.11,r*cos(a)),(.281,.132,.254),['298052','68b44c','b5d958'],5,False,.52)
part('reedmat')
for i in range(13):
    x=R()*1.8-.9;z=R()*1.8-.9
    tube([(x,0,z,.068,.025),(x+.034,.19,z,.043,.015),(x+.19,.296+R()*.24,z-.058,.003,.005)],['57a548f','b8ce47f'],3,False)
part('sunfruit')
for j in range(5):
    a=tau*j/5
    ball((.53*sin(a),.16,.53*cos(a)),(.353,.312,.362),['ba4620','ff8a2f','ffc944'],8)
    stick((.53*sin(a),.396,.53*cos(a)),(.53*sin(a),.57,.53*cos(a)),.036,bark,4)
    petal((.53*sin(a),.52,.53*cos(a)),(.218,.114,-.208),.104,mint)
part('fountain')
for j in range(3):
    h=j*1.18;r=1-j*.16
    lathe((0,h,0),[(0,.687*r),(.26,.714*r),(.33,.589*r),(.76,.422*r),(1.04,1.267*r),(1.139,1.341*r),(1.236,1.296*r),(1.237,1.15*r)],[stone,gold,'8ac1c1',stone,teal,gold,'77e0f3e'],12,False)
    for k in range(5):
        a=k*1.257+j
        x,z=sin(a)*1.267*r,cos(a)*1.267*r
        tube([(x,1.22+h,z,.062),(x*1.21,1.159+h,z*1.21,.076),(x*1.23,.417+h,z*1.23,.037)],'88efffe',4)
