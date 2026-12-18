import CoverageExample from '@/components/CoverageExample';
import ToolBanner from '@/components/ToolBanner';
import type { Metadata } from 'next';
import Link from 'next/link';
import TypeCoverageCalculator from '@/components/TypeCoverageCalculator';
import ToolNetwork from '@/components/ToolNetwork';
import JsonLd from '@/components/SEO/JsonLd';

const faqs = [
  ['What does this Pokémon type coverage calculator check?', 'Check my team shows how many members are weak to each attack. It highlights the most common weakness that no teammate resists or blocks. Check my moves tests your attacking types.'],
  ['Can I enter six Pokémon?', 'Yes. Enter the current defensive typing for up to six team members. Use the exact regional or alternate form that will enter battle.'],
  ['Does this calculate offensive move coverage?', 'Yes. Select Check my moves and choose up to four move types. Check 18 single types and 153 dual types separately. Each defender is grouped by the strongest multiplier among your selected moves.'],
  ['Do abilities and Tera types change the result?', 'Yes. Enter a transformed defensive type when planning a Tera state, and review ability-specific immunities separately because this chart uses standard type relationships.'],
];

const title = 'Pokemon Type Coverage Calculator — Team Weakness Checker';
const description = 'Check weaknesses across six Pokémon or test four move types against 18 single and 153 dual types. Find coverage gaps and see which move to add.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/type-coverage-calculator' },
  openGraph: {
    siteName: 'TypeMatchup',
    title,
    description,
    url: 'https://www.typematchup.org/type-coverage-calculator',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
};

export default function Page() {
  return (
    <div className="container mx-auto px-4 tm-toolmain">
      <ToolBanner title="Pokemon Type Coverage Calculator">Find a missing move or check which attacks your team can’t resist.</ToolBanner>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: 'Pokemon Type Coverage Calculator',
            url: 'https://www.typematchup.org/type-coverage-calculator',
            applicationCategory: 'GameApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqs.map(([question, answer]) => ({
              '@type': 'Question',
              name: question,
              acceptedAnswer: { '@type': 'Answer', text: answer },
            })),
          },
        ],
      }} />

      <div id="coverage-tool" className="mx-auto max-w-full scroll-mt-24">
        <TypeCoverageCalculator />
      </div>

      <article className="prose mx-auto mt-12 max-w-4xl">
        <h2>What Is Pokemon Type Coverage?</h2>
        <p>
          Pick up to four move types to find defenders that resist or block every move, or check a team of up to six Pokémon for shared weaknesses.
          Offensive coverage tells you what you can hit. Defensive coverage tells you which attacks your team can take.
        </p>

        <h2>How to Use This Type Coverage Calculator</h2>
        <p>
          <strong>Check my moves.</strong> Choose your attacking types. Open the dual-type results and look for pairs
          that take less than 1× from every move. Try another attack type to cover those gaps.
        </p>
        <p>
          <strong>Check my team.</strong> Enter the current type or types of each teammate. Find an attack that hits
          several members for 2× or 4×. Check whether a teammate can resist or block it before swapping a team member.
          You can switch modes without losing your choices.
        </p>

        <h2>Which dual types resist my moves?</h2>
        <p>
          Fire/Electric, Electric/Ice and Electric/Steel each take only ½× from both Ice and Electric.
          Add Ground to hit every pair for at least neutral damage. Choose Grass if you need a 4× hit against Water/Ground.
        </p>
        <CoverageExample />

        <h2>Shared Weaknesses and Coverage Gaps</h2>
        <p>
          A shared weakness is not automatically fatal. The important question is whether the rest of the team can absorb
          that attack and respond. Three Pokémon weak to Ground can still be manageable when a healthy Flying type or
          Levitate user is available; the same weakness becomes dangerous when every member takes neutral or super-effective
          damage. The <Link href="/types/ground">Ground type weakness</Link> and{' '}
          <Link href="/types/flying">Flying type weakness</Link> pages separate that immunity from the 4× cases a second
          type can add. The same check is worth making for the types that show up as a one-line answer elsewhere:{' '}
          <Link href="/types/ghost">Ghost type weakness</Link>,{' '}
          <Link href="/types/dragon">Dragon type weakness</Link>,{' '}
          <Link href="/types/poison">Poison type weakness</Link>,{' '}
          <Link href="/types/electric">Electric type weakness</Link>,{' '}
          <Link href="/types/dark">Dark type weakness</Link>,{' '}
          <Link href="/types/fairy">Fairy type weakness</Link>,{' '}
          <Link href="/types/psychic">Psychic type weakness</Link>,{' '}
          <Link href="/types/ice">Ice type weakness</Link>, and{' '}
          <Link href="/types/steel">Steel type weakness</Link>.
          Treat the highlighted gaps as priorities, then consider each teammate&apos;s bulk, speed, recovery, and role.
        </p>

        <h2>Offensive vs Defensive Coverage</h2>
        <p>
          Offensive coverage asks “what can I hit?” and depends on the moves your team actually carries. Defensive coverage
          asks “what hits my team?” and begins with its typing. A team can have broad attacking options and still lose to one
          repeated 4× weakness. After fixing the defensive gaps above, use the{' '}
          <Link href="/type-effectiveness-calculator">type effectiveness calculator</Link> to check important attacking
          interactions and individual multipliers.
        </p>

        <h2>Abilities, Items, and Terastallization</h2>
        <p>
          Levitate, absorption abilities, resistance berries, Air Balloon, weather, and Terastallization can change a real
          battle. The report intentionally starts with the standard type chart so every count remains transparent. Enter the
          transformed defensive type when planning a Tera state, and then apply ability-, item-, and format-specific rules to
          the result.
        </p>

        <h2>Coverage Calculator FAQ</h2>
        {faqs.map(([question, answer]) => (
          <section key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </section>
        ))}
      </article>

      <ToolNetwork current="/type-coverage-calculator" />
    </div>
  );
}
