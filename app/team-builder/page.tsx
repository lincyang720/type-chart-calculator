import type { Metadata } from 'next';
import Link from 'next/link';
import pokemonData from '@/data/pokemon.json';
import PokemonTeamBuilder, { type TeamBuilderPokemon } from '@/components/PokemonTeamBuilder';
import type { TypeId } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Pokemon Team Builder – Find Your Next Teammate',
  description: 'Import a Showdown team or start with one Pokémon. Compare partners for your last slot, see which weaknesses they cover and check new risks before adding them.',
  alternates: { canonical: '/team-builder' },
  openGraph: {
    title: 'Pokemon Team Builder – Find Your Next Teammate',
    description: 'Compare teammates for your open slots. See which weaknesses each pick covers and what it leaves exposed.',
    url: 'https://www.typematchup.org/team-builder',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
};

const TYPE_IDS = new Set<string>([
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison',
  'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
]);

// Whitelist data from the existing repo; exclude unrecognized/incomplete types rather than inventing them.
const pokemon: TeamBuilderPokemon[] = pokemonData.pokemon
  .filter(entry => entry.id && entry.name && entry.types.length >= 1 && entry.types.length <= 2 && entry.types.every(type => TYPE_IDS.has(type)))
  .map(entry => ({ id: entry.id, name: entry.name, types: entry.types as TypeId[] }))
  .sort((a, b) => a.name.localeCompare(b.name));

export default function TeamBuilderPage() {
  return (
    <main className="container mx-auto max-w-7xl px-3 py-4 sm:px-4 sm:py-6">
      <h1 className="mb-3 text-3xl font-bold text-gray-900 sm:text-4xl">Pokemon Team Builder</h1>
      <p className="mb-4 text-gray-700">Start with one Pokémon or import a Showdown team. Compare possible teammates before you fill the last slot.</p>
      <PokemonTeamBuilder pokemon={pokemon} />
      <section className="mt-10 max-w-4xl space-y-3 text-gray-700">
        <h2 className="text-2xl font-bold text-gray-900">How do I choose the last Pokémon for my team?</h2>
        <p>Look for an attack that hits a teammate for 2× or 4× damage and that nobody resists or ignores. Compare a partner that takes less than 1× from that attack. Then check whether the new partner introduces a weakness the rest of your team cannot cover.</p>
        <p>For example, <Link href="/types/water-ground" className="underline">Swampert takes 4× from Grass</Link>. Corviknight takes ¼×, so adding it reduces this pair’s uncovered weaknesses from one to zero. In return, Swampert takes ½× from Fire and 0× from Electric, the two types that threaten Corviknight.</p>
        <p>With one to five members, suggestions come from a shortlist and prioritize fewer uncovered attack types, then protection for more vulnerable teammates. Try a different form in the comparison box. With six members, the tool looks for replacements instead.</p>
        <p>For attacks your team can use, check the <Link href="/type-coverage-calculator" className="underline">move coverage calculator</Link>. Resisting a type does not tell you which moves can hit back.</p>
        <h2 className="text-2xl font-bold text-gray-900">How the team matrix works</h2>
        <p>Pick up to six Pokémon. For each incoming attack type, the tool multiplies the selected Pokémon’s defensive types using the site’s existing type chart. The matrix shows each member’s damage multiplier and totals how many members take 2× or 4× damage, resist, or are immune.</p>
        <p>Coverage gaps highlight attack types where at least one Pokémon is weak and no teammate has a resistance or immunity. This is a typing overview, not a full battle prediction. Abilities, held items, moves and competitive legality are not assessed.</p>
        <p>Species and form typings are based on the <a className="underline" href="https://play.pokemonshowdown.com/data/pokedex.json">Pokémon Showdown Pokédex</a>. Only the selected form is evaluated. For example, Zacian is Fairy and Zacian-Crowned is Fairy/Steel.</p>
        <p>Need manual type combinations? Visit the <Link href="/pokemon/team-calculator" className="font-semibold text-blue-700 underline">Pokemon Team Calculator</Link>, or use the <Link href="/pokemon/type-chart" className="font-semibold text-blue-700 underline">Pokemon Type Chart</Link> for every type matchup.</p>
      </section>
    </main>
  );
}
