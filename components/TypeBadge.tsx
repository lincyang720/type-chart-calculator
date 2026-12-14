import { displayType } from '@/lib/typeLabels';
import type { TypeId } from '@/lib/types';
import { TypeSymbol, typeStyle } from './TypeSymbol';

interface TypeBadgeProps {
  typeId: TypeId;
  size?: 'sm' | 'md' | 'lg';
  clickable?: boolean;
  onClick?: () => void;
}

export default function TypeBadge({ typeId, size = 'md', clickable, onClick }: TypeBadgeProps) {
  const label = displayType(typeId);
  const style = typeStyle(typeId);
  const className = 'tm-badge tm-badge-' + size;
  const contents = <><TypeSymbol id={typeId}/>{label}</>;
  return clickable && onClick
    ? <button type="button" className={className} style={style} onClick={onClick} aria-label={label + ' type'}>{contents}</button>
    : <span className={className} style={style} title={label}>{contents}</span>;
}
