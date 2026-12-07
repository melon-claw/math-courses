import sys,glob,subprocess,tempfile
from PIL import Image
pdf=sys.argv[1]; d=tempfile.mkdtemp()
subprocess.run(['pdftoppm','-r','50','-png',pdf,d+'/p'],check=True)
ims=[Image.open(f) for f in sorted(glob.glob(d+'/*.png'))]
w,h=ims[0].size
for s in range(0,len(ims),8):
  sheet=Image.new('RGB',(w*4,h*2),'white')
  for i,im in enumerate(ims[s:s+8]): sheet.paste(im,((i%4)*w,(i//4)*h))
  sheet.save(f'/tmp/build-en/sheet{s//8}.png')
print(len(ims))
