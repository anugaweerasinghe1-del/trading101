import {build} from 'esbuild';
import postcss from 'postcss';
import tailwind from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
// Cloudflare flattens the route to /education/company-in-context; assets stay in the directory.
const lessonMarkup=readFileSync('public/education/company-in-context/index.html','utf8');
for(const [attribute,file] of [['href','navigation.css'],['src','navigation.js']]){
 const pattern=new RegExp(attribute+'=["\']([^"\']*'+file.replace('.', '\\.')+')["\']','g');
 const matches=[...lessonMarkup.matchAll(pattern)];
 if(matches.length!==1)throw Error('Classroom navigation asset missing or ambiguous: '+file);
 for(const route of ['/education/company-in-context','/education/company-in-context/']){
  if(new URL(matches[0][1],'https://www.thetradehq.com'+route).pathname!=='/education/company-in-context/'+file)
    throw Error('Incorrect classroom navigation asset URL for '+route+': '+file);
 }
}
const router=resolve('src/entries/marketNavigationRouter.tsx');
const out=await build({entryPoints:['src/entries/classroomNavigation.tsx'],bundle:true,write:false,format:'esm',platform:'browser',minify:true,jsx:'automatic',alias:{'@':resolve('src')},define:{'process.env.NODE_ENV':'"production"'},metafile:true,plugins:[{name:'classroom-only',setup(b){
 b.onResolve({filter:/^@\/hooks\/useAuth$/},()=>({path:'auth',namespace:'classroom-stub'}));
 b.onResolve({filter:/^@\/components\/badges\/StreakBadge$/},()=>({path:'streak',namespace:'classroom-stub'}));
 b.onResolve({filter:/^@\/lib\/pendingRedirect$/},()=>({path:'redirect',namespace:'classroom-stub'}));
 b.onLoad({filter:/.*/,namespace:'classroom-stub'},a=>({contents:({auth:'export function useAuth(){return {user:null, signOut:async()=>{}}}',streak:'export function StreakBadge(){return null}',redirect:'export function setPendingPath(){}'})[a.path],loader:'js'}));
 b.onResolve({filter:/^react-router-dom$/},a=>a.importer===router?undefined:{path:router});
}}]});
if(Object.keys(out.metafile.inputs).some(p=>/supabase|StreakBadge|pendingRedirect|\/hooks\/useAuth/.test(p)))throw Error('Unexpected application dependency');
const styled=await postcss([tailwind('./tailwind.config.ts'),autoprefixer]).process(readFileSync('src/index.css','utf8'),{from:'src/index.css'});
const css=(await build({stdin:{contents:styled.css,loader:'css'},minify:true,write:false})).outputFiles[0].text;
const dir=process.argv.includes('--copy-to-dist')?'dist/education/company-in-context':'public/education/company-in-context';
mkdirSync(dir,{recursive:true});writeFileSync(dir+'/navigation.js',out.outputFiles[0].text);writeFileSync(dir+'/navigation.css',css);
