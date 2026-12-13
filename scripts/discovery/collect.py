"""Find discussion leads, sample independent replies and retain only mention candidates."""
import argparse, os
from urllib.parse import urlencode
from recheck import data, root, fetch, sample, json, re, time, Path
directory=Path(os.environ.get('DEVILION_DATA_DIR',root/'data'))/'discovery'
path=directory/'threads.json'
seeds={
 'retired':['hn:31522488','hn:30210861'],
 'first':['hn:15387911','hn:69204'],
 'films':['reddit:1vnmcmq','reddit:1mrfxbt','reddit:pa96io','reddit:1ncj762'],
 'adventure':['hn:41973744'],
 'web':['hn:16284918']}
def load(file,default):
    return json.loads(file.read_text()) if file.exists() else default

def save(file,rows):
    file.parent.mkdir(parents=True,exist_ok=True)
    tmp=file.with_suffix('.tmp')
    tmp.write_text(json.dumps(rows,ensure_ascii=False,indent=1))
    tmp.replace(file)

def metadata(key):
    site,i=key.split(':')
    if site=='hn' and i.isdigit():
        x=fetch('https://hn.algolia.com/api/v1/items/'+i)
        return dict(site='HN',url='https://news.ycombinator.com/item?id='+i,title=x['title'],date=x['created_at'][:10])
    if site=='reddit' and re.fullmatch('[a-z0-9]+',i):
        x=fetch('https://arctic-shift.photon-reddit.com/api/posts/ids?ids='+i)['data'][0]
        return dict(site='Reddit',url='https://www.reddit.com'+x['permalink'],title=x['title'],date=time.strftime('%Y-%m-%d',time.gmtime(x['created_utc'])))
    raise ValueError(key)

def search(query):
    params=dict(tags='ask_hn',query=query,numericFilters='num_comments>=70',hitsPerPage=40,restrictSearchableAttributes='title')
    x=fetch('https://hn.algolia.com/api/v1/search?'+urlencode(params))
    for p in x['hits']:
        if p['title'].lower().startswith(('ask hn','ask yc')) and not any(p['objectID'] in r['url'] for r in data):
            print('hn:'+p['objectID'],p['num_comments'],p['title'])

def collect(key,topic):
    row=metadata(key)
    row.update(topic=topic,key=key,items=[],retrieved=time.strftime('%Y-%m-%d',time.gmtime()))
    terms=load(Path(__file__).with_name('terms.json'),{}).get(topic,{})
    for b,c in sample(row):
        url=row['url']+c+'/' if row['site']=='Reddit' else 'https://news.ycombinator.com/item?id='+c
        label=extract(b,topic)
        row['items'].append(dict(url=url,label=label,known=label in terms,tokens=len(b.split())))
    if not row['items']:raise ValueError('no eligible replies')
    return row

def extract(b,topic):
    aliases=load(Path(__file__).with_name('terms.json'),{}).get(topic,{})
    matches=[]
    for label,variants in aliases.items():
        for term in [label]+variants:
            m=re.search(r'(?<!\w)'+re.escape(term)+r'(?!\w)',b,re.I)
            if m:matches.append((m.start(),-len(term),label))
    if matches:return min(matches)[2]
    # Keep only short, name-like candidates and leave everything else for review.
    s=re.split(r'https?://|[\n!?;,]|\.\s|\s[-–—(]|\s(?:is|was|for|on|and|with|because|has|by|from|in)\s',b.strip(),flags=re.I)[0].strip(' .-*"')
    s=re.sub(r"^(?:I (?:miss|loved|played|had)|Mine was|The|My first was) +",'',s,flags=re.I)
    if re.fullmatch(r"[A-Z0-9][a-zA-Z0-9 +#.'’:-]{1,44}",s) and len(s.split())<=5 and not re.search(r'\b(I|My|It|This|That|You|We|What|If|There|Yes|No|Not|When|They|Me|Just|But|So|One|Some|Really|A|Same|He|Here|Can|Does|Still|Probably|Maybe|Too|Any|Also|Which|Been|Never|Did|How|Had|Used|Why|Loved|All|As|Mine|Definitely|More|Oh|Wow|Of|Like|An|Back|Do|Is|And)\b',s,re.I):return s
    return ''

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--search')
    p.add_argument('--topic',choices=list(seeds)+['other'])
    p.add_argument('--refresh',action='store_true')
    p.add_argument('ids',nargs='*')
    args=p.parse_args()
    if args.search:search(args.search);quit()
    if args.ids and not args.topic:p.error('Specify --topic for new threads')
    batch={args.topic:args.ids} if args.ids else ({args.topic:seeds[args.topic]} if args.topic else seeds)
    rows=load(path,{})
    failed=[]
    for topic,keys in batch.items():
        for key in keys:
            if key in rows and not args.refresh:continue
            try:
                row=collect(key,topic)
                rows[key]=row
                save(path,rows)
                print(key,len(row['items']),row['title'],flush=True)
            except Exception as e:
                failed.append(key);print(key,e,flush=True)
            time.sleep(1)
    if failed:raise SystemExit('Retry unavailable sources: '+', '.join(failed))
