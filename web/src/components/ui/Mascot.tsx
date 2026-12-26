import { Soup } from 'lucide-react';
export interface MascotProps { variant:'hero'|'avatar'|'sidebar'; alt?:string }
export function Mascot({variant}:MascotProps) {
  return <span className={'chef-icon chef-icon--'+variant} aria-hidden="true"><Soup size={variant==='hero'?38:19} strokeWidth={1.6}/></span>;
}
