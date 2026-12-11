"""Synthetic challenge, authored separately from the original four layouts.
Not real patient data, physical phone photos, or an independent clinical benchmark.
Gold fields below are specified by hand. Do not derive them from the parser.
"""
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
from pathlib import Path
import json,random
out=Path(__file__).parent/'ocr-challenge';out.mkdir(exist_ok=True)
docs=[
('letter','serif','FINANCIAL ASSISTANCE APPROVED', ['Your approved care discount is recorded below.','Account #: NEW-L801','Approved discount: 75%','Decision date: 09/18/2026','Coverage start: 08/01/2026','Coverage end: 08/31/2026'],{'account':'NEW-L801','percent':'75','determined':'2026-09-18','from':'2026-08-01','to':'2026-08-31'}),
('statement','sans','PATIENT ACCOUNT SUMMARY',['Account #: NEW-S902','Service date: 08/12/2026','Statement date: 10/03/2026','Amount before assistance: $2,480.00','Insurance payment: $6,300.00','Current balance: $620.00'],{'account':'NEW-S902','service':'2026-08-12','statement':'2026-10-03','original':'2480.00','balance':'620.00'}),
('receipt','mono','PAYMENT CONFIRMATION',['Account #: NEW-R703','Transaction reference: P-4492','Total patient payments: $500.00','Refunds received: $125.00','Keep this receipt with your account records.'],{'account':'NEW-R703','paid':'500.00','refund':'125.00'}),
('denied','serif','ASSISTANCE DECISION: DENIED',['Account #: NEW-D604','Your request was not approved.','Previously requested discount: 80%','Decision date: 09/18/2026','This letter does not grant a discount.'],{'account':'NEW-D604'}),
('pending','sans','APPLICATION UNDER REVIEW',['Account #: NEW-P505','Financial assistance is pending.','If approved, discount: 100%','Please send the requested documents.'],{'account':'NEW-P505'}),
('insurance','serif','EXPLANATION OF BENEFITS',['This is not a bill.','Account #: NEW-E406','Patient responsibility: $750.00','Amount due: $750.00','Service date: 08/12/2026','Your provider will send a separate statement.'],{'account':'NEW-E406'}),
('failed','mono','PAYMENT FAILED',['Account #: NEW-F307','Payment amount: $350.00','No funds were received.','Please contact the billing office.'],{'account':'NEW-F307'}),
('conflict','sans','TWO ACCOUNTS - MERGED DOCUMENT',['Account #: NEW-A208','Amount due: $100.00','Account #: NEW-B109','Amount due: $200.00','Use a separate statement for each account.'],{})]
fonts={'serif':'DejaVuSerif.ttf','sans':'DejaVuSans.ttf','mono':'DejaVuSansMono.ttf'};manifest=[]
for idx,(name,face,title,lines,expected) in enumerate(docs):
 font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/'+fonts[face],27)
 im=Image.new('RGB',(1250,900),'#fdfcf7');d=ImageDraw.Draw(im)
 d.rectangle((0,0,1250,105),fill='#193e35');d.text((55,33),'FICTIONAL TEST DOCUMENT',font=font,fill='white');d.text((55,145),title,font=font,fill='#17282a')
 y=215
 for k,line in enumerate(lines):
  if name=='statement' and k>0:d.rectangle((45,y-5,1200,y+42),fill='#ecf0ee' if k%2 else '#f8f8f8')
  d.text((55+(idx%3)*8,y),line,font=font,fill='#17282a');y+=65 if name=='receipt' else 57
 d.line((55,800,1195,800),fill='#76847e',width=2)
 for variant in ['clean','tilted','shadow_blur']:
  x=im.copy()
  if variant=='tilted':x=x.rotate(-3.5,resample=Image.Resampling.BICUBIC,expand=False,fillcolor='#eeeeea')
  if variant=='shadow_blur':
   x=x.resize((875,630),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(.55));x=ImageEnhance.Contrast(x).enhance(.55)
   shade=Image.new('RGB',x.size);px=shade.load()
   for xx in range(x.width):
    for yy in range(x.height):px[xx,yy]=(int(100+140*xx/x.width),)*3
   x=Image.blend(x,shade,.15)
  file=name+'-'+variant+'.png';x.save(out/file);manifest.append({'file':file,'document':name,'variant':variant,'expected':expected})
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
