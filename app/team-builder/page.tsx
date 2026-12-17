import { toolCopy } from '@/lib/toolCopy';
import { PageTrail, Questions } from '@/components/SEO/ToolSchema';
import type { Metadata } from 'next';
import ToolBanner from '@/components/ToolBanner';
import Link from 'next/link';
import pokemonData from '@/data/pokemon.json';
import PokemonTeamBuilder, { type TeamBuilderPokemon } from '@/components/PokemonTeamBuilder';
import type { TypeId } from '@/lib/types';

export const metadata: Metadata = {
  title: toolCopy.team.title,
  description: toolCopy.team.description,
  alternates: { canonical: '/team-builder' },
  openGraph: {
    title: toolCopy.team.title,
    description: toolCopy.team.description,
    url: 'https://www.typematchup.org/team-builder',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
};

const teamFaq = [
  {question: 'Can I import a Pokémon Showdown team?', answer: 'Open the Showdown import option and paste the exported team text. Check the recognized team members before comparing weaknesses and moves.'},
  {question: 'How do I spot a defensive gap?', answer: 'Look for an attack type that hits a teammate super effectively and that no other member resists or ignores. Try a replacement and check the team again.'},
];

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
    <div className="container mx-auto px-4 tm-toolmain tm-builder" data-showdown>
      <PageTrail category="Pokémon" parent="/pokemon" name="Team Builder" path="/team-builder" />
      <ToolBanner title={toolCopy.team.heading}>Pick one Pokémon to see its weaknesses and find teammates that cover them.</ToolBanner>
      <PokemonTeamBuilder pokemon={pokemon} importFirst />
      <section className="mt-10 max-w-4xl space-y-3 text-gray-700">
        <h2 className="text-2xl font-bold text-gray-900">How does the random Pokémon team generator work?</h2>
        <p>Choose Random team to draw six different species. Tap a lock to keep a favorite, then shuffle the rest. If you already have teammates, Random fill draws only for empty slots. Your own picks and imported sets stay in place. Undo random restores the previous draw.</p>
        <p>Open Random filters to choose a debut generation or a type. A Gen 1 Water draw uses species first introduced in Gen 1 with Water as either of their current types. The filter applies to new draws only. Reset it if too few different species remain.</p>
        <p>The generator samples one entry per species from the 1,025-species roster. It skips the current team on a redraw. For defensive balance, start with a favorite and choose Fill open slots. Random picks do not come with moves or game-specific eligibility checks.</p>
        <p>Browse by type, name or National Pokédex number. The illustrated icons are symbolic. Different forms share a base icon, so check the full name and types. Color, shape and name data come from <a className="underline" href="https://github.com/PokeAPI/pokeapi">PokéAPI</a> (<a className="underline" href="/pokeapi-LICENSE.txt">license</a>).</p>
        <h2 className="text-2xl font-bold text-gray-900">How can a friend try a different teammate?</h2>
        <p>Start with <Link href="/types/steel-fairy">Steel/Fairy</Link>, <Link href="/types/water-electric">Water/Electric</Link> or <Link href="/types/bug-steel">Bug/Steel</Link>. Choose Build around to see a full team and its defensive switch-ins. Copy the challenge under Team snapshot. A friend can swap one member, compare shared and uncovered weaknesses, then send the comparison back. Only the lineup and the change travel in the link.</p>
        <h2 className="text-2xl font-bold text-gray-900">How do I play the One Roll Challenge?</h2>
        <p>Tap Random team, then Choose one. Pick the one Pokémon you would keep from that roll. Copy the challenge link and ask a friend to do the same. They can see your choice and tap Roll my six for a separate draw from all species. Their reply includes only their own six and their pick. The original team stays intact.</p>
        <p>One roll is a friendly rule. The challenge has no reroll button, but refreshing the page resets it. For regular team editing, use Shuffle or Copy team link instead. To compare three favorites without drawing a team, <Link href="/picks">make a Picks card</Link>.</p>
        <h2 className="text-2xl font-bold text-gray-900">How can I save or share my team?</h2>
        <p>Use Save team to keep up to ten teams in this browser. Return to Saved teams to load or remove them. Copy team link creates a snapshot of your slots, forms, recognized moves and manual move types. Anyone with the link can open the same lineup. Random locks, filters, nicknames, items and the original pasted text are left out.</p>
        <h2 className="text-2xl font-bold text-gray-900">Can I build a team without typing?</h2>
        <p>Yes. Tap a card or choose Browse all Pokémon and filter by type. Pick one Pokémon to see what hits it hard, then tap Fill 5 open slots for a six-member team. Tap a card to change a teammate or use Undo auto-fill to return to your picks.</p>
        <p>Auto-fill adds one teammate at a time from a shortlist, prioritizing fewer uncovered weaknesses and fewer teammates weak to the same attack. It keeps your picks and their moves. Check availability and battle rules in your game. You only need a Showdown export if you want to import an existing set.</p>
        <h2 className="text-2xl font-bold text-gray-900">Which types can my team hit?</h2>
        <p>Import a Showdown team with moves. The attack report uses each target’s best incoming multiplier from your entire team. It checks 18 single types and 153 dual types separately. A target that takes less than 1× from every counted move is a coverage gap.</p>
        <p>Thunderbolt and Volt Switch both miss Ground types on the standard chart. Replacing one with Surf gives a 2× hit against pure Ground, but only 1× against Water/Ground. Freeze-Dry hits Water/Ground for 4×. Switching effects, power and accuracy can still make two moves with identical coverage worth keeping.</p>
        <p>Freeze-Dry and Flying Press use special effectiveness rules. Status, unknown, variable-type and certain special-damage moves are excluded from automatic coverage. Select a known type to model an ordinary hit. Suggested attacks use a shortlist from <a className="underline" href="https://play.pokemonshowdown.com/data/learnsets.json">Showdown learnsets</a> and <a className="underline" href="https://play.pokemonshowdown.com/data/moves.json">move data</a>. They are not a full legality check.</p>
        <h2 className="text-2xl font-bold text-gray-900">How do I choose the last Pokémon for my team?</h2>
        <p>Look for an attack that hits a teammate for 2× or 4× damage and that nobody resists or ignores. Compare a partner that takes less than 1× from that attack. Then check whether the new partner introduces a weakness the rest of your team cannot cover.</p>
        <p>For example, <Link href="/types/water-ground" className="underline">Swampert takes 4× from Grass</Link>. Corviknight takes ¼×, so adding it reduces this pair’s uncovered weaknesses from one to zero. In return, Swampert takes ½× from Fire and 0× from Electric, the two types that threaten Corviknight.</p>
        <p>With one to five members, suggestions come from a shortlist and prioritize fewer uncovered attack types, then protection for more vulnerable teammates. Try a different form in the comparison box. With six members, the tool looks for replacements instead.</p>
        <p>To try up to four attack types without importing a team, open the <Link href="/type-coverage-calculator" className="underline">move coverage calculator</Link>. Resisting a type does not tell you which moves can hit back.</p>
        <h2 className="text-2xl font-bold text-gray-900">How the team matrix works</h2>
        <p>Pick up to six Pokémon. For each incoming attack type, the tool multiplies the selected Pokémon’s defensive types using the site’s existing type chart. The matrix shows each member’s damage multiplier and totals how many members take 2× or 4× damage, resist, or are immune.</p>
        <p>Coverage gaps highlight attack types where at least one Pokémon is weak and no teammate has a resistance or immunity. This is a typing overview, not a full battle prediction. The defensive matrix ignores abilities, items and moves. No format legality checks are applied.</p>
        <p>Species and form typings are based on the <a className="underline" href="https://play.pokemonshowdown.com/data/pokedex.json">Pokémon Showdown Pokédex</a>. Only the selected form is evaluated. For example, Zacian is Fairy and Zacian-Crowned is Fairy/Steel.</p>
        <p>Need manual type combinations? Visit the <Link href="/pokemon/team-calculator" className="font-semibold text-blue-700 underline">Pokemon Team Calculator</Link>, or use the <Link href="/pokemon/type-chart" className="font-semibold text-blue-700 underline">Pokemon Type Chart</Link> for every type matchup.</p>
      </section>
      <section className="my-8 max-w-4xl space-y-4">
        <Questions items={teamFaq} />
        <h2 className="text-xl font-bold">Frequently asked questions</h2>
        {teamFaq.map(item => <div key={item.question}><h3 className="font-semibold">{item.question}</h3><p>{item.answer}</p></div>)}
      </section>
    </div>
  );
}
