'use client';
import { RootProvider } from 'fumadocs-ui/provider/next';
import Search from './search';
export function Providers({children}){
 return <RootProvider theme={{defaultTheme:'dark',enableSystem:true}} search={{SearchDialog:Search}}>{children}</RootProvider>;
}
