import ts from 'typescript';
import {resolve,join} from 'node:path';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const project=fileURLToPath(new URL('..',import.meta.url));
const core=process.env.QUIETSKY_CORE_DIR;
if(!core)throw new Error('Set QUIETSKY_CORE_DIR to Truc\'s sangtaodongnai directory (read-only).');
const corePath=resolve(core);
const entry=join(corePath,'src/lib/quietsky/index.ts');
if(!existsSync(entry))throw new Error('Missing core source: '+entry);
const virtual=join(project,'integration-contract-check.ts');
const source=`import * as core from ${JSON.stringify(entry.replaceAll('\\','/').replace(/\.ts$/,''))};
import {createQuietSkyEngine} from './src/lib/quietsky-adapter';
createQuietSkyEngine(core);`;
const options={noEmit:true,strict:true,allowJs:true,skipLibCheck:true,
  target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler};
const host=ts.createCompilerHost(options);
const original=host.getSourceFile.bind(host);
host.getSourceFile=(name,version,...rest)=>resolve(name)===virtual?ts.createSourceFile(name,source,version,true):original(name,version,...rest);
const diagnostics=ts.getPreEmitDiagnostics(ts.createProgram([virtual],options,host));
if(diagnostics.length){console.error(ts.formatDiagnosticsWithColorAndContext(diagnostics,{
  getCanonicalFileName:p=>p,getCurrentDirectory:()=>project,getNewLine:()=> '\n'
}));process.exit(1);}
console.log('Actual core exports satisfy Hoang adapter types.');
const result=spawnSync(process.execPath,['--import','./scripts/register-typescript.mjs','--test','tests/adapter.test.ts'],{
  cwd:project,stdio:'inherit',env:{...process.env,QUIETSKY_CORE_DIR:corePath}
});
if(result.error)throw result.error;
process.exit(result.status??1);
