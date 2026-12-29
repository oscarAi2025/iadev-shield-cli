#!/usr/bin/env node
// IA DEV Shield 1.0.1 | Free to run locally and in CI. See README.md.
import { readFileSync, readdirSync, lstatSync, mkdtempSync, writeFileSync, rmSync, appendFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const version = '1.0.1';
const states = ['pass','review','fail'];
const checks = [
 ['environment','Local environment files','Archivos de entorno','Exclude local .env files from the release.','Excluye los archivos .env locales de la entrega.'],
 ['dependencies','Bundled node_modules','Dependencias empaquetadas','Install from a lockfile instead of copying node_modules.','Instala desde el bloqueo y evita copiar node_modules.'],
 ['lockfile','Lockfile','Archivo de bloqueo','Keep one lockfile for the selected package manager.','Conserva un archivo de bloqueo para el gestor elegido.'],
 ['test','Test command','Comando de pruebas','Declare a working test script and verify it separately.','Declara un script de pruebas y compruébalo por separado.'],
 ['ci','Workflow files','Integración continua','Review your GitHub workflow or document your CI provider.','Comprueba el flujo de GitHub o documenta tu sistema de integración.'],
 ['docs','README','Documentación','Document installation, tests and supported versions.','Documenta instalación, pruebas y versiones compatibles.'],
 ['manager','Package manager version','Versión del gestor','Pin packageManager in package.json.','Fija la versión de packageManager en package.json.'],
 ['alignment','Manager and lockfile','Coherencia del bloqueo','Check the lockfile against the declared manager.','Comprueba el bloqueo frente al gestor declarado.'],
 ['runtime','Node.js version','Versión de Node.js','Declare engines.node or volta.node.','Declara engines.node o volta.node.']
];
function inspect(dir, es) {
 const file = join(dir,'package.json');
 const meta = lstatSync(file);
 if (!meta.isFile() || meta.size > 1048576) throw Error();
 const pkg = JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
 if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) throw Error();
 const entries = readdirSync(dir,{withFileTypes:true});
 const names = entries.map(e=>e.name);
 const files = entries.filter(e=>e.isFile()).map(e=>e.name);
 const hasEnv = names.some(n=>/^\.env(?:\.|$)/i.test(n) && !/^\.env\.(example|sample|template)$/i.test(n));
 const locks = Object.entries({'package-lock.json':'npm','npm-shrinkwrap.json':'npm','pnpm-lock.yaml':'pnpm','yarn.lock':'yarn','bun.lock':'bun','bun.lockb':'bun'}).filter(([f])=>files.includes(f)).map(([,m])=>m);
 const manager = typeof pkg.packageManager==='string' && /^(npm|pnpm|yarn|bun)@\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.exec(pkg.packageManager)?.[1];
 // Recognize common Node ranges. Leave unfamiliar syntax for human review.
 const runtime = [pkg.engines?.node,pkg.volta?.node].some(v=>{
  if(typeof v!=='string'||v.length>256||!/[0-9]/.test(v))return false;
  const version=/^v?\d+(?:\.(?:\d+|[xX*])){0,2}$/;
  return v.split('||').every(range=>{
   const halves=range.trim().split(/\s+-\s+/);
   if(halves.length>1)return halves.length===2&&halves.every(h=>version.test(h));
   return range.trim().replace(/(>=?|<=?|=|~|\^)\s+(?=v?\d)/g,'$1').split(/\s+/).every(t=>version.test(t.replace(/^(?:>=?|<=?|=|~|\^)/,'')));
  });
 });
 const test = pkg.scripts?.test;
 let ci=false;
 if(entries.some(e=>e.name==='.github' && e.isDirectory())){
  const gd=join(dir,'.github');
  if(readdirSync(gd,{withFileTypes:true}).some(e=>e.name==='workflows'&&e.isDirectory()))
   ci=readdirSync(join(gd,'workflows'),{withFileTypes:true}).some(e=>e.isFile()&&/\.ya?ml$/i.test(e.name));
 }
 const outcomes=[
  hasEnv?2:0,names.includes('node_modules')?2:0,locks.length===1?0:1,
  typeof test==='string' && test.trim() && !/no test specified/i.test(test)?0:1,
  ci?0:1,files.some(f=>/^readme(?:\.(md|txt|rst))?$/i.test(f))?0:1,
  manager?0:1,!manager||!locks.length?1:!locks.includes(manager)?2:locks.length===1?0:1,runtime?0:1
 ];
 const results=checks.map((c,i)=>({id:c[0],name:c[es?2:1],state:states[outcomes[i]],next:outcomes[i]?c[es?4:3]:null}));
 return {version,scope:'root-manifest-and-filenames',counts:Object.fromEntries(states.map((key,i)=>[key,outcomes.filter(v=>v===i).length])),results};
}
function selfTest(){
 const d=mkdtempSync(join(tmpdir(),'shield-'));
 try{
  const put=(f,v='')=>writeFileSync(join(d,f),v);
  assert.throws(()=>inspect(d,false));
  put('package.json','{');assert.throws(()=>inspect(d,true));
  put('package.json','{}');assert.equal(inspect(d,true).counts.review,7);
  put('.env.example');assert.equal(inspect(d,false).counts.fail,0);
  put('.env.local','EXAMPLE=never-include-this');put('yarn.lock');
  put('package.json',JSON.stringify({packageManager:'npm@10.2.0',scripts:{test:'exit 99'},engines:{node:'>=22'}}));
  const result=inspect(d,false);
  assert.equal(result.counts.fail,2);assert.equal(result.results.length,9);
  assert(!JSON.stringify(result).includes('never-include-this'));
  console.log('IA DEV Shield '+version+' | OK');
 } finally {rmSync(d,{recursive:true,force:true})}
}
function main(args){
 if(args.includes('--help')||args.includes('-h')){
  console.log('node shield.mjs [folder] [--es] [--json] [--strict | --report-only]\nnode shield.mjs --self-test\nhttps://iadev-shield.netlify.app/');return;
 }
 if(args.includes('--version'))return console.log(version);
 if(args.includes('--self-test'))return selfTest();
 const es=args.includes('--es'),dirs=args.filter(x=>!x.startsWith('-'));
 if(args.includes('--strict')&&args.includes('--report-only')){
  console.error(es?'Elige solo una opción, --strict o --report-only.':'Choose either --strict or --report-only.');
  process.exitCode=2;return;
 }
 if(dirs.length>1||args.some(a=>a.startsWith('-')&&!['--es','--json','--strict','--report-only','--ci'].includes(a)))throw Error();
 const r=inspect(resolve(dirs[0]||'.'),es),{pass,review,fail}=r.counts;
 const title='IA DEV Shield '+version+' | '+pass+' PASS · '+review+' REVIEW · '+fail+' FAIL';
 const lines=r.results.map(c=>'- '+c.state.toUpperCase()+' | '+c.name+(c.next?' — '+c.next:''));
 const note=es?'Solo nombres y manifiesto raíz. No certifica la seguridad.':'Root filenames and manifest only. Not a security certification.';
 const report=[title,'',...lines,'',note,'https://iadev-shield.netlify.app/'].join('\n');
 console.log(args.includes('--json')?JSON.stringify(r,null,2):report);
 if(args.includes('--ci') && process.env.GITHUB_ACTIONS==='true'){
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## '+report+'\n');
  if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'passed='+pass+'\nreview='+review+'\nfailed='+fail+'\n');
 }
 if(!args.includes('--report-only')&&(fail||args.includes('--strict')&&review))process.exitCode=1;
}
try{main(process.argv.slice(2))}catch{
 console.error('Shield: check arguments, folder and package.json (valid JSON, max 1 MiB). / Revisa argumentos, carpeta y package.json. Usa --help.');
 process.exitCode=2;
}
