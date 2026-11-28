'use client';
import {useRouter,usePathname} from 'next/navigation';
import {useEffect,useState} from 'react';
export function PlatformSwitch({platform}){
 const router=useRouter(),path=usePathname();
 const [value,setValue]=useState(platform);
 useEffect(()=>{setValue(platform);},[platform,path]);
 return <label className="platform-switch"><img src={value==='redm'?'/assets/redm/redm-logo.png':'/assets/fivem/logos/fivem-logo.png'} alt="" width="20" height="20"/><select aria-label="Documentation platform" value={value} onChange={e=>{const next=e.target.value;setValue(next);router.push(next==='redm'?'/resources/redm/overview/':'/resources/fivem/core/smdz-bridge/');}}><option value="fivem">FiveM</option><option value="redm">RedM</option></select></label>;
}
