import { readdir, readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { dirname, resolve, relative, join, extname, basename, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import { load } from 'cheerio';
import GithubSlugger from 'github-slugger';
import { createHighlighter } from 'shiki';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = resolve(site, '..');
const generated = join(site, '.generated');
const pub = join(site, 'public');
const portal = 'docs/information/portal.md';
const md = new MarkdownIt({ html: true, linkify: true });
const highlighter = await createHighlighter({ themes: ['github-light', 'github-dark'], langs: ['lua','sql','javascript','typescript','json','bash','yaml','xml','html','css','ini','markdown','diff'] });
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(e => e.isDirectory() ? walk(join(dir,e.name)) : join(dir,e.name)))).flat();
}
const paths = (await Promise.all(['docs','resources'].map(d => walk(join(root,d))))).flat().map(p => relative(root,p).split('\\').join('/')).filter(p => p.endsWith('.md') && !p.startsWith('docs/navigation/') && !p.startsWith('resources/templates/')).sort();
const known = new Set(paths);
const route = p => p === portal ? '/' : '/' + p.replace(/\.md$/i,'') + '/';
const legacy = await readFile(join(root,'assets/js/plugins/platform-switcher.js'),'utf8');
const alias = Object.fromEntries([...legacy.matchAll(/['"](\/[^'"]+)['"]\s*:\s*['"](\/[^'"]+)['"]/g)].map(m=>[m[1],m[2]]));
const routes = Object.fromEntries(paths.flatMap(p=>[['/'+p,route(p)],['/'+p.replace(/\.md$/,''),route(p)]]));
for (const [old,target] of Object.entries(alias)) if (routes[target]) routes[old]=routes[target];
function link(value, source) {
  if (!value || /^(?:https?:|mailto:|tel:|\/\/)/i.test(value) && !/^https?:\/\/docs\.smdz-studios\.com\//i.test(value)) return value;
  let v=value.replace(/^https?:\/\/docs\.smdz-studios\.com/i,'');
  if (v.startsWith('/#/')) v=v.slice(2); else if(v.startsWith('#/')) v=v.slice(1);
  else if(v.startsWith('#')) return v;
  const [raw, query=''] = v.split('?');
  const [pathname, hash=''] = raw.split('#');
  let key=pathname.startsWith('/')?pathname:'/'+posix.normalize(posix.join(posix.dirname(source),pathname));
  if (!routes[key] && routes['/'+pathname]) key='/'+pathname;
  const anchor=new URLSearchParams(query).get('id') || hash;
  if(routes[key]) return routes[key]+(anchor?'#'+anchor:'');
  if (/^\/?assets\//.test(v)) return '/'+v.replace(/^\/+/,'');
  return value;
}
const names = {};
const navigation = {};
for (const platform of ['fivem','redm']) {
  const text = (await readFile(join(root,'docs/navigation/_sidebar.'+platform+'.md'),'utf8')).replace(/<!--[\s\S]*?-->/g,'');
  const groups=[];let group;
  for(const line of text.split(/\r?\n/)) {
    const title=line.match(/^\s*-\s+\*\*(.+?)\*\*\s*$/);
    if(title){ group={name:title[1],items:[]};groups.push(group);continue; }
    const item=line.match(/^\s*-\s+\[([^\]]+)\]\((\/[^ )]+)(?:\s+"[^"]*")?\)/);
    if(item && group && known.has(item[2].slice(1))) {
      const path=item[2].slice(1); names[path]=item[1];group.items.push({title:item[1],path,url:route(path)});
    }
  }
  navigation[platform]=groups.filter(g=>g.items.length);
}
const human = p=>basename(p,'.md').split('-').map(w=>w[0]?.toUpperCase()+w.slice(1)).join(' ');
const pages=[];
for(const path of paths) {
  const original=await readFile(join(root,path),'utf8');
  const $=load(md.render(original),null,false);
  $('script,object,embed,base').remove();
  $('*').each((_,el)=>{
    for(const attr of Object.keys(el.attribs||{})){
      const value=el.attribs[attr];
      if(/^on/i.test(attr)||attr==='srcdoc'||(/^(href|src|xlink:href)$/i.test(attr)&&/^\s*javascript:/i.test(value))) $(el).removeAttr(attr);
    }
  });
  $('a[href]').each((_,el)=>{const a=$(el);a.attr('href',link(a.attr('href'),path));if(a.attr('target')==='_blank')a.attr('rel','noopener noreferrer');});
  $('img[src],iframe[src],video[src],source[src]').each((_,el)=>{const a=$(el),src=a.attr('src');if(/^\/?assets\//.test(src))a.attr('src','/'+src.replace(/^\/+/,''));if(el.name==='img'||el.name==='iframe')a.attr('loading','lazy');});
  const slugger=new GithubSlugger();
  const toc=[],headings=[],contents=[];
  let section;
  $('h1,h2,h3,h4,h5,h6').each((_,el)=>{
    const a=$(el),label=a.text().trim(),id=a.attr('id')||slugger.slug(label);
    if(!label||!id)return;
    a.attr('id',id);
    const depth=Number(el.name[1]);
    if(depth<=4)toc.push({title:label,url:'#'+id,depth});
    headings.push({id,content:label});
    contents.push({heading:id,content:a.nextUntil('h1,h2,h3,h4,h5,h6').text().trim()});
  });
  for(const el of $('pre > code').toArray()){
    const code=$(el).text(),lang=($(el).attr('class')||'').match(/language-([\w+-]+)/)?.[1]||'text';
    const aliases={js:'javascript',ts:'typescript',sh:'bash',shell:'bash',cfg:'ini',yml:'yaml',plaintext:'text'};
    const language=aliases[lang]||lang;
    let html;
    try {html=highlighter.codeToHtml(code,{lang:language,themes:{light:'github-light',dark:'github-dark'},defaultColor:false});}
    catch {html=highlighter.codeToHtml(code,{lang:'text',themes:{light:'github-light',dark:'github-dark'},defaultColor:false});}
    const block=$('<div class="smdz-code"></div>');
    const bar=$('<div class="smdz-code-bar"></div>');
    bar.append($('<span></span>').text(lang));bar.append('<button type="button" data-copy-code>Copy</button>');
    block.append(bar).append(html);$(el).parent().replaceWith(block);
  }
  const title=path===portal?'Documentation':names[path]||human(path);
  const description=path===portal?'Official documentation for SMDZ Studios FiveM and RedM resources.':$('meta[name="description"]').attr('content')||'SMDZ Studios documentation — '+title;
  const plain=$.root().text().replace(/\s+/g,' ').trim();
  contents.unshift({content:plain.slice(0,12000)});
  pages.push({path,url:route(path),slugs:route(path).split('/').filter(Boolean),title,description,platform:path.startsWith('resources/redm/')?'redm':path.startsWith('resources/fivem/')?'fivem':'shared',html:$.html(),toc,structuredData:{headings,contents}});
}
await mkdir(generated,{recursive:true});
await mkdir(pub,{recursive:true});
await rm(join(pub,'assets'),{recursive:true,force:true});
await cp(join(root,'assets'),join(pub,'assets'),{recursive:true,filter:src=>!relative(join(root,'assets'),src).split(/[\\/]/).some(s=>s==='js'||s==='css')});
await writeFile(join(pub,'.nojekyll'),'');
const beta = process.env.DOCS_PRODUCTION !== 'true';
if (beta) {
  await rm(join(pub,'CNAME'),{force:true});
  await writeFile(join(pub,'_headers'),'/*\n  X-Robots-Tag: noindex, nofollow\n');
} else {
  await cp(join(root,'CNAME'),join(pub,'CNAME'));
  await rm(join(pub,'_headers'),{force:true});
}
await writeFile(join(pub,'robots.txt'),beta ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\nSitemap: https://docs.smdz-studios.com/sitemap.xml\n');
await writeFile(join(pub,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.filter(p=>!p.path.startsWith('docs/errors/')&&!p.path.includes('/archived/')).map(p=>'<url><loc>https://docs.smdz-studios.com'+p.url+'</loc></url>').join('')+'</urlset>');
await writeFile(join(generated,'pages.json'),JSON.stringify(pages));
await writeFile(join(generated,'navigation.json'),JSON.stringify(navigation));
await writeFile(join(generated,'routes.json'),JSON.stringify(routes));
console.log('Prepared '+pages.length+' documents; '+Object.keys(routes).length+' legacy routes.');
await highlighter.dispose();
