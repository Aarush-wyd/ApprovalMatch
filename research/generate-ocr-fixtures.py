from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
import json
out=Path(__file__).parent/'ocr-fixtures';font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',29)
docs=[('approval','FICTIONAL DOCUMENT\nFinancial assistance approval\nYour request for assistance has been approved.\nAccount #: TEST-A719\nApproved discount: 80%\nDecision date: 2026-09-12\nCovered care from: 2026-08-01\nCovered care through: 2026-08-31\nKeep this letter for your records.'),('bill','FICTIONAL DOCUMENT\nPatient billing statement\nPlease pay the outstanding balance.\nAccount #: TEST-B482\nDate of Service: 08/17/2026\nStatement date: 10/02/2026\nAmount before assistance: $1,250.00\nCurrent balance: $250.00\nInsurance adjustments are listed separately.'),('payment','FICTIONAL DOCUMENT\nPayment receipt\nWe received your card payment for this account.\nAccount #: TEST-C356\nPayment amount: $375.00\nRefunds received: $25.00\nTransaction confirmation: TX-721\nRetain this receipt for your records.'),('eob','FICTIONAL DOCUMENT\nExplanation of benefits - not a bill\nYour health plan processed this claim.\nAccount #: TEST-D628\nAllowed amount: $920.00\nDeductible and coinsurance apply.\nThe provider will send a separate bill.\nThis statement explains insurance benefits.')]
expected={
'approval':{'account':'TEST-A719','percent':'80','determined':'2026-09-12','from':'2026-08-01','to':'2026-08-31'},
'bill':{'account':'TEST-B482','service':'2026-08-17','statement':'2026-10-02','original':'1250.00','balance':'250.00'},
'payment':{'account':'TEST-C356','paid':'375.00','refund':'25.00'},
'eob':{'account':'TEST-D628'}}
items=[]
for label,text in docs:
 im=Image.new('RGB',(1300,850),'white');draw=ImageDraw.Draw(im);draw.multiline_text((65,65),text,font=font,fill='#17222a',spacing=18)
 for variant in ['clean','rotated','low_contrast','small_blurred']:
  x=im.copy()
  if variant=='rotated':x=x.rotate(5,resample=Image.Resampling.BICUBIC,expand=False,fillcolor='white')
  if variant=='low_contrast':x=ImageEnhance.Contrast(x).enhance(.22)
  if variant=='small_blurred':x=x.resize((520,340),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(.8))
  name=label+'-'+variant+'.png';x.save(out/name);items.append({'file':name,'label':label,'variant':variant,'text':text,'expectedFields':expected[label]})
(out/'manifest.json').write_text(json.dumps(items,indent=2)+'\n')
