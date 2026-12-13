"""Re-fetch the selected public discussions and check the sample. No raw text is saved."""
import json, random, re, html, subprocess, sys, time
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
root=Path(__file__).resolve().parents[2]
data=json.loads((root/'docs/discovery/sample.json').read_text())

def fetch(url):
    for attempt in range(3):
        try: raw=subprocess.check_output(['curl','-fsSL','--max-time','40',url])
        except subprocess.CalledProcessError:
            if attempt==2: raise
            time.sleep(3)
        else: return json.loads(raw)

def sample(r):
    u=urlsplit(r['url'])
    if r['site']=='HN':
        i=parse_qs(u.query)['id'][0]
        p=fetch('https://hn.algolia.com/api/v1/items/'+i)
        comments=[(c['author'],html.unescape(re.sub('<[^>]*>',' ',c['text'])).strip(),str(c['id'])) for c in p['children'] if c.get('text') and c.get('author')]
    else:
        i=u.path.split('/comments/')[1].split('/')[0]
        base='https://arctic-shift.photon-reddit.com/api/'
        p=fetch(base+'posts/ids?ids='+i)['data'][0]
        rows=fetch(base+'comments/search?link_id='+i+'&limit=100&sort=asc')['data']
        comments=[(c['author'],c['body'].strip(),c['id']) for c in rows if c.get('parent_id')=='t3_'+i]
    seen=set()
    out=[]
    for a,b,c in comments:
        if a in seen or a in [p['author'],'[deleted]','AutoModerator'] or b in ['','[deleted]','[removed]']:continue
        seen.add(a)
        out.append((b,c))
    random.Random(20261213).shuffle(out)
    return out[:40]

def check(r):
    sampled=sample(r)
    ids=[s.rstrip('/').split('/')[-1].split('=')[-1] for s in r['links']]
    if ids!=[c for b,c in sampled]:return 'sample changed'
    tokens=[(tuple(re.findall(r'[a-z0-9]+(?:[+#]+)?',b.lower())),b) for b,c in sampled]
    brief=[w for w,b in tokens if 1<=len(w)<=5 and 'http' not in b.lower()]
    metrics=[len(tokens),sum(len(w)<=12 for w,b in tokens),len(brief),len(set(brief))]
    return 'verified' if metrics==[r[k] for k in ['n','short','brief','distinct']] else 'metrics changed'

if __name__=='__main__':
    for r in data:
        if sys.argv[1:] and str(r['key']) not in sys.argv[1:]:continue
        try:print(r['key'],check(r),flush=True)
        except Exception as e:print(r['key'],'unavailable',type(e).__name__)
        time.sleep(1)
