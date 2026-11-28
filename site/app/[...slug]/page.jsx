import {notFound} from 'next/navigation';
import {pages,getPage} from '../../lib/content';
import {DocumentView} from '../../components/document-view';
export const dynamicParams=false;
export function generateStaticParams(){return pages.filter(p=>p.slugs.length).map(p=>({slug:p.slugs}));}
export async function generateMetadata({params}){const page=getPage((await params).slug);if(!page)return {};return {title:page.title,description:page.description,alternates:{canonical:page.url},robots:process.env.DOCS_PRODUCTION!=='true'||page.path.startsWith('docs/errors/')?{index:false,follow:false}:undefined};}
export default async function Page({params}){const page=getPage((await params).slug);if(!page)notFound();return <DocumentView page={page}/>;}
