import './global.css';
import { Providers } from '../components/providers';
import { LegacyEnhancements } from '../components/legacy-enhancements';
export const metadata={metadataBase:new URL('https://docs.smdz-studios.com'),title:{default:'SMDZ Studios Documentation',template:'%s | SMDZ Studios'},description:'Official FiveM and RedM resource documentation.',robots:process.env.DOCS_PRODUCTION==='true'?undefined:{index:false,follow:false},icons:{icon:'/assets/favicon/favicon.ico'}};
export default function RootLayout({children}){
 return <html lang="en" suppressHydrationWarning><body><Providers>{children}<LegacyEnhancements/></Providers></body></html>;
}
