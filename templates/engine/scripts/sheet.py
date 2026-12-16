import sys
from PIL import Image
files=sys.argv[2:]; ims=[Image.open(f) for f in files]
w,h=ims[0].size; n=len(ims); cols=min(4,n); rows=(n+cols-1)//cols
o=Image.new('RGB',(cols*w,rows*h),'white')
for i,im in enumerate(ims): o.paste(im,((i%cols)*w,(i//cols)*h))
o.thumbnail((1600,1600*rows)); o.save(sys.argv[1],quality=85)
