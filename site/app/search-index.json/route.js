import {createSearchAPI} from 'fumadocs-core/search/server';
import pages from '../../.generated/pages.json';
export const dynamic='force-static';
export const {staticGET:GET}=createSearchAPI('advanced',{language:'english',indexes:pages.filter(p=>!p.path.startsWith('docs/errors/')&&!p.path.includes('/archived/')).map(p=>({title:p.title,description:p.description,url:p.url,id:p.url,structuredData:p.structuredData}))});
