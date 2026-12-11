"""Original Milo speech-bubble mark, separate from the family mascot."""
from PIL import Image, ImageDraw
from pathlib import Path
base=Path(__file__).resolve().parent.parent
scale=4
art=Image.new('RGBA',(512*scale,512*scale))
d=ImageDraw.Draw(art)
def box(coords):return tuple(round(v*scale) for v in coords)
def points(coords):return [box(p) for p in coords]
d.rounded_rectangle(box((88,106,420,366)),radius=65*scale,fill='#2848e9')
d.polygon(points([(146,344),(131,420),(228,350)]),fill='#2848e9')
d.line(points([(160,295),(160,184),(252,259),(344,184),(344,295)]),fill='#ffffff',width=31*scale,joint='curve')
for x,y in [(160,295),(160,184),(252,259),(344,184),(344,295)]:d.ellipse(box((x-15.5,y-15.5,x+15.5,y+15.5)),fill='#ffffff')
d.ellipse(box((326,315,432,421)),fill='#ff8467')
d.rounded_rectangle(box((369,337,389,375)),radius=10*scale,fill='#ffffff')
d.arc(box((359,348,399,387)),0,180,fill='#ffffff',width=6*scale)
d.line(points([(379,386),(379,399)]),fill='#ffffff',width=6*scale)
d.line(points([(366,399),(392,399)]),fill='#ffffff',width=6*scale)
background=Image.new('RGBA',art.size,'#f5ef6f')
im=Image.alpha_composite(background,art).convert('RGB')
for size in [192,512]:im.resize((size,size),Image.Resampling.LANCZOS).save(base/'public'/f'icon-{size}.png')
im.resize((512,512),Image.Resampling.LANCZOS).save(base/'docs'/'milo-icon.png')
# Keep adaptive foreground within Android's safe circular mask.
foreground=Image.new('RGBA',art.size)
safe=art.resize((round(art.width*.77),round(art.height*.77)),Image.Resampling.LANCZOS)
foreground.alpha_composite(safe,((art.width-safe.width)//2,(art.height-safe.height)//2))
densities={'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192}
for density,size in densities.items():
    dest=base/'android/app/src/main/res'/f'mipmap-{density}';dest.mkdir(parents=True,exist_ok=True)
    for name in ['ic_launcher.png','ic_launcher_round.png']:
        im.resize((size,size),Image.Resampling.LANCZOS).save(dest/name)
    adaptive_size=round(size*108/48)
    foreground.resize((adaptive_size,adaptive_size),Image.Resampling.LANCZOS).save(dest/'ic_launcher_foreground.png')

for path in (base/'android/app/src/main/res').glob('drawable*/splash.png'):
    with Image.open(path) as previous:size=previous.size
    splash=Image.new('RGB',size,'#f7f5ee')
    mark_size=max(48,round(min(size)*.27))
    mark=im.resize((mark_size,mark_size),Image.Resampling.LANCZOS)
    splash.paste(mark,((size[0]-mark_size)//2,(size[1]-mark_size)//2))
    splash.save(path)
