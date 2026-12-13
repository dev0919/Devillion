from pathlib import Path
import json,csv,statistics,collections,html
base=Path(__file__).resolve().parents[2]/'docs/discovery'
data=json.loads((base/'sample.json').read_text())
assert len(data)==len({r['url'] for r in data})==100
assert sum(len(r['links']) for r in data)==3982
assert sum(len(r['coded']) for r in data)==176
with (base/'threads.csv').open('w') as f:
 fields='site title url date group decision comments points available n short median brief distinct'.split()
 w=csv.DictWriter(f,fields,extrasaction='ignore');w.writeheader();w.writerows(data)
with (base/'mentions.csv').open('w') as f:
 w=csv.writer(f);w.writerow(['source','reply','normalized first mention','film matcher'])
 for r in data:
  for j,(a,c) in enumerate(r['coded']):w.writerow([r['url'],c,a,r['probe'][j] if 'probe'in r else ''])
table=''
for g in sorted(set(r['group']for r in data)):
 table+='<tr><td>'+g+'</td>'
 for site in ['HN','Reddit']:
  z=[r for r in data if r['group']==g and r['site']==site]
  a=sum(r['short']for r in z);n=sum(r['n']for r in z)
  table+='<td>'+ (f'{a/n:.0%} · {a}/{n} in {len(z)}' if n else '—')+'</td>'
 table+='</tr>'
doc=(Path(__file__).parent/'template.html').read_text().replace('TABLE_ROWS',table).replace('SAMPLE_JSON',json.dumps(data).replace('<','\\u003c'))
(base/'index.html').write_text(doc)
