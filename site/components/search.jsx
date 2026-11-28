'use client';
import { SearchDialog,SearchDialogClose,SearchDialogContent,SearchDialogHeader,SearchDialogIcon,SearchDialogInput,SearchDialogList,SearchDialogOverlay } from 'fumadocs-ui/components/dialog/search';
import {useDocsSearch} from 'fumadocs-core/search/client';
import {create} from '@orama/orama';
function initOrama(){return create({schema:{_:'string'},language:'english'});}
export default function Search(props){
 const {search,setSearch,query}=useDocsSearch({type:'static',from:'/search-index.json',initOrama});
 return <SearchDialog search={search} onSearchChange={setSearch} isLoading={query.isLoading} {...props}>
 <SearchDialogOverlay/><SearchDialogContent><SearchDialogHeader><SearchDialogIcon/><SearchDialogInput/><SearchDialogClose/></SearchDialogHeader><SearchDialogList items={query.data==='empty'?null:query.data}/></SearchDialogContent></SearchDialog>;
}
