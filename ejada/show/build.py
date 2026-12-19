import base64, json, sys, os
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,'..','..')
def uri(p,mime): return f'data:{mime};base64,'+base64.b64encode(open(p,'rb').read()).decode()
s=open(os.path.join(H,'src.html'),encoding='utf-8').read()
ev=json.load(open(os.path.join(H,'evidence.json'),encoding='utf-8')) if os.path.exists(os.path.join(H,'evidence.json')) else {}
# الصور داخل الشواهد تُضمَّن
for k,v in ev.items():
    v['imgs']=[uri(os.path.join(H,p),'image/jpeg') for p in v.get('imgs',[])]
s=s.replace('/*EVIDENCE*/{}/*END*/',json.dumps(ev,ensure_ascii=False))
rep={'%%FR%%':uri(f'{R}/mizan/fonts/thmanyah-regular.otf','font/otf'),'%%FB%%':uri(f'{R}/mizan/fonts/thmanyah-bold.otf','font/otf'),'%%FK%%':uri(f'{R}/mizan/fonts/thmanyah-black.otf','font/otf'),
 '%%ME%%':uri(f'{H}/me.png','image/png'),'%%EJ%%':uri(f'{H}/ejada-w.png','image/png'),'%%SC%%':uri(f'{H}/school-w.png','image/png'),
 '%%DATA%%':open(f'{R}/ejada/content.js',encoding='utf-8').read()}
for k,v in rep.items(): s=s.replace(k,v)
s=s.replace('<script>/*THREE*/</script>','<script>'+open(f'{R}/mizan/three.min.js',encoding='utf-8').read().replace('</script','<\\/script')+'</script>')
open(os.path.join(H,'index.html'),'w',encoding='utf-8').write(s); print(len(s)//1024,'KB')
