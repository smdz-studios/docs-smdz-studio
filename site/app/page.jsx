import {getPage} from '../lib/content';
import {DocumentView} from '../components/document-view';
export default function Page(){return <DocumentView page={getPage()}/>;}
