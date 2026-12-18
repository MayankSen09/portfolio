"""Prepare independently animated layers from the original lakeside artwork."""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from pathlib import Path
import numpy as np
from scipy.ndimage import distance_transform_edt

assets=Path(__file__).resolve().parents[1]/'dist/assets'
im=Image.open(assets/'lake.webp').convert('RGB')
mask=Image.new('L',im.size)
d=ImageDraw.Draw(mask)
d.polygon([(1207,512),(1260,542),(1281,551),(1315,531),(1363,511),
           (1417,501),(1462,505),(1507,522),(1546,551),(1576,583),
           (1594,620),(1600,655),(1590,681),(1571,698),(1534,712),
           (1490,723),(1439,728),(1385,726),(1334,722),(1291,724),
           (1244,721),(1210,715),(1181,705),(1170,689),(1170,673),
           (1182,656),(1202,646),(1212,625),(1215,585)],fill=255)
# Fill only the background under the cutout. Animation exposes a narrow edge.
a=np.asarray(im).copy()
m=np.asarray(mask)>0
_,idx=distance_transform_edt(m,return_indices=True)
a[m]=a[idx[0][m],idx[1][m]]
Image.fromarray(a).save(assets/'lake-scene.webp',quality=94,method=6)
tail=Image.new('L',im.size)
ImageDraw.Draw(tail).polygon([(1362,688),(1411,684),(1460,678),(1512,662),
    (1551,639),(1589,617),(1603,654),(1591,682),(1570,701),(1532,715),
    (1485,728),(1435,732),(1380,728),(1355,710)],fill=255)
tail=ImageChops.multiply(mask,tail)
ear=Image.new('L',im.size)
ImageDraw.Draw(ear).polygon([(1204,508),(1264,538),(1280,582),(1240,583),(1213,567)],fill=255)
ear=ImageChops.multiply(mask,ear)
cut=ImageChops.lighter(tail,ear)
body=ImageChops.subtract(mask,cut)
# A small overlap prevents seams when the ear or tail moves.
body=ImageChops.lighter(body,ImageChops.multiply(mask,cut.filter(ImageFilter.MinFilter(9)).point(lambda v:255-v)))
for name,layer in [('body',body),('tail',tail),('ear',ear)]:
    sprite=im.convert('RGBA');sprite.putalpha(layer)
    sprite.crop((1160,495,1610,740)).save(assets/f'cat-{name}.webp',lossless=True,method=6)
