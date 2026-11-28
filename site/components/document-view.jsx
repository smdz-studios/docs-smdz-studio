import {DocsLayout} from 'fumadocs-ui/layouts/docs';
import {DocsPage,DocsTitle,DocsDescription,DocsBody} from 'fumadocs-ui/page';
import {BookOpen,ExternalLink,MessageCircle,ShoppingBag} from 'lucide-react';
import {getTree} from '../lib/content';
import {PlatformSwitch} from './platform-switch';
export function DocumentView({page}){
 const platform=page.platform==='redm'?'redm':'fivem';
 return <DocsLayout tree={getTree(platform)} nav={{url:'/',title:<span className="brand"><img src="/assets/fivem/logos/smdz-studios.png" width="28" height="28" alt=""/><span>SMDZ <b>STUDIOS</b></span></span>}} sidebar={{collapsible:true,tabs:false,banner:<PlatformSwitch platform={platform}/>,footer:<div className="sidebar-links"><a href="https://smdz-studios.tebex.io/" target="_blank" rel="noopener noreferrer"><ShoppingBag size={15}/> Store</a><a href="https://discord.gg/BJztNfwcyh" target="_blank" rel="noopener noreferrer"><MessageCircle size={15}/> Support</a></div>}}>
 <DocsPage toc={page.toc} full={page.url==='/'} tableOfContent={{style:'clerk'}}><DocsTitle>{page.title}</DocsTitle><DocsDescription>{page.description}</DocsDescription><DocsBody><div className="legacy-content" dangerouslySetInnerHTML={{__html:page.html}}/></DocsBody></DocsPage></DocsLayout>;
}
