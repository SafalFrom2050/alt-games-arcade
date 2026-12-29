"""The keeper, the broken sun bell, and eight moving set pieces."""
from forge import *
project('Stormback | The last keeper')
for name,c,k in [
 ('Night','14244b',0),('Slate','35497a',0),('Stone','7f789c',0),('Bronze','a15132',1),('Snow','ffefe0',0),
 ('Ocean','11567e',0),('Mint','35c593',0),('Moss','33746a',0),('Petal','ff7282',0),('Gold','ffbb46',1),
 ('Hull','ac2837',0),('Red','ff5827',0),('Paper','fff6d3',0),('Hair','2e1738',0),('Window','ffdd70',2),
 ('Glass','74d6ff',3),('Gleam','bdfff2',2),('Spirit','44ffce',6),('Dark','1a3061',5),('Fin','ff7941',7),
 ('Skin','d58354',0),('Warm','ffa571',0),('Mouth','832234',0),('Reed','65bcbc',0),('Aqua','09cab1',0),
 ('Visor','23456d',3),('Azure','286cb1',0)]:
    mat(name,c,k)
def disc(x,y,z,r,h,c,top=None,n=9,d=False):
    loft(c,[(x,y,z,r,r),(x,y+h,z,r if top==None else top,r if top==None else top)],c,'y',n,1,1,d)
def pipe(p,q,r,c,d=False):cord(c,[(*p,r),(*q,r)],c,5,1,detail=d)
begin('keeper')
for a in [-1,1]:
    z=a*.34
    orb('Boot sole',(.05,.14,z),(.199,.091,.334),'Hair')
    orb('Riding boot',(.08,.234,z),(.198,.147,.32),'Bronze')
    cord('Spat',[(.13,.23,z,.168),(.14,.47,z,.148),(-.08,.746,z,.159)],'Ocean',9)
    cord('Breeches',[(-.08,.68,z,.171),(-.07,.85,z,.178),(.19,1.21,z*.38,.209)],'Slate',9)
    torus('Gaiter',(.112,.51,z),.154,.028,'Gold','y',12,5)
joint('robe',(0,1.28,0),'root',[key(),key(16,(-.51,.42,-.22),(-.11,-.19,0)),key(29,(-.12,.13,.13)),key(45,(-.42,.12,.11),(-.1,-.24,0)),key(61)])
def coat(name,seq,c):loft(name,[(x,y,z,w,h) for y,w,h,x,z in seq],c,'y',16,3)
coat('Keeper tunic',[(.88,.52,.49,.16,-.22),(1.2,.426,.341,.15,-.056),(1.51,.321,.32,.09,.024),(1.83,.405,.345,.04,.126),(2.11,.454,.32,0,.19),(2.24,.289,.274,0,.17)],'Ocean')
coat('Wind sash',[(1.27,.439,.379,.142,-.046),(1.37,.39,.34,.131,-.013),(1.48,.353,.342,.1,.019)],'Gold')
coat('Ruff',[(1.98,.495,.385,.02,.166),(2.14,.493,.42,0,.19),(2.271,.37,.37,0,.193)],'Aqua')
for a in [-1,1]:
    joint('robe')
    cord('Piping',[(.15+a*.38,.93,-.41,.031),(.13+a*.214,1.32,-.27,.029),(.1+a*.28,1.64,-.19,.031),(a*.372,2,.015,.041)],'Gold',7,3)
    joint('cape'+str(a),(.06,2,.07),'robe',[key(),key(23,(-.31,.19*a,.13*a)),key(43,(.16,-.23*a,-.1*a)),key(61)])
    cord('Streamer',[(a*.17,2.13,-.1,.124),(a*.321,1.73,-.524,.296),(a*.44,1.44,-1.24,.317),(a*.57,1.68,-2.19,.154),(a*.71,1.44,-2.62,0)],'Aqua',9,3,1.38,(1,0,0))
    joint('reach'+str(a),(a*.32,2.05,.13),'robe',[key(),key(14,(-.28,.66*a,-.13*a)),key(32,(-1.23,1.33*a,-.58*a)),key(44,(.3,.47*a,0)),key(61)])
    cord('Embroidered sleeve',[(a*.27,2.06,.15,.206),(a*.47,1.96,.25,.245),(a*.54,1.74,.551,.199),(a*.48,1.64,.76,.162)],'Azure',11,3)
    cord('Cuff',[(a*.48,1.64,.737,.181),(a*.44,1.67,.92,.159)],'Gold',10)
    cord('Glove',[(a*.44,1.67,.92,.13),(a*.37,1.76,1.09,.117)],'Bronze',9)
    orb('Hand',(a*.34,1.79,1.14),(.152,.181,.14),'Hair')
