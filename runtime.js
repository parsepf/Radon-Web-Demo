const backend="https://api.radon-l.org/apps/demo";

const status=document.getElementById('status');
try {
 const py=await loadPyodide();
 const app=document.getElementById('app');
 const callbacks=[]; let token=''; let generation=0;
 const request=(url,options)=>fetch(url,{...options,signal:AbortSignal.timeout(35000)});
 const watch=async(fn)=>{const cb=fn.copy(); callbacks.push(cb); let cursor=0, seenGeneration=-1, delay=500; while(true){if(!token){await new Promise(r=>setTimeout(r,500));continue} const g=generation; if(g!==seenGeneration){cursor=0;seenGeneration=g} try{const r=await request(backend+'/rpc',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({name:'watch',args:{after:cursor}})}); if(g!==generation)continue; if(r.status===401){token='';generation++;status.textContent='Session expired. Log in again.';continue} if(!r.ok)throw Error('Connection failed'); const data=await r.json(); if(delay>500)status.textContent='Reconnected'; delay=500; if(g!==generation)continue; for(const item of data.messages){await cb(JSON.stringify(item));cursor=item.id} }catch(e){status.textContent='Connection interrupted. Reconnecting…'; await new Promise(r=>setTimeout(r,delay)); delay=Math.min(delay*2,15000)}}};
 const ui={watch,text(value){const e=document.createElement('p');e.textContent=String(value);app.append(e);return e}, heading(value){const e=document.createElement('h1');e.textContent=String(value);app.append(e);return e}, input(placeholder='',secret=false){const e=document.createElement('input');e.placeholder=placeholder;e.type=secret?'password':'text';app.append(e);return e}, button(label,fn){const e=document.createElement('button');e.textContent=label;const cb=fn.copy();callbacks.push(cb);e.onclick=async()=>{try{await cb()}catch(err){status.textContent=String(err).split('JsException: Error: ').pop().trim()}};app.append(e);return e}, async call(name,args){const r=await request(backend+'/rpc',{method:'POST',headers:{'Content-Type':'application/json',...(token?{'Authorization':'Bearer '+token}:{})},body:JSON.stringify({name,args:JSON.parse(args)})});const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed');if(name==='login'){token=data.token;generation++}if(name==='logout'){token='';generation++}return JSON.stringify(data)}};
 py.globals.set('_ui',ui);
 await py.runPythonAsync(`import json
class Web:
    heading = staticmethod(_ui.heading)
    text = staticmethod(_ui.text)
    input = staticmethod(_ui.input)
    button = staticmethod(_ui.button)
    @staticmethod
    def watch(callback):
        def receive(raw):
            callback(json.loads(raw))
        _ui.watch(receive)
    @staticmethod
    async def call(name, **args):
        return json.loads(await _ui.call(name, json.dumps(args)))
`);
 await py.runPythonAsync(await (await fetch('client.py')).text());status.textContent='';
} catch(err){status.textContent=String(err)}
