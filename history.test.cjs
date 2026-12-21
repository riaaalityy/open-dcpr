const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {setup,update,records}=require('./history.cjs');
const {execFileSync}=require('node:child_process');
const {fileURLToPath}=require('node:url');
test('install, save, reload, search, open JSONL and return to live mode',async t=>{
  const base=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'dcpr-'));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const home=path.join(base,'My # Library'), folder=path.join(home,'history');
  setup(home,base);
  assert.throws(()=>setup(home,base));
  assert.equal(fs.readdirSync(path.join(home,'library','pages')).length,406);
  const html=fs.readFileSync(path.join(base,'Open DCPR History.html'),'utf8');
  const record={conversation:'a',title:'Topic',question:'Question?',answer:'<b>fictional</b>',provider:'Codex',sources:['base.pdf']};
  function save(r){return execFileSync(process.execPath,['history.cjs','save'],{cwd:home,input:JSON.stringify(r)})}
  save(record);
  save({...record,conversation:'b',provider:'Gemini'});
  class Element {
    constructor(){this.value='';this.children=[];this.text=''}
    set textContent(t){this.text=t;this.children=[]}
    get textContent(){return this.text+this.children.map(c=>typeof c==='string'?c:c.textContent).join('')}
    append(c){this.children.push(c)}
    replaceChildren(){this.children=[]}
    setAttribute(){}
    remove(){}
    click(){this.onclick()}
  }
  const elements={}, get=id=>elements[id]??=new Element();
  let poll;
  const document={createElement:()=>new Element(),getElementById:get,addEventListener(){},head:{append(s){
    vm.runInContext(fs.readFileSync(fileURLToPath(s.src),'utf8'),ctx);
    s.onload();
  }}};
  const ctx=vm.createContext({document,setInterval:fn=>poll=fn});
  vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
  assert.equal(get('count').textContent,'2 conversations / 2 turns');
  assert.match(get('detail').textContent,/<b>fictional/);
  save({...record,provider:'Claude Code',answer:'Special [brackets]'});
  poll();
  assert.equal(get('count').textContent,'2 conversations / 3 turns');
  get('q').value='[BRACKETS]';get('q').oninput();
  assert.equal(get('count').textContent,'1 conversations / 1 turns');
  assert.match(get('detail').textContent,/Claude Code/);
  const file={name:'notes.jsonl',text:async()=>JSON.stringify({role:'user',content:'separate log'})+'\ninvalid'};
  await get('file').onchange({target:{files:[file]}});
  poll();
  assert.match(get('detail').textContent,/separate log/);
  assert.match(get('status').textContent,/1 lines skipped/);
  get('live').click();
  assert.equal(get('count').textContent,'2 conversations / 3 turns');
  assert.throws(()=>update(folder,{}));
  assert.equal(records(folder).length,3);
  assert.ok(execFileSync(process.execPath,['history.cjs','search','special'],{cwd:home,encoding:'utf8'}).includes('Claude Code'));
});
