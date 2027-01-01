// Test-only, in-memory transpilation. Never writes into the external core checkout.
import {readFile,stat} from 'node:fs/promises';
import ts from 'typescript';

export async function resolve(specifier,context,nextResolve) {
  if(specifier.startsWith('@/'))specifier=new URL('../src/'+specifier.slice(2),import.meta.url).href;
  try{return await nextResolve(specifier,context);}catch(error){
    if(specifier.startsWith('.')||specifier.startsWith('file:')) {
      const base=new URL(specifier,context.parentURL);
      for(const suffix of ['.ts','/index.ts']){
        const candidate=new URL(base.href+suffix);
        try{if((await stat(candidate)).isFile())return {url:candidate.href,shortCircuit:true};}catch{}
      }
    }
    throw error;
  }
}
export async function load(url,context,nextLoad) {
  if(url.endsWith('.ts'))return {format:'module',shortCircuit:true,source:ts.transpileModule(
    await readFile(new URL(url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022},fileName:url}
  ).outputText};
  return nextLoad(url,context);
}
