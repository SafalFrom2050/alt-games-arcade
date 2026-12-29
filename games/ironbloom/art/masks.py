"""Carved tournament masks. Side profiles identify the fighters at phone scale."""
from foundry import *

ivory='ffe8bf';ink='27152c';smoke='562740'
def face(i,shade,main,trim,eye):
    # A muzzle loft, with longer beak, wider jaw or a cropped chin.
    width=[1,.907,1.24,.992,.836,1.162,1.072,1.134,.947,1.04][i]
    length=[1,.45,.943,.292,1.462,.401,.782,1.01,.58,.327][i]
    height=[0,-.01,-.064,.024,.087,-.091,.013,-.02,.038,-.046][i]
    ivoryMask=[ivory,'e7ffc8','f5ba70','c9ecff','ffefce','e0643a','c475ac','e3f2eb','fff1c0','9044321'][i]
    if i==9:
        from forge import visor
        bulb((0,3.41,-.011),(.539,.513,.495),main,22,12)
        visor((0,3.351,.381),.423,eye,trim,'241b2f')
        ring((0,3.399,-.131),Z,.491,.042,trim,24,6)
        return
    def p(x,y,z):
        return (x*width,y+height,z)
    bulb(p(0,3.476,-.084),(.413*width,.382,.445),shade,16,8)
    # Sections look along the nose. Sharpen the cheek then taper towards the lip.
    path=[(3.568,-.172,.268,.261),(3.594,.008,.375,.348),(3.516,.229,.383,.297),
          (3.421,.355,.299,.249),(3.353,.469,.212,.207),
          (3.272,.472+.154*length,.151,.142),(3.179,.508+.271*length,.087,.076),
          (3.163,.518+.297*length,.039,.042)]
    rows=[]
    for y,z,w,d in path:
        row=[]
        for j in range(14):
            t=T*j/14
            row.append(p(w*expo(cos(t),.914),y+d*expo(sin(t),.803),z))
        rows.append(row)
    skin(rows[:5],ivoryMask)
    skin(rows[4:],ivoryMask if i not in [3,4,5] else trim)
    if i in [0,2,7]:
        bulb(p(0,3.196,.503+.249*length),(.084*width,.057,.077),ink,11,6,.76)
    if i==4:
        sweep([(*p(0,3.38,.383),.142,.136),(*p(0,3.296,.609),.122,.118),
               (*p(0,3.206,1.029),.078,.07),(*p(0,3.114,1.318),.004,.002)],'ff86221',10)
    for s in [-1,1]:
        # Long black socket, inset luminous iris, and a carved brow sweeping back.
        sweep([(*p(s*.061,3.386,.493),.007),(*p(s*.153,3.451,.466),.074,.033),
               (*p(s*.24,3.536,.412),.088,.043),(*p(s*.335,3.646,.291),.073,.037),(*p(s*.414,3.739,.077),.003)],
               ink,10,side=Y)
        sweep([(*p(s*.103,3.414,.513),.004),(*p(s*.163,3.46,.496),.049,.026),
               (*p(s*.211,3.515,.461),.059,.034),(*p(s*.273,3.581,.399),.004)],eye,9,side=Y)
        bulb(p(s*.165,3.459,.522),(.013,.023,.012),'fffbd42',7,5)
        sweep([(*p(s*.027,3.429,.464),.02),(*p(s*.109,3.556,.397),.093,.057),
               (*p(s*.214,3.652,.307),.106,.069),(*p(s*.322,3.753,.165),.087,.047),(*p(s*.433,3.887,-.109),.008)],
               ivoryMask if i in [0,1,4,7,8] else trim,9,side=Y)
        if i in [0,2,4,7]:
            h=.352 if i==7 else .134
            for j in range(2):
                sweep([(*p(s*.27,3.385-j*h,-.072),.12,.097),(*p(s*.343,3.394-j*h,-.128),.141,.164),
                       (*p(s*(.566-.04*j),3.257-j*h,-.366),.078,.072),(*p(s*(.621-.04*j),3.186-j*h,-.503),.004,.003)],
                       main if i==7 else shade,9,side=Y)
    if i in [1,3,5,6,8]:
        bulb(p(0,3.682,.376),(.071,.137,.073),eye,10,6,.904)
