"""Extract only approved source artwork. Never writes into the Unity Assets tree."""
import sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'.qa-deps'))
from PIL import Image
loading=root.parents[1]/'Assets/StreamingAssets/MIL/Loading'
out=root/'assets/images'
# Rectangles are normalized against the 1280x720 website loading-art preview.
# Preserve the original pixels; no generative fill, invented scenery, or upscaling.
def extract(source,rect,name):
 im=Image.open(loading/(source+'_pt-BR.png')).convert('RGB')
 box=tuple(round(v*(im.width/1280 if i%2==0 else im.height/720)) for i,v in enumerate(rect))
 im.crop(box).save(out/name,'WEBP',quality=92,method=6)
extract('Perk_BR',(934,39,1235,99),'perk-horizon.webp')
extract('Perk_Night',(138,180,453,451),'night-operation.webp')
for source,name in [('Perk_BR','br-operation.webp'),('Skull_Island','resurgence-operation.webp')]:
 extract(source,(138,180,453,451),name)
originals=['01_Combate_Headquarters.png','02_GM6.png','03_FR_P06.png','04_Skull_Island_Visao_Aerea.png','05_Skull_Island_Interior.png','06_Queda_Livre_Skull_Island.png','07_Operacao_Skull_Island.png']
for i,name in enumerate(originals,1):
 source=(Path(sys.argv[1])/name) if len(sys.argv)>1 else root/'assets'/name
 if source.exists():
  im=Image.open(source).convert('RGB')
  if im.width>=1920:
   im.resize((1920,round(im.height*1920/im.width)),Image.Resampling.LANCZOS).save(out/f'{i}-1920.webp','WEBP',quality=88,method=6)
print('Approved artwork fragments prepared; source files unchanged.')
