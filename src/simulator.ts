import {avg,clock,midnight,clinicStart,minute,serviceOrder,estimate,type State} from './queue'
import {playML,silence} from './audio'
const endpoint='https://carequeue-one-srp.grainycurl9.chatgpt.site/api/queue'
const $=(id:string)=>document.getElementById(id)!
const button=(id:string)=>$(id) as HTMLButtonElement
const code=$('code') as HTMLInputElement
const lang=$('language') as HTMLSelectElement
let key='',q:State,virtual=false,physical=false,connected=false,busy=false,counter=0,lastCall=-1,lastRound=-1
let sound=false,lastTicket=''
function notice(t:string){$('status').textContent=t}
function display(id:string,t:string){$(id).textContent=t}
async function send(op:string,value?:string,secret=key){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8500)
 try{
 const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal,
 body:JSON.stringify({op,value,key:secret,test:false,id:crypto.randomUUID(),round:q?.round??0,epoch:q?.epoch??0,changes:q?.lines[0]?.changes??0})})
 const data=await res.json()
 if(!res.ok)throw Error(data.error||'Request rejected.')
 return data
 }finally{clearTimeout(timer)}
}
function speak(token:string){
 if(!sound||!token)return
 if(lang.value==='ml'){void playML(['token',...token.split(''),'room4']);return}
 const u=new SpeechSynthesisUtterance('Token '+token.split('').join(' ')+', Room 04')
 u.lang=lang.value==='hi'?'hi-IN':'en-IN';window.speechSynthesis?.cancel();window.speechSynthesis?.speak(u)
}
function render(){
 $('login').hidden=!!key;$('workspace').hidden=!key
 if(!key||!q)return
 const l=q.lines[0],now=l.session?.now??Date.now(),before=now<midnight(now)+clinicStart*minute
 const active=l.list[0],next=serviceOrder(l)[1]||'—'
 display('clock',clock(now)+' IST')
 display('connection',physical?'Physical ESP32 has control':connected&&virtual?'Virtual boards connected':virtual?'Another simulator is connected':'Disconnected')
 display('current',l.halted?'HALT':active||'—');display('next',next)
 display('matrix',l.halted?'HALT':active||'----')
 display('phase',l.halted?'Emergency halt':l.delay?'On break':before?'Clinic opens at 9 AM':!l.session?.started?'First Next starts consultation':active?'Consultation in progress':'Ready to call next patient')
 display('elapsed',l.elapsed+' min elapsed · '+avg(l)+' min average')
 display('waiting',Math.max(0,l.list.length-1)+' waiting')
 display('missed',l.missed.length?l.missed.join(', '):'None')
 display('receipt',lastTicket||'———')
 display('ticketInfo',lastTicket?'Room 04 · '+(l.list.includes(lastTicket)?estimate(l,lastTicket).wait+' min estimated wait':'Check patient view'):'Awaiting walk-in')
 button('connect').disabled=busy||physical||q.mode!=='desk'||connected
 button('disconnect').disabled=busy||!connected
 const lock=busy||!connected||!virtual||physical||q.mode!=='desk'
 button('walk').disabled=lock||before&&now<midnight(now)+8*60*minute
 button('advance').disabled=lock||before||l.halted||!!l.delay
 button('repeat').disabled=lock||l.halted||!!l.delay||!active
 button('absent').disabled=lock||l.halted||!!l.delay||!active
 button('recall').disabled=lock||l.halted||!l.missed.length
 button('halt').disabled=lock;button('halt').textContent=l.halted?'Resume':'Emergency halt'
 button('print').disabled=!lastTicket
 button('voice').textContent=sound?'Sound on':'Enable sound'
}
function accept(data:any){
 const previous=q;q=data.queue;virtual=!!data.virtualBoard;physical=!!data.physicalBoard
 if(connected&&(!virtual||physical||q.mode!=='desk'||(previous&&previous.round!==q.round))){connected=false;notice(physical?'Physical ESP32 took control. Virtual inputs stopped.':'Virtual connection ended. Connect again when ready.')}
 const l=q.lines[0]
 if(lastRound===q.round&&lastCall!==l.call&&l.list[0]&&!l.halted&&!l.delay&&connected)speak(l.list[0])
 if(lastRound!==q.round)lastTicket=''
 lastCall=l.call;lastRound=q.round
 if(data.simulation&&/^A\d{3}$/.test(data.simulation)){lastTicket=data.simulation;notice('Walk-in confirmed · '+lastTicket)}
 render()
}
async function run(op:string,value?:string,secret=key){
 if(busy)return
 busy=true;render()
 const n=++counter
 try{
 const data=await send(op,value,secret)
 if(n!==counter)return
 if(op==='login'){key=secret;code.value='';notice('Signed in. Connect the virtual boards when ready.')}
 if(value==='connect'){connected=true;notice('Virtual ESP32 and ESP8266 connected. Live queue inputs enabled.')}
 if(value==='disconnect'){connected=false;notice('Disconnected. Staff controls continue normally.')}
 if(value&&['next','repeat','miss','recall','halt','unhalt'].includes(value))notice('Doctor input confirmed.')
 accept(data)
 }catch(e:any){notice(e.message||'Cloud unreachable.');if(value==='heartbeat'||value==='disconnect'){connected=false;virtual=false}if(op==='state'||op==='simulate'){try{accept(await send('state'))}catch{connected=false;virtual=false}}}
 finally{busy=false;render()}
}
$('login').addEventListener('submit',event=>{event.preventDefault();if(code.value.trim())void run('login',undefined,code.value.trim())})
for(const [id,value] of Object.entries({connect:'connect',disconnect:'disconnect',walk:'walk',advance:'next',repeat:'repeat',absent:'miss',recall:'recall'}))button(id).onclick=()=>void run('simulate',value)
button('halt').onclick=()=>void run('simulate',q.lines[0].halted?'unhalt':'halt')
button('voice').onclick=()=>{sound=!sound;if(sound&&q?.lines[0].list[0])speak(q.lines[0].list[0]);else if(!sound)silence();render()}
button('print').onclick=()=>window.print()
button('logout').onclick=async()=>{if(connected)await run('simulate','disconnect');key='';connected=false;silence();render();notice('Signed out.')}
setInterval(()=>{if(key&&!busy)void run(connected?'simulate':'state',connected?'heartbeat':undefined)},3000)
render()
