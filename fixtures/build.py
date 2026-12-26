"""Rebuild the original synthetic benchmark fixtures, no external media or data."""
from pathlib import Path
import math, wave, struct
from PIL import Image, ImageDraw, ImageFont
root=Path(__file__).resolve().parent
im=Image.new("RGB",(650,860),"#f9f5e8")
d=ImageDraw.Draw(im)
font=ImageFont.truetype("DejaVuSansMono.ttf",28)
bold=ImageFont.truetype("DejaVuSansMono-Bold.ttf",34)
lines=[("COLMADO EL PATIO",bold),("Comprobante ficticio",font),("",font),("2 jugos x RD$45",font),("SUBTOTAL      RD$90",font),("",font),("EFECTIVO     RD$100",font),("CAMBIO        RD$10",font),("",font),("Registro: 4?2",font)]
y=65
for line,f in lines:
 d.text((54,y),line,font=f,fill="#1d2624");y+=65
d.rectangle((54+int(font.getlength('Registro: 4')),y-65+3,54+int(font.getlength('Registro: 4?')),y-65+32),fill="#1d2624")
im.save(root/"colmado-receipt.png",optimize=True)

# Original synthetic rehearsal timing exercise, not a recording of a song or genre sample.
sr=24000
duration=5
times=[.5,1.,1.5,3.,3.5]
samples=[]
for i in range(sr*duration):
 t=i/sr; v=0
 for onset in times:
  age=t-onset
  if 0<=age<.06:
   v+=.42*math.exp(-age*72)*math.sin(2*math.pi*1050*age)
 samples.append(int(max(-1,min(1,v))*32767))
with wave.open(str(root/"rehearsal-clicks.wav"),"wb") as f:
 f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr)
 f.writeframes(struct.pack("<"+"h"*len(samples),*samples))
