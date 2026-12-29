from foundry import *
# Distinct skeleton dress, architecture and moving appendages
def anatomy(i,s,shade,main,trim,eye):
    k=str(s)
    # back and sternum
    joint('chest')
    if i==2:
        bulb((s*.59,2.863,-.31),(.836,.786,.834),main,11,7,.79,soft=False)
        for j in range(4):
            a=V((s*(.48+j*.163),3.21,-.536))
            sweep([(*a,.138),(*(a+Y*.486),.127),(*(a+Y*.621),.158)],shade,7,False)
            rod(a+Y*.557,a+Y*.652,.11,eye,6)
    if i==4:
        for j in range(4):
            sweep([(s*.25,2.34,-.246,.215),(s*(.62+j*.119),2.483,-.431,.218),(s*(1.586+j*.19),1.116,-1.15+j*.34,.016)],main if j%2 else trim,6,False)
    if i==5:
        bulb((s*.364,2.347,-.426),(.953,.887,.807),main,12,7,.65)
        for j in range(3):
            x=s*(1.05+.16*j);z=-.56-.211*j
            sweep([(s*.413,1.829,.091,.199),(x,1.255,z,.219),(x*1.37,.26,z*1.32,.085),(x*1.16,.02,z*1.51,.01)],shade if j%2 else trim,7,False)
    if i==6:
        for j in range(5):
            y=1.42-.263*j
            bulb((s*.21,y,-.452),(.435+.143*j,.256,.636+.158*j),trim if j%2 else main,10,5,soft=False)
    if i==7:
        for j in range(9):
            a=V((s*rnd(.21,.69),rnd(2.25,2.93),-.385))
            leaf(a,a+V((s*rnd(.49,.94),rnd(.1,.73),rnd(-1.15,-.86))),.234,pick(shade,main,trim))
    if i==9:
        sweep([(s*.34,2.84,.321,.147),(s*.47,3.01,-.295,.188),(s*.789,2.962,-.836,.226),(s*1.11,2.279,-1.215,.163),(s*1.382,1.676,-1.907,.033)],'ed334d',7,True,.62)
    joint('wing'+k,(s*.412,2.76,-.416),'chest',[(j,(0,s*f,.111*f),(0,0,0))for j,f in [(1,0),(24,.57),(46,0),(68,-.57),(91,0)]])
    if i in [1,3,8]:
        for j in range(8):
            t=(j/7)*2.18-.91
            a=V((s*.411,2.745,-.416))
            d=V((s*cos(t),sin(t),-.33))
            r=(3.431 if i==3 else 2.525 if i==8 else 2.315)*(.89+.23*cos(t*4.54))
            side=V((-s*sin(t),cos(t),0))
            leaf(a,a+d*r,.194+r*.069,pick(main,trim) if i!=3 else [shade,main,trim][j%3],(0,.13,.129),side)
            sweep([(*a,.105),(*(a+d*r*.67+Z*.139),.127),(*(a+d*r),.006)],trim,6,False)
            if i==3:
                bulb(a+d*r*.8+Z*.16,(.159,.166,.053),shade,7,5)
                bulb(a+d*r*.8+Z*.211,(.095,.109,.052),eye,7,5)
    if i==8:
        for j in range(5):
            t=j*.405-.433
            a=V((s*.579,2.954,-.606));d=V((s*sin(t),cos(t),0))
            rod(a+d*1.2,a+d*2.65,.063,trim,6)
            bulb(a+d*2.774,(.138,.27,.137),eye,6,5,soft=False)
        if s==1:
            ring((0,3.143,-.762),Z,1.846,.096,trim,32)
            ring((0,3.143,-.762),Z,2.088,.059,eye,36)
    joint('horn'+k)
    if i==1:
        for j in range(7):
            a=V((s*.162,3.446,.246));t=T*j/7
            leaf(a,a+V((s*(.631+.401*cos(t)),.944+.519*sin(t),.467*cos(t))),.316,pick(main,trim,'ff7e95'),(0,.088,.241))
        rod((s*.145,3.532,.37),(s*.263,4.396,.534),.034,trim)
        bulb((s*.266,4.422,.534),(.08,.128,.069),eye,7,5)
    if i==2:
        path=[]
        for j in range(19):
            t=T*j/15;r=1.064-j*.043
            path.append((s*(.58+.04*j),3.395+r*.844*cos(t),.167-r*sin(t),.286-.013*j))
        sweep(path,trim,9,False,side=X)
        for j in range(1,17,2):
            a=V(path[j][:3]);b=V(path[j+1][:3])
            rod(a,a.lerp(b,.34),path[j][3]*1.062,shade,9)
    if i==3:
        sweep([(s*.247,3.39,.412,.091),(s*.474,4.163,.056,.064),(s*.884,4.767,-.208,.013)],trim,7)
        for j in range(6):
            a=V((s*(.363+j*.05),3.827+j*.118,.138-.062*j))
            leaf(a,a+V((s*.276,.146,-.096)),.062,eye)
    if i==4:
        sweep([(s*.261,3.24,.473,.187),(s*.145,3.124,1.16,.146),(0,2.88,1.986,.007)],trim,7,False)
        for j in range(4):leaf((s*.154,3.32,.116),(s*(.16+.11*j),4.138+j*.177,-.91),.164,pick(main,trim,eye))
    if i==5:
        rod((s*.281,3.32,.23),(s*.479,3.875,.519),.118,shade)
        bulb((s*.48,3.886,.521),(.223,.181,.197),trim,8,6)
        bulb((s*.488,3.92,.656),(.112,.097,.096),eye,8,6)
    if i==6:
        for j in range(11):
            t=pi*(j/10)-1.23
            a=V((s*.184,3.12,-.156))
            d=V((s*cos(t),1.21*sin(t),-.091))*1.65
            leaf(a,a+d,.387,main if j%2 else trim,(0,0,.041),(-s*sin(t),cos(t),0))
            bulb(a+d*.843+Z*.065,(.096,.098,.041),eye if j%3==1 else shade,7,4,soft=False)
    if i==7:
        sweep([(s*.269,3.496,.05,.28),(s*.555,3.88,.034,.231),(s*.852,4.429,-.134,.016)],main,6,False)
        for j in range(4):
            leaf((s*.33,3.227,.17),(s*(.881+j*.084),3.31-j*.242,.017),.244,trim if j==1 else shade)
        bulb((s*.191,3.087,.871),(.258,.216,.497),shade,9,6,.61,soft=False)
        rod((s*.292,3,.947),(s*.273,2.649,1.04),(.074,.008),trim,7)
    if i==8:
        for j in range(4):
            x=.097+.149*j
            sweep([(s*x,3.296,.28,.113),(s*x*1.44,3.839,.342,.174),(s*x*2.1,4.19+(.384 if j%2==0 else 0),.208,.01)],trim,7,False)
    if i==9:
        bulb((s*.164,3.443,.126),(.334,.446,.481),main,12,6,.54)
        bulb((s*.183,3.399,.575),(.208,.047,.059),eye,8,5)
        sweep([(s*.261,3.423,.22,.111),(s*.386,3.794,.217,.153),(s*.436,4.195,.461,.036)],trim,6,False)
    joint('elbow'+k)
    if i in [2,5,8,9]:
        r={2:.583,5:.53,8:.466,9:.465}[i]
        rod((s*1.483,1.784,.154),(s*1.348,1.096,.46),(r*.82,r),shade,10)
        for j in range(3):rod((s*1.391,1.239+j*.186,.409-j*.055),(s*1.38,1.302+j*.186,.363-j*.055),r*.998,trim,10)
    joint('fist'+k)
    if i==5:
        for j in [-1,1]:
            sweep([(s*1.382,.932,.49,.334),(s*(1.36+j*.412),.598,.611,.302),(s*(1.31+j*.415),.309,.952,.172),(s*(1.246+j*.113),.323,1.418,.036)],main if j<0 else trim,8,False)
    if i in (1,3,6):
        for j in range(4):
            t=j*pi/2
            leaf((s*1.35,.966,.491),(s*(1.37+.548*cos(t)),.425,1.045+.372*sin(t)),.221,pick(trim,main),(.19,0,0))
    if i==4:
        rod((s*1.47,.953,-.731),(s*1.36,.859,1.398),.116,shade,8)
        sweep([(s*1.36,.849,1.246,.216),(s*1.35,.855,1.558,.314),(s*1.33,.845,2.056,.014)],trim,6,False)
    if i==7:
        for j in [-1,1]:
            leaf((s*(1.42+j*.175),.827,.49),(s*(1.48+j*.131),.246,1.44),.11,eye)
    if i==9:bulb((s*1.319,.875,.514),(.443,.406,.433),'a5293b1',10,6,.56)
