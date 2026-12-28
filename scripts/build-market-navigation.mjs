/** Build the actual shared site navigation without the trading application shell. */
import {build} from 'esbuild';
import postcss from 'postcss';
import tailwind from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const router=resolve('src/entries/marketNavigationRouter.tsx');
const publicEnv={VITE_SUPABASE_URL:process.env.VITE_SUPABASE_URL??'',VITE_SUPABASE_PUBLISHABLE_KEY:process.env.VITE_SUPABASE_PUBLISHABLE_KEY??''};
const out=await build({entryPoints:['src/entries/marketNavigation.tsx'],bundle:true,write:false,format:'esm',platform:'browser',minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"','import.meta.env':JSON.stringify(publicEnv)},metafile:true,plugins:[{name:'reader-only-navigation',setup(b){
 b.onResolve({filter:/^@\/hooks\/useAuth$/},()=>({path:resolve('src/entries/marketNavigationAuth.tsx')}));
 b.onResolve({filter:/^react-router-dom$/},a=>a.importer===router?undefined:{path:router});
}}]});
const source=out.outputFiles[0].text;
const styled=await postcss([tailwind('./tailwind.config.ts'),autoprefixer]).process(readFileSync('src/index.css','utf8'),{from:'src/index.css'});
// Minification is confined to generated CSS; authored app styles remain unchanged.
const minified=await build({stdin:{contents:styled.css,loader:'css'},minify:true,write:false});
const css=minified.outputFiles[0].text;
mkdirSync('.build',{recursive:true});
writeFileSync('.build/market-navigation.js',source);writeFileSync('.build/market-navigation.css',css);
writeFileSync('.build/market-navigation-source.ts','export const navigationSource='+JSON.stringify(source)+';\nexport const navigationCss='+JSON.stringify(css)+';\n');
writeFileSync('.build/market-navigation-meta.json',JSON.stringify(out.metafile));
if(process.argv.includes('--copy-to-dist')){mkdirSync('dist/market-explained',{recursive:true});writeFileSync('dist/market-explained/navigation.js',source);writeFileSync('dist/market-explained/navigation.css',css);}
console.log(JSON.stringify({jsBytes:Buffer.byteLength(source),cssBytes:Buffer.byteLength(css),jsSha:createHash('sha256').update(source).digest('hex'),cssSha:createHash('sha256').update(css).digest('hex')}));
