import 'server-only';
import pages from '../.generated/pages.json';
import navigation from '../.generated/navigation.json';
export {pages};
export function getPage(slugs=[]){return pages.find(p=>p.slugs.join('/')===slugs.join('/'));}
export function getTree(platform){
 const groups=navigation[platform]||navigation.fivem;
 const used=new Set(groups.flatMap(g=>g.items.map(i=>i.path)));
 const children=groups.flatMap(g=>[{type:'separator',name:g.name},...g.items.map(i=>({type:'page',name:i.title,url:i.url}))]);
 const more=pages.filter(p=>p.platform===platform&&!used.has(p.path)&&!p.path.includes('/archived/'));
 if(more.length)children.push({type:'folder',name:'Additional documentation',children:more.map(p=>({type:'page',name:p.title,url:p.url}))});
 const archived=pages.filter(p=>p.platform===platform&&p.path.includes('/archived/'));
 if(archived.length)children.push({type:'folder',name:'Archived resources',children:archived.map(p=>({type:'page',name:p.title,url:p.url}))});
 return {name:'SMDZ Studios',children};
}
