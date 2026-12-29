#!/usr/bin/env node
// IA DEV Shield 1.1.1 | Free to run locally and in CI. See README.md.
import { realpathSync, closeSync, constants, fstatSync, openSync, readSync, readdirSync, lstatSync, mkdtempSync, writeFileSync, rmSync, appendFileSync } from 'node:fs';
import { join, resolve, parse, sep } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const version = '1.1.1';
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
 ['runtime','Node.js version','Versión de Node.js','Declare engines.node or volta.node.','Declara engines.node o volta.node.'],
 ['dependencySources','Direct dependency sources','Origen de dependencias directas','Avoid HTTP and git://. Review external, local and floating references and pin reproducible versions.','Evita HTTP y git://. Revisa las referencias externas, locales o abiertas y fija versiones reproducibles.'],
 ['registryCredentials','Credentials in configuration and URLs','Credenciales en configuración y URL','Check .npmrc, publishConfig and dependency URLs. Use environment variables and rotate exposed credentials.','Revisa .npmrc, publishConfig y las URL de dependencias. Usa variables de entorno y rota las credenciales expuestas.'],
 ['secretHygiene','Environment exclusions and possible keys','Exclusiones de entorno y posibles claves','Review possible key files, .env and .env.* rules in .gitignore and files already tracked.','Revisa posibles claves, reglas .env y .env.* en .gitignore y archivos ya versionados.']
];
function config(root, name, limit = 65536) {
  const path = join(root, name);
  let file;
  try { file = lstatSync(path); }
  catch (e) { return e.code === 'ENOENT' ? '' : null; }
  if (!file.isFile() || file.size > limit) return null;
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || stat.dev !== file.dev || stat.ino !== file.ino || stat.size > limit) return null;
    const buf = Buffer.alloc(stat.size);
    if (readSync(fd, buf, 0, buf.length, 0) !== buf.length) return null;
    const text = buf.toString('utf8');
    return /[\0\uFFFD]/.test(text) ? null : text;
  } finally { closeSync(fd); }
}

