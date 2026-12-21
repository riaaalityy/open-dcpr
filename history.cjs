'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const {pathToFileURL} = require('node:url');

function write(file, text) {
  const tmp=file+'.'+randomUUID()+'.tmp';
  fs.writeFileSync(tmp,text,{mode:0o600,flag:'wx'});
  fs.renameSync(tmp,file);
}
function setup(home, destination) {
  if(!home||!destination) throw Error('Supply a new workspace folder and a folder for the reader.');
  home=path.resolve(home);
  destination=path.resolve(destination);
  const viewer=path.join(destination,'Open DCPR History.html');
  if(fs.existsSync(home)||fs.existsSync(viewer)) throw Error('Workspace or reader already exists. Reuse the existing installation or choose new paths.');
  if([home,destination].some(p=>p===__dirname||p.startsWith(__dirname+path.sep))) throw Error('Keep private data outside the downloaded project.');
  fs.mkdirSync(home,{recursive:true,mode:0o700});
  fs.mkdirSync(destination,{recursive:true});
  fs.mkdirSync(path.join(home,'history'),{mode:0o700});
  fs.cpSync(path.join(__dirname,'library'),path.join(home,'library'),{recursive:true});
  for(const file of ['history.cjs','INDEX.md','AGENTS.md','CLAUDE.md','GEMINI.md','.gitignore']){
    fs.copyFileSync(path.join(__dirname,file),path.join(home,file));
  }
  write(path.join(home,'history','feed.js'),'receive([]);');
  const url=pathToFileURL(path.join(home,'history','feed.js')).href;
  const template=fs.readFileSync(path.join(__dirname,'reader.html'),'utf8');
  write(viewer,template.replace('"./history/feed.js"',()=>JSON.stringify(url).replaceAll('<','\\u003c')));
  console.log('Workspace',home,'\nReader',viewer);
}
function validate(row) {
  if(!row || !['conversation','title','question','answer','provider'].every(k=>typeof row[k]==='string'&&row[k].trim()) ||
    !Array.isArray(row.sources)||!row.sources.every(s=>typeof s==='string')) throw Error('Use the record format in INDEX.md.');
  return Object.fromEntries(['conversation','title','question','answer','provider','sources'].map(k=>[k,row[k]]));
}
function records(folder) {
  const file=path.join(folder,'conversations.jsonl');
  if(!fs.existsSync(file)) return [];
  return fs.readFileSync(file,'utf8').split(/\r?\n/).filter(line=>line.trim()).map(line=>{
    const row=JSON.parse(line);
    return {...validate(row),id:row.id,time:row.time};
  });
}
function update(folder,row) {
  if(!fs.existsSync(folder))throw Error('Run setup first. Save only from the installed workspace.');
  const lock=path.join(folder,'.writing');
  fs.mkdirSync(lock);
  try {
    const items=records(folder);
    if(row!==undefined){
      const record={...validate(row),id:randomUUID(),time:new Date().toISOString()};
      const file=path.join(folder,'conversations.jsonl');
      fs.appendFileSync(file,JSON.stringify(record)+'\n',{mode:0o600});
      items.push(record);
    }
    write(path.join(folder,'feed.js'),'receive('+JSON.stringify(items)+');');
    return items.length;
  } finally {fs.rmdirSync(lock)}
}
if(require.main===module){
  const [cmd,...args]=process.argv.slice(2);
  const folder=path.join(__dirname,'history');
  if(cmd==='setup')setup(...args);
  else if(cmd==='save'){
    const input=fs.readFileSync(args[0]||0,'utf8').replace(/^\uFEFF/,'');
    console.log('Saved. Total turns',update(folder,JSON.parse(input)));
  } else if(cmd==='refresh')console.log('Total turns',update(folder));
  else if(cmd==='search'){
    const query=args.join(' ').trim().toLowerCase();
    if(!query)throw Error('Provide search words.');
    for(const item of records(folder))if(JSON.stringify(item).toLowerCase().includes(query))console.log(JSON.stringify(item));
  } else throw Error('See INDEX.md for setup, save, refresh or search.');
}
module.exports={setup,update,records};