joint('face',(0,2.24,.19),'robe',[key(),key(19,(.3,-.4,0)),key(37,(-.14,.56,.1)),key(61)])
orb('Hair',(0,2.71,.046),(.503,.583,.472),'Hair',16,11)
orb('Bun',(0,3.04,-.42),(.41,.362,.383),'Hair',14,7)
torus('Sun clasp',(0,3.21,-.42),.37,.041,'Gold','y')
coat('Cheeks',[(2.24,.12,.16,0,.37),(2.33,.31,.33,0,.31),(2.61,.447,.394,0,.257),(2.94,.393,.346,0,.184),(3.09,.21,.19,0,.151)],'Warm')
orb('Nose',(0,2.535,.663),(.067,.056,.057),'Skin',9,5)
cord('Smile',[(-.123,2.457,.615,.009),(0,2.42,.651,.018),(.123,2.457,.615,.009)],'Mouth',7,3)
for a in [-1,1]:
    orb('Eye',(a*.216,2.616,.594),(.058,.098,.053),'Hair',11,6)
    orb('Catchlight',(a*.195,2.66,.633),(.02,.025,.023),'Snow',7,4)
    cord('Brows',[(a*.091,2.752,.614,.021),(a*.24,2.767,.552,.023),(a*.313,2.748,.511,.004)],'Hair',7)
    cord('Curl',[(a*.18,3.11,.47,.127),(a*.411,2.849,.392,.13),(a*.456,2.57,.25,.094),(a*.347,2.286,.453,.011)],'Hair',9,3)
    orb('Goggles',(a*.21,2.94,.512),(.241,.218,.077),'Gold',14,8)
    orb('Glass',(a*.21,2.94,.582),(.189,.161,.081),'Visor',14,8)
    orb('Rim',(a*.21,2.99,.631),(.151,.051,.031),'Glass')
    orb('Ear stud',(a*.434,2.46,.22),(.072,.131,.098),'Window')
    cord('Pin',[(a*.18,3.01,-.37,.064),(a*.52,3.24,-.481,.043),(a*.851,3.34,-.512,0)],'Gold')
begin('outrigger')
for y,w,c in [(0,.61,'Night'),(.06,.64,'Gleam'),(.103,.61,'Gold'),(.14,.56,'Ocean')]:
    loft('Runner',[(0,y+.28,-1.62,.02,.03),(0,y+.061,-1.04,w*.81,.061),(0,y,0,w,.064),(0,y+.02,.88,w*.74,.05),(0,y+.16,1.43,.1,.029)],c,steps=3,n=12,p=.58)
for a in [-1,1]:
    wedge('Fin',(a*.41,.14,-.2),(a*.31,.18,-1.19),(a*1.2,.36,-1.37),'Aqua',.071)
    cord('Motor',[(a*.43,.141,-1.32,.124),(a*.46,.185,-.72,.151),(a*.56,.107,-.36,.09)],'Night',9)
    orb('Intake',(a*.43,.141,-1.34),(.111,.112,.065),'Gleam')
begin('airsail')
for a in [-1,1]:
    for k in range(5):
        w=4.7-.47*k
        wing=[(a*.17,.03,.44-k*.16,.22),(a*1.63,.42,.81-k*.52,.45),(a*w*.76,.59,.61-k*.62,.38),(a*w,.93-k*.19,-.46-k*.81,0)]
        cord('Silk feather',wing,['Gold','Paper','Aqua','Paper','Fin'][k],7,3,.18)
    cord('Edge',[(a*.29,.09,.66,.12),(a*1.42,.41,1.19,.12),(a*3.07,.61,.948,.08),(a*4.67,.936,-.4,0)],'Night',6,3)
begin('turbine')
torus('Ring',(0,0,0),13,.78,'Night','z',32,7)
torus('Rim',(0,0,-.69),13,.118,'Spirit','z',32,5)
joint('rotor',(0,0,0),'root')
for j in range(12):
    def vane(r,a):return (r*sin(j*pi/6+a),r*cos(j*pi/6+a),0)
    wedge('Blade',vane(13.2,-.15),vane(13.2,.26),vane(9,.41),'Fin' if j%2 else 'Paper',.57)
    pipe(vane(9,.41),vane(13.2,.26),.16,'Gold')
begin('lens')
torus('Tide clock',(0,0,0),4.54,.54,'Night','z',32,8)
torus('Rim',(0,0,-.44),4.41,.26,'Gold','z',32,6)
for j in range(12):
    a=j*pi/6
    pipe((3.33*sin(a),3.33*cos(a),-.47),(4.4*sin(a),4.4*cos(a),-.47),.115,'Window')
joint('hand',(0,0,0),'root')
wedge('Needle',(-.48,-.6,-.6),(.48,-.6,-.6),(0,3.94,-.6),'Fin',.22)
orb('Hub',(0,0,-.69),(.48,.48,.28),'Gold')
begin('seed')
orb('Floret',(0,0,0),(1.1,1.1,1.03),'Window')
for j in range(8):
    a=j*pi/4
    cord('Petal',[(r*sin(a),r*cos(a),.51*r,w) for r,w in [(.48,.24),(1.61,.81),(2.72,.67),(3.11,.04)]],'Petal' if j%2 else 'Paper',8,2,.37,(0,0,1))
begin('shard')
for j in range(5):
    x=sin(1.3*j)*2
    cord('Spire',[(x,-4,cos(1.3*j)*2,1.42),(x,3+j,0,1.03),(x*1.8,6+j,0,0)],['Spirit','Glass','Snow','Reed','Glass'][j],5,1,smooth=False)
begin('sunseal')
for j in range(8):
    a=pi*j/4
    joint('arc'+str(j),(0,0,0),'root',[key(),key(12,(0,0,.16),(sin(a)*7.21,cos(a)*7.21,j*.27)),key(61)])
    cord('Arc',[(sin(a+k*pi/32)*8,cos(a+k*pi/32)*8,0,.48) for k in range(-4,5)],'Gold',8,1)
    orb('Dial',(8*sin(a),8*cos(a),0),(.89,.89,.69),'Spirit',8,5)
    wedge('Corona',(7.4*sin(a-.26),7.4*cos(a-.26),0),(7.4*sin(a+.26),7.4*cos(a+.26),0),(11.7*sin(a),11.7*cos(a),0),'Window',.5)
finish('daystar',.29)
