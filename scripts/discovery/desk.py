"""Local research queue. No access to the game's scored release path."""
from collect import directory, path, load, save, Path, json, os, data
from collections import Counter, defaultdict
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlsplit
import hashlib

rules={
 'films':('Which video game put you inside a specific movie?', 'A released game adapting a named film or a scene. Sharing a franchise is insufficient.'),
 'retired':('Which online service did its maker pull the plug on?', 'A public online service whose operator ended standalone access. Exclude old versions and rebrands.'),
 'first':('What computer could you have unboxed before 1990?', 'A personal computer model commercially released before 1990. Identify the model, not just its maker.'),
 'adventure':('Which game let you type commands to explore a story?', 'A released text adventure with a typed command parser. Exclude chat and command consoles.'),
 'web':('Which websites could you visit before Google launched?', 'A public website with dated evidence before 4 September 1998.'),
 'other':('Unassigned research','Define a factual boundary before testing.')}
sources={
 'films':{
 'GoldenEye 007':['https://www.007.com/goldeneye-007-coming-to-nintendo-switch-online-xbox-gamepass/','Bond franchise confirms adaptation of the 1995 film.'],
 'Star Wars Episode I Racer':['https://store.steampowered.com/app/808910','Store description names the podracing sequence from The Phantom Menace.']},
 'retired':{
 'Google Reader':['https://blog.google/company-news/inside-google/company-announcements/a-second-spring-of-cleaning/','Google announced retirement for July 2013.'],
 'Firefox Send':['https://support.mozilla.org/en-US/kb/what-happened-firefox-send','Mozilla confirms closure in September 2020.'],
 'Google Inbox':['https://blog.google/products-and-platforms/products/gmail/inbox-signing-find-your-favorite-features-new-gmail/','Google announced the end of Inbox by Gmail in 2019.']},
 'first':{'Sinclair ZX81':['https://www.computinghistory.org.uk/det/5447/Sinclair-ZX81-Lanuched','Centre for Computing History dates launch to March 1981.'],'Commodore 64':['https://www.computerhistory.org/timeline/computers/','Computer History Museum timeline places the C64 in 1982.']}}
review=directory/'review.json'
def fingerprint(value):
    return hashlib.sha256(json.dumps(value,sort_keys=True).encode()).hexdigest()
def assemble(rows,edits):
    topics=defaultdict(list)
    for row in rows.values():topics[row['topic']].append(row)
    results=[]
    for topic,threads in topics.items():
        rule=rules[topic]
        code=fingerprint([topic,rule])
        state=edits.get(code,{})
        counts=Counter()
        seen=defaultdict(set)
        total=0
        for r in threads:
            for i in r['items']:
                total+=1
                i['assigned']=state.get('labels',{}).get(i['url'])
                label=i['assigned'] if i['assigned'] is not None else i['label'] if i.get('known') else ''
                if label:
                    counts[label]+=1
                    seen[label].add(r['key'])
        answers=[]
        for a,n in counts.most_common():
            default=sources.get(topic,{}).get(a)
            verdict=state.get('proof',{}).get(a) or (['Supported',*default] if default else ['Pending','',''])
            answers.append(dict(name=a,n=n,threads=len(seen[a]),verdict=verdict))
        supported=[a for a in answers if a['verdict'][0]=='Supported']
        matched=sum(counts.values())
        repeat=sum(a['threads']>=2 for a in answers)
        blockers=[]
        if topic=='other':blockers.append('Define a rule')
        if repeat<2: blockers.append('Need two recurring names across independent threads')
        if len(supported)<2: blockers.append('Check at least two distinct examples against sources')
        version=fingerprint([rule,threads,answers])
        approved=state.get('approved')==version and not blockers
        results.append(dict(topic=topic,code=code,version=version,approved=approved,rule=rule,threads=threads,answers=answers,total=total,matched=matched,repeat=repeat,supported=len(supported),blockers=blockers,share=round(100*max(counts.values(),default=0)/matched,1) if matched else None))
    return sorted(results,key=lambda x:(not x['approved'],len(x['blockers']),-x['repeat']))
def get():
    return assemble(load(path,{}),load(review,{}))
def change(body):
    t=next(x for x in get() if x['topic']==body['topic'])
    if t['version']!=body['version']:raise ValueError('Data changed. Reload before editing.')
    edits=load(review,{})
    state=edits.setdefault(t['code'],{})
    action=body['action']
    if action=='label':
        if not any(body['url']==i['url'] for r in t['threads'] for i in r['items']):raise ValueError()
        label=body['label'].strip()
        if len(label)>100:raise ValueError()
        state.setdefault('labels',{})[body['url']]=label
    elif action=='proof':
        if not any(body['name']==a['name'] for a in t['answers']):raise ValueError()
        v,url,note=body['verdict']
        u=urlsplit(url)
        if v not in ['Supported','Exclude','Pending']:raise ValueError()
        if v=='Supported' and (u.scheme!='https' or not u.hostname or not note.strip() or any(u.hostname.endswith(d) for d in ('reddit.com','ycombinator.com'))):raise ValueError('Provide an independent HTTPS source and evidence note.')
        if v=='Exclude' and not note.strip():raise ValueError('Record why this falls outside the rule.')
        state.setdefault('proof',{})[body['name']]=[v,url if u.scheme=='https' else '',note]
    elif action=='approve' and not t['blockers']:
        state['approved']=t['version']
    elif action!='withdraw':raise ValueError('Research gate is closed.')
    if action!='approve':state.pop('approved',None)
    save(review,edits)

class Handler(BaseHTTPRequestHandler):
    def reply(self,body,status=200,kind='application/json'):
        payload=(body if isinstance(body,str) else json.dumps(body)).encode()
        self.send_response(status)
        for k,v in {'Content-Type':kind+'; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','Content-Length':str(len(payload))}.items():self.send_header(k,v)
        self.end_headers()
        self.wfile.write(payload)
    def do_GET(self):
        if self.headers.get('Host')!=host:return self.reply({},403)
        if self.path in ('/','/test'):return self.reply(Path(__file__).with_name('desk.html').read_text(),kind='text/html')
        if self.path=='/topics':return self.reply(get())
        if self.path=='/pilot.json':return self.reply([dict(question=t['rule'][0],boundary=t['rule'][1],revision=t['version'],mode='unscored')for t in get() if t['approved']])
        if self.path=='/study':return self.reply((Path(__file__).resolve().parents[2]/'docs/discovery/index.html').read_text(),kind='text/html')
        if self.path in ['/mentions.csv','/threads.csv']:return self.reply((Path(__file__).resolve().parents[2]/'docs/discovery'/self.path[1:]).read_text(),kind='text/csv')
        return self.reply({},404)
    def do_POST(self):
        if self.path!='/edit' or self.headers.get('Host')!=host or self.headers.get('Origin')!='http://'+host or self.headers.get('Content-Type')!='application/json':return self.reply({},403)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=16000:raise ValueError()
            change(json.loads(self.rfile.read(n)))
            self.reply(get())
        except (ValueError,TypeError,KeyError,AttributeError,StopIteration) as e:self.reply({'error':str(e) or 'Invalid edit'},400)
if __name__=='__main__':
    port=int(os.environ.get('DISCOVERY_PORT','3394'))
    host='127.0.0.1:'+str(port)
    HTTPServer(('127.0.0.1',port),Handler).serve_forever()
