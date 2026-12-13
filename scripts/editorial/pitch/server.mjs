import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync,renameSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
const file=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const tech=process.argv.includes('--tech')
const size=tech?20:50, width=tech?5:7
const rows=file(tech?'tech.txt':'slate.txt').trim().split(/\n+/).map((line,i)=>{
 const [subject,style,text,rule,examples]=line.split('|')
 if(!rule)throw Error(line)
 const options=examples?.split(';')??[]
 if(tech && new Set(options.map(x=>x.trim().toLowerCase()).filter(Boolean)).size<8)throw Error('Needs eight examples: '+text)
 return {options,id:createHash('sha256').update(line).digest('hex').slice(0,16),n:i+1,subject,style,text,rule}
})
if(rows.length!==size||new Set(rows.map(r=>r.text)).size!==size)throw Error('Check count and uniqueness')
for(let i=0;i+width<=size;i+=width){
 const group=rows.slice(i,i+width)
 for(const key of ['subject','style'])if(new Set(group.map(r=>r[key])).size!==width)throw Error('Repeated '+key+' in set '+(i/width+1))
}
const dir=join(process.env.DEVILION_DATA_DIR||'data','editorial')
mkdirSync(dir,{recursive:true})
const path=join(dir,tech?'pitch-tech-v2.json':'pitch-v1.json')
const votes=existsSync(path)?JSON.parse(readFileSync(path,'utf8')):{}
const port=Number(process.env.PITCH_PORT||(tech?3395:3391)),host='127.0.0.1:'+port
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 try{
 if(req.headers.host!==host)throw Error()
 if(req.method==='GET'&&req.url==='/'){
 res.setHeader('Content-Type','text/html; charset=utf-8')
 return res.end(file('index.html'))
 }
 res.setHeader('Content-Type','application/json')
 if(req.method==='GET'&&req.url==='/slate')return res.end(JSON.stringify({rows,votes}))
 if(req.method!=='POST'||req.url!=='/vote'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')throw Error()
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>8192)throw Error()}
 const {id,choice,note}=JSON.parse(body)
 if(!rows.some(r=>r.id===id)||!['','Keep','Revise','Pass'].includes(choice)||typeof note!=='string'||note.length>800)throw Error()
 const vote={choice,note}
 writeFileSync(path+'.tmp',JSON.stringify({...votes,[id]:vote},null,2))
 renameSync(path+'.tmp',path)
 votes[id]=vote
 res.end('{}')
 }catch{res.writeHead(400);res.end('{}')}
}).listen(port,'127.0.0.1',()=>console.log(size+' drafts · http://'+host))
