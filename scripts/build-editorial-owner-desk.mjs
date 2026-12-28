/** Compile only the editorial desk against the preserved platform's existing module exports. */
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root='./index-BJJJAq_N.js';
const shims={
 'react':`import {r} from '${root}'; export const {useCallback,useEffect,useRef,useState}=r;`,
 'react/jsx-runtime':`import {j} from '${root}'; export const {jsx,jsxs,Fragment}=j;`,
 'react-router-dom':`export {L as Link} from '${root}';`,
 'react-helmet-async':`export {H as Helmet} from '${root}';`,
 '@/components/ui/button':`export {n as Button} from '${root}';`,
 '@/components/ui/input':`export {I as Input} from './input-y2iHzpDq.js';`,
 '@/integrations/supabase/client':`export {s as supabase} from '${root}';`,
 '@/hooks/useAdminRefresh':`export {u as useAdminRequestScope} from './useAdminRefresh-BMmfyv_0.js';`,
 '@/lib/adminRequestScope':`export {i as isAdminRequestCancelled} from './useAdminRefresh-BMmfyv_0.js';`,
};
const result=await build({entryPoints:['src/pages/AdminMarketExplained.tsx'],bundle:true,write:false,format:'esm',platform:'browser',minify:true,jsx:'automatic',plugins:[{name:'preserved-editorial-imports',setup(b){
 b.onResolve({filter:/.*/},args=>Object.hasOwn(shims,args.path)?{path:args.path,namespace:'preserved'}:undefined);
 b.onResolve({filter:/^\.\/(?:index-BJJJAq_N|input-y2iHzpDq|useAdminRefresh-BMmfyv_0)\.js$/},args=>({path:args.path,external:true}));
 b.onLoad({filter:/.*/,namespace:'preserved'},args=>({contents:shims[args.path],loader:'js'}));
}}]});
const source=result.outputFiles[0].text;
const sha=createHash('sha256').update(source).digest('hex');
const path='/assets/AdminMarketExplained-owner-'+sha.slice(0,16)+'.js';
mkdirSync('.build',{recursive:true});
writeFileSync('.build/editorial-owner-desk.js',source);
writeFileSync('.build/editorial-owner-desk-source.ts','export const deskSource='+JSON.stringify(source)+';\nexport const deskPath='+JSON.stringify(path)+';\n');
writeFileSync('.build/editorial-owner-desk-meta.json',JSON.stringify({path,bytes:Buffer.byteLength(source),sha}));
console.log(JSON.stringify({path,bytes:Buffer.byteLength(source),sha}));
