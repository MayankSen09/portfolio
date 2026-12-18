"""Draw a perspective Bitcoin coin resting on the picnic blanket."""
from pathlib import Path
from PIL import Image, ImageDraw
im=Image.new('RGBA',(56,34))
d=ImageDraw.Draw(im)
d.ellipse((3,10,53,31),fill=(47,25,35,130))
d.ellipse((4,8,51,28),fill='#744019')
d.rectangle((8,17,46,24),fill='#a65a19')
d.ellipse((4,6,51,25),fill='#c5781c',outline='#754019',width=1)
for x in range(10,47,4):
    y=round(24-4*((x-28)/22)**2)
    d.line((x,y,x,y+2),fill='#79401a')
d.ellipse((4,4,50,23),fill='#ffcc58',outline='#874719',width=1)
d.ellipse((8,6,46,21),fill='#b96b18')
d.ellipse((9,7,45,20),fill='#e99c28')
d.arc((6,5,48,22),185,320,fill='#fff0a0',width=2)
d.arc((8,6,46,21),15,100,fill='#a95818',width=1)
mark=['0010100','0010100','1111110','0110011','0110011','0111110',
      '0110011','0110011','1111110','0010100','0010100']
stamp=Image.new('RGBA',(14,11))
sd=ImageDraw.Draw(stamp)
for y,row in enumerate(mark):
    for x,v in enumerate(row):
        if v=='1': sd.rectangle((2*x,y,2*x+1,y),fill='#fff0a1')
stamp=stamp.resize((16,10),Image.Resampling.NEAREST)
im.alpha_composite(stamp,(20,9))
im.save(Path(__file__).resolve().parents[1]/'dist/assets/bitcoin-coin.png')
