#!/bin/bash
# sheet.sh out.jpg f,f,f [scale]
C=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
rm -f /tmp/q_*; CHROME=$C GL=swangle node scripts/stills.mjs LakeVanished /tmp/q_ $2 ${3:-0.35} 2>&1 | grep -E "err|Error|error" | head
python3 - "$1" "$2" <<'P'
import sys
from PIL import Image, ImageDraw
fs=sys.argv[2].split(','); ims=[Image.open(f'/tmp/q_{f}.jpg') for f in fs]; w,h=ims[0].size; c=min(7,len(ims)); r=(len(ims)+c-1)//c
o=Image.new('RGB',(c*w,r*h))
for i,(m,f) in enumerate(zip(ims,fs)): ImageDraw.Draw(m).text((6,6),f,fill='red'); o.paste(m,((i%c)*w,(i//c)*h))
s=min(1,1950/o.width); o.resize((int(o.width*s),int(o.height*s))).save(sys.argv[1],quality=88)
P
