from hart import *
# Optional glider fan, attached to the breastplate only during flight.
for i in [-1,1]:
    part('sail'+str(i),(.28*i,1,-.18),(0,0,i*.64))
    for j in range(10):
        t=j/9;length=2.21-.85*t*t
        p=(i*(.29+1.09*(1-t)),1.02+.32*(1-t),.16-.65*t)
        petal(p,(i*length,.16-.31*t,-.48-t*1.32),.24+t*.05,[teal,'44dcce','aaffdb',light],(0,.16,.05),(0,0,1),6)
        petal(p,(i*length*.69,.23-.23*t,-.35-t*.87),.233,[red,toast,'ffcc46',white],(0,.21,0),(0,0,1),6)
    tube([(.29*i,1.1,.16,.17),(.9*i,1.38,.28,.211),(1.49*i,1.51,.33,.156),(2.43*i,1.65,.16,.102),(3.51*i,1.57,-.09,.005)],[red,toast,gold,light])
from courier import *
