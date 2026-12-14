import { Bug, CircleDot, Droplet, Eye, Feather, Flame, Gem, Ghost, HandFist, Hexagon, Leaf, Moon, Mountain, Orbit, Skull, Snowflake, Sparkles, Zap } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { TypeId } from '@/lib/types';

const glyph = {
  normal: CircleDot, fire: Flame, water: Droplet, electric: Zap, grass: Leaf, ice: Snowflake,
  fighting: HandFist, poison: Skull, ground: Mountain, flying: Feather, psychic: Eye, bug: Bug,
  rock: Gem, ghost: Ghost, dragon: Orbit, dark: Moon, steel: Hexagon, fairy: Sparkles,
};
const palette = {
  normal: '#8c93a1', fire: '#f56a36', water: '#418ff5', electric: '#edb418', grass: '#47b56c', ice: '#34becd',
  fighting: '#da4861', poison: '#ac61d1', ground: '#ce7852', flying: '#859feb', psychic: '#f36298', bug: '#91b638',
  rock: '#bc9c61', ghost: '#7b6acd', dragon: '#5468ed', dark: '#70617c', steel: '#678fa7', fairy: '#de7fc5',
};
export const typeStyle = (id: TypeId) => ({ '--type': palette[id] }) as CSSProperties;

export function TypeSymbol({ id }: { id: TypeId }) {
  const Glyph = glyph[id];
  return <span aria-hidden="true" className="tm-symbol" style={typeStyle(id)}><Glyph size={16} strokeWidth={2.45}/></span>;
}
