import { Soup } from 'lucide-react';

export interface BrandMarkProps { size?: 'md' | 'sm' }

export function BrandMark({size='md'}: BrandMarkProps) {
  return <span className={'signature signature--'+size}>
    <Soup aria-hidden="true" strokeWidth={1.7} />
    <span>Twiggy <em>Genie</em></span>
  </span>;
}
