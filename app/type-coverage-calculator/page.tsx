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

      <div className="mx-auto max-w-full">
        <TypeCoverageCalculator />
      </div>

      <article className="prose mx-auto mt-12 max-w-4xl">
        <h2>What Is Pokemon Type Coverage?</h2>
        <p>
          A Pokemon type coverage calculator checks how the 18 attacking types line up against a team of up to six
          members. Type coverage describes how well that team handles those attacks. Defensive coverage asks which
          attacks threaten several members and whether another teammate resists or ignores those attacks. Offensive
          coverage asks which opponents your moves can hit super effectively. For example, Normal moves deal no damage to a pure Ghost defender. Adding a Dark move gives you a 2× hit.
        </p>

        <h2>How to Use This Type Coverage Calculator</h2>
        <p>
          <strong>Check my moves</strong> opens the offensive move coverage tool. Pick a move type or try Ice + Electric.
          To find shared weaknesses, select <strong>Check my team</strong> for defensive team coverage.
          You can switch between the two without losing your choices.
        </p>
        <ol>
          <li>Add up to six team members by selecting each member&apos;s current defensive type or dual typing.</li>
          <li>Review the table to see how many members are weak, resistant, or immune to every attacking type.</li>
          <li>Start with coverage gaps, especially attacks that threaten two or more members without a resistance or immunity.</li>
          <li>Replace a team member, change a planned Tera type, or add a partner that can switch into the biggest threat.</li>
          <li>Run the analysis again and confirm that your key weaknesses now have a realistic defensive answer.</li>
        </ol>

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

        <h2>Which dual types resist my moves?</h2>
        <p>
          Select Check my moves and try Electric and Ice. Electric fails against Ground, and Water offsets
          Ground’s Ice weakness. Your best hit against <Link href="/types/water-ground">Water/Ground</Link> is 1×.
          Add Grass to turn it into a 4× hit. Open a result group to find the other pairs you still cannot hit effectively.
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
