"""Refresh *candidate* evidence only. Publishing is a separate, versioned action."""
import argparse, datetime, hashlib, html, json, re, subprocess
from pathlib import Path

sources = {
    'in': 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1635206',
    'iana': 'https://www.iana.org/domains/root/db',
    'ms.json': 'https://killedbymicrosoft.info/graveyard.json',
    'yc': 'https://yc-oss.github.io/api/companies/all.json',
    'oll': 'https://ollama.com/library',
}
parser = argparse.ArgumentParser()
parser.add_argument('--cache', type=Path)
parser.add_argument('--as-of', default=datetime.date.today().isoformat())
args = parser.parse_args()
datetime.date.fromisoformat(args.as_of)
data = {}
manifest = {}
facts = []
for name, url in sources.items():
    raw = ((args.cache / name).read_bytes() if args.cache else
           subprocess.check_output(['curl', '-fsSL', '--retry', '2', '--max-time', '60', url]))
    data[name] = raw.decode()
    manifest[name] = dict(url=url, sha256=hashlib.sha256(raw).hexdigest())

def fact(source, relation, value, aliases=(), link=None):
    if link and not link.startswith('https://'):
        link = None
    facts.append([source, relation, value, list(aliases), link])

items = [html.unescape(re.sub('<[^>]+>', '', x)).strip()
         for x in re.findall('<li[^>]*>(.*?)</li>', data['in'], re.S)]
start = items.index('TikTok')
apps = items[start:items.index('DU Privacy', start)+1]
if len(apps) != 59:
    raise ValueError('Unexpected PIB list')
fix = {'CM Browers':'CM Browser', 'Beutry Plus':'BeautyPlus', 'Baidu map':'Baidu Maps',
       'Hago Play With New Friends':'Hago', 'Cam Scanner':'CamScanner', 'Shareit':'SHAREit',
       'Vault- Hide':'Vault Hide', 'Cache Cleaner DU App studio':'Cache Cleaner'}
for label in apps:
    value = fix.get(label, label.split(' – ')[0])
    aliases = [label] if value != label else []
    if value == 'Mobile Legends':
        aliases.extend(['Mobile Legends Bang Bang', 'MLBB'])
    fact('in', 'blocked-in-june', value, aliases)

for code in re.findall(r'href="/domains/root/db/([a-z]{2})">\s*\.[a-z]+\s*<span[^>]+>\s*<img[^>]+domain-country-code', data['iana']):
    fact('iana', 'country-domain', '.'+code, link=sources['iana']+'/'+code)

for row in json.loads(data['ms.json']):
    if row['dateClose'] and row['dateClose'] <= args.as_of:
        value = row['name'].strip()
        fact('ms.json', 'retired-by-microsoft', value,
             [value[10:]] if value.startswith('Microsoft ') else [], row.get('link'))

for slug, body in re.findall(r'href="/library/([a-z0-9._-]+)"(.*?)</a>', data['oll'], re.S):
    if '>vision<' in body:
        fact('oll', 'accepts-images', slug, link=sources['oll']+'/'+slug)

def key(s):
    return re.sub('[^a-z0-9]', '', s.lower())

for row in json.loads(data['yc']):
    if not (row['top_company'] or 'India' in row['regions']):
        continue
    name = row['name'].strip()
    old = [v.strip() for v in row['former_names'] if len(key(v)) >= 3 and
           key(v) not in (key(name), 'inc', 'ltd', 'none', 'na', 'private', 'llc') and
           not re.search(r'\b(was|formerly|fka)\b', v, re.I)]
    if old:
        fact('yc','previous-name',name,old,row['url'])
        for flag, rel in [(row['top_company'],'yc-top'), ('India' in row['regions'],'yc-india')]:
            if flag:
                fact('yc',rel,name,link=row['url'])

for src in sources:
    if sum(row[0] == src for row in facts) < 30:
        raise ValueError('Missing evidence for '+src)
print(json.dumps(dict(asOf=args.as_of, sources=manifest, facts=facts), ensure_ascii=False, indent=None))
