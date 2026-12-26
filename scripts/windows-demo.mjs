// Local demo only. Never use an existing DATABASE_URL or expose a database to the network.
import { spawnSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('Windows x64 only. For other systems use the README.');
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const npm = process.env.npm_execpath;
if (!npm) throw Error('Use npm run demo:windows.');
const local = resolve('.local');
mkdirSync(local,{recursive:true});
function run(bin,args,opts={}) {
  const result=spawnSync(bin,args,{stdio:'inherit',windowsHide:true,...opts});
  if(result.error || result.status!==0) throw result.error ?? Error('Command failed: '+args[0]);
}
const install = (...args)=>run(process.execPath,[npm,...args]);
if (Number(process.versions.node.split('.')[0])<24) {
  const binary=join(local,'node_modules/node-win-x64/bin/node.exe');
  if(!existsSync(binary)) install('install','--prefix',local,'--ignore-scripts','--no-audit','--no-fund','node-win-x64@24.24.0');
  run(binary,[fileURLToPath(import.meta.url),...process.argv.slice(2)]);
  process.exit(0);
}
process.env.PATH=dirname(process.execPath)+';'+process.env.PATH;
const native=join(local,'node_modules/@embedded-postgres/windows-x64/native/bin');
const ctl=join(native,'pg_ctl.exe');
if (!existsSync(ctl)) install('install','--prefix',local,'--ignore-scripts','--no-audit','--no-fund','@embedded-postgres/windows-x64@19.0.0-beta.20');
const dbPath=join(local,'demo-db');
const pass=join(local,'demo-password');
const dbPort = Number(process.env.GENIE_DEMO_DB_PORT ?? 58479);
if (!Number.isInteger(dbPort) || dbPort < 1024 || dbPort > 65535 || dbPort === 5432)
  throw Error('GENIE_DEMO_DB_PORT must be an integer from 1024 to 65535 excluding 5432.');
const url='http://127.0.0.1:3197';
if (!existsSync(pass) && !existsSync(dbPath)) writeFileSync(pass,randomBytes(32).toString('hex'),{flag:'wx'});
const db='postgresql://genie:'+readFileSync(pass,'utf8').trim()+'@127.0.0.1:'+dbPort+'/';
Object.assign(process.env,{DATABASE_URL:db+'genie',DATABASE_URL_UNPOOLED:db+'genie',TEST_DATABASE_URL:db+'genie_test',
  APP_ORIGIN:url, PORT:'3197', HOST:'127.0.0.1', NODE_ENV:'development'});
for (const file of ['restaurants','dishes','intents']) if(!existsSync('data/twiggy_genie_v1/'+file+'.json')) throw Error('Missing competition data. See README.');
if(!existsSync('node_modules/prisma/build/index.js')) install('ci','--ignore-scripts','--no-audit','--no-fund');
if(!existsSync('web/node_modules/vite/bin/vite.js')) install('--prefix','web','ci','--ignore-scripts','--no-audit','--no-fund');
if(!existsSync(join(dbPath,'PG_VERSION'))) run(join(native,'initdb.exe'),['-D',dbPath,'-U','genie','--pwfile='+pass,'-A','scram-sha-256','-E','UTF8','--locale=C']);
const status=()=>spawnSync(ctl,['status','-D',dbPath],{stdio:'ignore',windowsHide:true}).status;
const owned=status()!==0;
if (!owned && Number(readFileSync(join(dbPath,'postmaster.pid'),'utf8').split('\n')[3]) !== dbPort)
  throw Error('The running demo database uses a different port. Check GENIE_DEMO_DB_PORT.');
if (owned) run(ctl,['start','-D',dbPath,'-l',join(local,'demo-db.log'),'-o','-p '+dbPort+' -h 127.0.0.1']);
let child;
try {
  const {Client}=createRequire(import.meta.url)('pg');
  const admin=new Client({connectionString:db+'postgres'});
  await admin.connect();
  try {
    const names = process.argv.includes('--review') ? ['genie_test'] : ['genie','genie_test'];
    for (const name of names) if(!(await admin.query('SELECT 1 FROM pg_database WHERE datname=$1',[name])).rowCount)
      await admin.query('CREATE DATABASE '+name);
  } finally { await admin.end(); }
  const js=(file,...args)=>run(process.execPath,[file,...args]);
  js('node_modules/prisma/build/index.js','generate');
  if (!process.argv.includes('--review')) {
    js('node_modules/prisma/build/index.js','migrate','deploy');
    js('scripts/seed.ts');
    js('node_modules/typescript/bin/tsc','-p','tsconfig.build.json');
    run(process.execPath,['node_modules/typescript/bin/tsc','--noEmit'],{cwd:'web'});
    run(process.execPath,['node_modules/vite/bin/vite.js','build','--mode','production'],{cwd:'web',env:{...process.env,NODE_ENV:'production'}});
  }
  if (process.argv.includes('--review')) {
    js('evals/reviewer.ts');
  } else if (process.argv.includes('--verify')) {
    install('test');
    install('run','verify:db');
    js('evals/local.ts');
  } else {
    console.log('Open '+url+' after the listening message. Press Ctrl+C to stop.');
    child=spawn(process.execPath,['--env-file-if-exists=.env.local','dist/server/index.js','--serve-ui'],{stdio:'inherit',windowsHide:true});
    process.once('SIGINT',()=>child.kill());
    const code=await new Promise((ok,fail)=>{child.once('exit',ok);child.once('error',fail)});
    if (code) process.exitCode=code;
  }
} finally {
  if(owned && status()===0) run(ctl,['stop','-D',dbPath,'-m','fast']);
}
