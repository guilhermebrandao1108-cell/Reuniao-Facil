import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
const root='http://127.0.0.1:4317'
async function req(path,method='GET',user={},body){
 return fetch(root+'/api/'+path,{method,headers:{Origin:root,'Content-Type':'application/json',Cookie:user.cookie||'','X-Pauta-Session':user.guard||''},body:JSON.stringify(body)})
}
async function account(){
 const credentials={email:randomUUID()+'@example.org',password:randomUUID()}
 const created=await req('register','POST',{},credentials)
 assert.equal(created.status,200)
 const login=await req('login','POST',{},credentials)
 assert.equal(login.status,200)
 const u={cookie:login.headers.get('set-cookie').split(';')[0]}
 const data=await (await req('data','GET',u)).json()
 assert.deepEqual(data.meetings,[])
 assert.equal(data.version,0)
 u.guard=data.guard
 return u
}
test('isolamento e concorrência com duas contas fictícias',async()=>{
 assert.equal((await req('data')).status,401)
 const a=await account(),b=await account()
 assert.equal((await req('status','GET')).status,401)
 assert.equal((await req('status','GET',a)).status,200)
 const body={version:0,meetings:[{id:'a',title:'A',items:[],entries:[],changes:[]}]}
 const writes=await Promise.all([req('data','PUT',a,body),req('data','PUT',a,body)])
 assert.deepEqual(writes.map(r=>r.status).sort(),[200,409])
 assert.deepEqual((await (await req('data','GET',a)).json()).meetings,body.meetings)
 assert.deepEqual((await (await req('data','GET',b)).json()).meetings,[])
 assert.equal((await req('data','PUT',{...b,guard:a.guard},body)).status,409)
 const updated={...body.meetings[0],title:'Mudou'}
 const patch={version:1,changed:[updated],removed:[]}
 assert.equal((await req('data','PUT',a,patch)).status,200)
 assert.equal((await req('data','PUT',a,patch)).status,409)
 assert.deepEqual((await (await req('data','GET',a)).json()).meetings,[updated])
 assert.equal((await req('data','PUT',a,{version:2,changed:[],removed:['a']})).status,200)
 assert.deepEqual((await (await req('data','GET',a)).json()).meetings,[])
 assert.equal((await req('logout','POST',a,{})).status,200)
 assert.equal((await req('logout','POST',a,{})).status,200)
 assert.equal((await req('data','GET',a)).status,401)
 assert.equal((await req('logout','POST',b,{})).status,200)
})
test('troca de senha exige a atual e encerra sessões anteriores',async()=>{
 const email=randomUUID()+'@example.org', password=randomUUID(), replacement=randomUUID()
 const reg=await req('register','POST',{}, {email,password})
 assert.equal(reg.status,200)
 const first={cookie:reg.headers.get('set-cookie').split(';')[0]}
 first.guard=(await (await req('data','GET',first)).json()).guard
 const login=await req('login','POST',{}, {email,password})
 const second={cookie:login.headers.get('set-cookie').split(';')[0]}
 assert.equal((await req('data','GET',second)).status,200)
 assert.equal((await req('password','POST',first,{current:randomUUID(),password:replacement})).status,403)
 assert.equal((await req('password','POST',first,{current:password,password:replacement})).status,200)
 for(const s of [first,second])assert.equal((await req('data','GET',s)).status,401)
 assert.equal((await req('login','POST',{}, {email,password})).status,401)
 assert.equal((await req('login','POST',{}, {email,password:replacement})).status,200)
})

