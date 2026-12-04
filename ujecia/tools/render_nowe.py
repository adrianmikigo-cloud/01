#!/usr/bin/env python3
"""Render SHOT_31–50 from W01, the provided music and the selected narration.
Requires ffmpeg with libx264 and Pillow. Run from the repository root.
The narration files in ujecia/voice are the selected synthetic voice recordings.
"""
import json, os, subprocess, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
os.chdir(ROOT)
FF = os.environ.get('FFMPEG', 'ffmpeg')
OUT = ROOT / 'ujecia/nowe'
TEMP = ROOT / 'work/ujecia-render'
OUT.mkdir(parents=True, exist_ok=True); TEMP.mkdir(parents=True, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
MUSIC = 'w01/PRECIZION - W otchłani pustki.mp3'
sources = {
 'bar': 'w01/Man_and_woman_talking_bar_b18e2101.mp4',
 'field': 'w01/Man_celebrating_in_open_field_9b6cb013.mp4',
 'walk': 'w01/Man_walking_in_field_9e1395d1.mp4',
 'fight': 'w01/Men_arguing_in_rock_bar_1c9cef3b.mp4',
 'singer': 'w01/Man_singing_into_microphone_d8d25ce7.mp4',
 'window': 'w01/Man_sitting_near_window_e4066d97.mp4',
 'mountain': 'w01/Man_walking_on_mountain_road_6f57ec1f.mp4',
 'road': 'w01/Man_walking_on_road_45b8c64b.mp4',
}
voices = [
 'Niektóre historie zaczynają się w ciszy. Ta zaczyna się w otchłani pustki.',
 'Jedno spojrzenie. Jedna decyzja. A potem nie ma już odwrotu.',
 'Kiedy kończą się słowa, zaczyna się muzyka. W otchłani pustki.',
 'Każda droga prowadzi do prawdy. Ale nie każdy jest gotowy ją poznać.',
 'W świecie pełnym hałasu, najgłośniej brzmi cisza. Już wkrótce.',
 'To nie jest koniec. To dopiero początek opowieści. Coming soon.',
 'W jego głosie jest wszystko, czego nie powiedział. Posłuchaj uważnie.',
 'Dwie strony historii. Jeden moment, który zmieni wszystko. Już wkrótce.',
 'Zatrzymaj się. Weź oddech. I pozwól tej historii wybrzmieć.',
 'W otchłani pustki. Obraz, emocje, muzyka. Premiera wkrótce.',
]
# 20 different edits, two versions of each recorded narration.
# id, title, category, orientation, first and second source, voice number, end card
clips = [
 (31,'Zanim zapadnie cisza','teaser','landscape','bar','field',1,'JUŻ WKRÓTCE'),
 (32,'Jedna decyzja','teaser','landscape','fight','bar',2,'COMING SOON'),
 (33,'Gdy kończą się słowa','music','portrait','window','singer',3,'W OTCHŁANI PUSTKI'),
 (34,'Droga do prawdy','teaser','portrait','mountain','road',4,'JUŻ WKRÓTCE'),
 (35,'Najgłośniejsza cisza','intro','portrait','window','mountain',5,'JUŻ WKRÓTCE'),
 (36,'Początek opowieści','announcement','landscape','walk','field',6,'COMING SOON'),
 (37,'Głos emocji','music','portrait','singer','window',7,'POSŁUCHAJ'),
 (38,'Dwie strony historii','teaser','landscape','bar','fight',8,'JUŻ WKRÓTCE'),
 (39,'Oddech przed historią','intro','landscape','walk','field',9,'W OTCHŁANI PUSTKI'),
 (40,'Zapowiedź filmu','announcement','landscape','fight','field',10,'COMING SOON'),
 (41,'W ciszy — wersja pionowa','intro','portrait','window','road',1,'JUŻ WKRÓTCE'),
 (42,'Bez odwrotu','teaser','portrait','road','singer',2,'COMING SOON'),
 (43,'Muzyka zostaje','music','landscape','field','bar',3,'W OTCHŁANI PUSTKI'),
 (44,'Każda droga','intro','landscape','walk','field',4,'W OTCHŁANI PUSTKI'),
 (45,'Świat pełen hałasu','teaser','landscape','fight','bar',5,'JUŻ WKRÓTCE'),
 (46,'To dopiero początek','announcement','portrait','mountain','singer',6,'COMING SOON'),
 (47,'Wszystko w głosie','music','portrait','window','singer',7,'POSŁUCHAJ'),
 (48,'Moment, który zmienia wszystko','announcement','portrait','road','window',8,'JUŻ WKRÓTCE'),
 (49,'Pozwól wybrzmieć','music','landscape','bar','field',9,'W OTCHŁANI PUSTKI'),
 (50,'Obraz · emocje · muzyka','announcement','portrait','singer','mountain',10,'COMING SOON'),
]
labels = {'teaser':'Teasery', 'intro':'Filmowe wejścia', 'music':'Mini teledyski', 'announcement':'Zapowiedzi'}

def wrap_pixels(draw, text, font, max_width):
    lines=[]; line=''
    for word in text.split():
        candidate=(line+' '+word).strip()
        if draw.textbbox((0,0), candidate, font=font)[2] > max_width and line:
            lines.append(line); line=word
        else: line=candidate
    if line: lines.append(line)
    return lines

def layers(clip, w, h):
    number,title,cat,orientation,a,b,voice,end = clip
    small=ImageFont.truetype(BOLD, max(14,round(w*.020)))
    regular=ImageFont.truetype(FONT, max(18,round(w*.024)))
    cap=ImageFont.truetype(BOLD, max(18,round(w*.025)))
    big=ImageFont.truetype(BOLD, max(28,round(w*.052)))
    # translucent lower bar keeps the spoken copy legible on varied footage
    img=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(img)
    d.rounded_rectangle((round(w*.035),round(h*.035),round(w*.32),round(h*.085)),radius=8,fill=(8,8,10,165))
    d.text((round(w*.052),round(h*.045)),f'SHOT {number}  /  W01',font=small,fill=(242,218,177,255))
    lines=wrap_pixels(d,voices[voice-1],regular,w*.83)
    lineh=round(regular.size*1.4); top=int(h*.79)-lineh*(len(lines)-1)
    d.rounded_rectangle((round(w*.055), top-13, round(w*.945), int(h*.86)),radius=9,fill=(8,8,10,175))
    for line in lines:
        d.text((w/2,top),line,anchor='ma',font=regular,fill=(255,255,255,255));top+=lineh
    img.save(TEMP/f'{number}-speech.png')
    img=Image.new('RGBA',(w,h),(5,5,7,165));d=ImageDraw.Draw(img)
    d.line((w*.40,h*.37,w*.60,h*.37),fill=(232,184,109,255),width=max(2,int(w*.003)))
    d.text((w/2,h*.395),'W OTCHŁANI',anchor='ma',font=big,fill=(248,242,232,255))
    d.text((w/2,h*.49),'PUSTKI',anchor='ma',font=big,fill=(248,242,232,255))
    d.text((w/2,h*.605),end,anchor='ma',font=cap,fill=(232,184,109,255))
    d.text((w/2,h*.91),f'{labels[cat].upper()}  /  {number}',anchor='ma',font=small,fill=(220,216,208,255))
    img.save(TEMP/f'{number}-end.png')

for clip in clips:
    number,title,cat,orientation,a,b,voice,end=clip
    w,h = (960,540) if orientation=='landscape' else (540,960)
    layers(clip,w,h)
    output=OUT/f'SHOT_{number}.mp4'
    # Distinct source offsets, short hard cut, controlled film grade, plus title and dialogue cards.
    start1=(number%3)*.55; start2=((number+1)%3)*.55
    scale=f'scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},setsar=1,fps=24,eq=contrast=1.06:saturation=.86:brightness=-.025'
    graph=(f'[0:v]{scale},trim=duration=4,setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.35[v0];'
           f'[1:v]{scale},trim=duration=4,setpts=PTS-STARTPTS[v1];'
           f'[v0][v1]concat=n=2:v=1:a=0[base];'
           f'[base][4:v]overlay=0:0:enable=\'between(t,0.35,5.3)\'[sub];'
           f'[sub][5:v]overlay=0:0:enable=\'gte(t,5.3)\',fade=t=out:st=7.65:d=0.35[v];'
           f'[2:a]volume=1.0,adelay=450|450,apad,atrim=duration=8[voice];'
           f'[3:a]volume=.11,afade=t=in:st=0:d=0.5,afade=t=out:st=7:d=1,atrim=duration=8[music];'
           f'[voice][music]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=.95[a]')
    cmd=[FF,'-hide_banner','-loglevel','error','-y','-ss',str(start1),'-i',sources[a],'-ss',str(start2),'-i',sources[b],'-i',f'ujecia/voice/voice_{voice:02}.mp3','-ss',str((number-31)*3),'-i',MUSIC,'-loop','1','-i',str(TEMP/f'{number}-speech.png'),'-loop','1','-i',str(TEMP/f'{number}-end.png'),'-filter_complex',graph,'-map','[v]','-map','[a]','-t','8','-c:v','libx264','-preset','veryfast','-crf','25','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',str(output)]
    print('Rendering', number, title, flush=True)
    subprocess.run(cmd,check=True)
    subprocess.run([FF,'-hide_banner','-loglevel','error','-y','-ss','2','-i',str(output),'-frames:v','1','-q:v','3',f'ujecia/assets/thumbs/SHOT_{number}.jpg'],check=True)

# Update both data formats (the JS copy allows file:// access).
p=ROOT/'ujecia/assets/data.json'; data=json.loads(p.read_text())
data['shots']=[s for s in data['shots'] if s['id']<=30]
for number,title,cat,orientation,a,b,voice,end in clips:
    w,h=(960,540) if orientation=='landscape' else (540,960)
    file=f'SHOT_{number}.mp4'
    data['shots'].append({'id':number,'file':file,'title':title,'titleEn':end,'desc':f'Krótki montaż z materiałów W01. Lektor: „{voices[voice-1]}” Muzyka: PRECIZION — W otchłani pustki.', 'category':cat,'categoryName':labels[cat],'duration':8,'width':w,'height':h,'orientation':orientation,'audio':True,'source':f'{Path(sources[a]).stem} + {Path(sources[b]).stem}','size':(OUT/file).stat().st_size,'mediaDir':'nowe','narration':voices[voice-1]})
data['total']=len(data['shots']); data['totalDuration']=round(sum(x['duration'] for x in data['shots']),2)
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
(ROOT/'ujecia/assets/data.js').write_text('window.PORTFOLIO_DATA = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
print('Completed',len(clips),'clips')