function lines(dir, name) {
  try {
    const text = config(dir,name);
    return text === null ? null : text.split(/\r?\n/).map(s=>s.trim());
  } catch { return null; }
}
function reviewDefense(dir,pkg,names) {
  const npm = lines(dir,'.npmrc'), ignore = lines(dir,'.gitignore');
  let dep = 0, auth = npm === null ? 1 : 0;
  function checkUrl(value) {
    if (!/^(?:[a-z][\w+.-]*:)?\/\//i.test(value)) return;
    const host = value.slice(value.indexOf('//') + 2).split(/[/?#]/, 1)[0];
    const user = host.slice(0, host.lastIndexOf('@') + 1);
    if (user && !(/^git@$/i.test(user) && /^(?:git\+)?ssh:/i.test(value))) auth = 2;
  }
  for (const key of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    const group = pkg?.[key];
    if (group === undefined) continue;
    if (!group || typeof group !== 'object' || Array.isArray(group)) { dep = Math.max(dep, 1); continue; }
    for (const spec of Object.values(group)) {
      const value = typeof spec === 'string' ? spec.trim() : '';
      checkUrl(value);
      if (/^(?:git\+)?(?:http|git):\/\//i.test(value)) dep = 2;
      else if (!value || /^(?:\*|latest|x|(?:file|link|git\+\w+|https?|github|gitlab|bitbucket|ssh):.*|[^/\s]+\/[^/\s]+)$/i.test(value)) dep = Math.max(dep, 1);
    }
  }
  function setting(key, raw) {
    const value = raw.trim().replace(/^['"]|['"]$/g, '');
    checkUrl(value);
    if (/(?:^|:)(?:_?auth(?:token)?|_?password|token)$/i.test(key) && value && !/^\$\{[a-z_][a-z_0-9]*\}$/i.test(value)) auth = 2;
  }
  for (const line of npm || []) {
    const eq = line.indexOf('=');
    if (eq > 0 && !/^[#;]/.test(line)) setting(line.slice(0, eq).trim(), line.slice(eq + 1));
  }
  for (const [k,v] of Object.entries(pkg?.publishConfig || {})) if (typeof v === 'string') setting(k,v);
  const rules = new Set(ignore || []);
  const covered = (rules.has('.env') || rules.has('/.env')) && (rules.has('.env.*') || rules.has('/.env.*'));
  const uncertain = [...rules].some(x => x.startsWith('!') && /env|[*?]/i.test(x) && !/^!\/?\.env\.(example|sample|template)$/.test(x));
  const keys = names?.some(x => /^(?:id_rsa|id_ed25519|id_ecdsa)$|\.(?:p12|pfx|key|pem)$/i.test(x));
  const hygiene = !names || keys || !covered || uncertain ? 1 : 0;
  return [dep, auth, hygiene];
}
function inspect(dir, es) {
 let at = parse(dir).root;
 for (const part of dir.slice(at.length).split(sep).filter(Boolean)) {
   at = join(at, part);
   if (!lstatSync(at).isDirectory()) throw Error();
 }
 const pkg = JSON.parse(config(dir,'package.json',1048576).replace(/^\uFEFF/,''));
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
  manager?0:1,!manager||!locks.length?1:!locks.includes(manager)?2:locks.length===1?0:1,runtime?0:1,
  ...reviewDefense(dir,pkg,names)
 ];
 const results=checks.map((c,i)=>({id:c[0],name:c[es?2:1],state:states[outcomes[i]],next:outcomes[i]?c[es?4:3]:null}));
 return {version,scope:'root-manifest-filenames-npmrc-gitignore',counts:Object.fromEntries(states.map((key,i)=>[key,outcomes.filter(v=>v===i).length])),results};
}
function selfTest(){
 const d=mkdtempSync(join(realpathSync(tmpdir()),'shield-'));
 try{
  const put=(f,v='')=>writeFileSync(join(d,f),v);
  assert.throws(()=>inspect(d,false));
  put('package.json','{');assert.throws(()=>inspect(d,true));
  put('package.json','{}');assert.equal(inspect(d,true).counts.review,8);
  put('.env.example');assert.equal(inspect(d,false).counts.fail,0);
  put('.env.local','EXAMPLE=never-include-this');put('yarn.lock');
  put('package.json',JSON.stringify({packageManager:'npm@10.2.0',scripts:{test:'exit 99'},engines:{node:'>=22'}}));
  const result=inspect(d,false);
  assert.equal(result.counts.fail,2);assert.equal(result.results.length,12);
  assert(!JSON.stringify(result).includes('never-include-this'));
  put('.gitignore','.env\n.env.*\n!.env.example\n');
  put('.npmrc','//example.invalid/:_authToken=${NPM_TOKEN}\n');
  assert.deepEqual(inspect(d,true).results.slice(-3).map(r=>r.state),['pass','pass','pass']);
  put('package.json',JSON.stringify({dependencies:{app:'http://example.invalid/demo.tgz'}}));
  put('.npmrc','//example.invalid/:_authToken=never-include-this\n');
  put('demo.key');
  const risk=inspect(d,true);
  assert.deepEqual(risk.results.slice(-3).map(r=>r.state),['fail','fail','review']);
  assert(!JSON.stringify(risk).includes('never-include-this'));
  put('package.json',JSON.stringify({devDependencies:{demo:'latest'},publishConfig:{registry:'https://user:never-include-this@example.invalid'}}));
  put('.npmrc','');
  assert.deepEqual(inspect(d,false).results.slice(-3).map(r=>r.state),['review','fail','review']);
  console.log('IA DEV Shield '+version+' | OK');
 } finally {rmSync(d,{recursive:true,force:true})}
}
function main(args){
 if(args.includes('--help')||args.includes('-h')){
  const es=args.includes('--es');
  console.log([
   'IA DEV Shield '+version,
   es?'Indica la carpeta de tu app Node.js con package.json.':'Choose your Node.js project folder containing package.json.',
   'node shield.mjs "../my-app"'+(es?' --es':''),
   'node shield.mjs [folder] [--es] [--json] [--strict | --report-only]',
   'node shield.mjs --self-test',
   es?'Demo gratuita en el navegador':'Free browser demo',
   'https://shield.iadevinvestiments.com/#results',
   'GitHub Action · https://github.com/marketplace/actions/ia-dev-shield'
  ].join('\n'));return;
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
 const note=es?'Revisión local de nombres, package.json, .npmrc y .gitignore en la raíz. No certifica la seguridad.':'Local review of root filenames, package.json, .npmrc and .gitignore. Not a security certification.';
 const report=[title,'',...lines,'',note,'https://shield.iadevinvestiments.com/'].join('\n');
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
