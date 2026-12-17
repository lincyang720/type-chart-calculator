import { toolCopy } from '@/lib/toolCopy';
import { PageTrail } from '@/components/SEO/ToolSchema';
import ToolBanner from '@/components/ToolBanner';
import { Metadata } from 'next';

import DualTypeCalculator from '@/components/DualTypeCalculator';
import JsonLd from '@/components/SEO/JsonLd';
import AssistantEntryCta from '@/components/AssistantEntryCta';

const faqItems = [
  {
    question: 'How does the Pokemon type calculator handle dual types?',
    answer: 'It multiplies the effectiveness against both defending types. Two weaknesses create 4x damage, while a weakness and resistance cancel to 1x damage.',
  },
  {
    question: 'Why does a Pokemon have a 4x weakness?',
    answer: 'A 4x weakness occurs when the same attacking type is super effective against both of the Pokemon\'s defending types.',
  },
  {
    question: 'Do abilities change Pokemon type weaknesses?',
    answer: 'Choose Levitate to block Ground or Flash Fire to block Fire. Heatproof halves Fire damage. Thick Fat halves Fire and Ice damage. You can try any combination, even if no Pokémon has it.',
  },
  {
    question: 'What changes when I choose a Tera type?',
    answer: 'For defense, a regular Tera type replaces the original types. Fire/Flying takes 4× damage from Rock, but Tera Water takes 1×. Your selected Ability still applies. Stellar and move-specific exceptions are excluded.',
  },
  {
    question: 'Can I check weaknesses for a complete Pokemon team?',
    answer: 'Yes. The Pokemon team calculator analyzes up to six team members and highlights repeated weaknesses, resistances, immunities, and defensive coverage gaps.',
  },
];

const title = toolCopy.calculator.title;
const description = toolCopy.calculator.description;

export const metadata: Metadata = {
  title,
  description,
  keywords: 'dual type calculator, type weakness calculator, type resistance, type combination, 4x weakness',
  openGraph: {
    siteName: 'TypeMatchup',
    title,
    description,
    url: 'https://www.typematchup.org/calculator',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    title,
    description,
  },
  alternates: {
    canonical: '/calculator',
  },
};

export default function CalculatorPage() {
  return (
    <div className="container mx-auto px-4 tm-toolmain">
      <PageTrail category="Type Chart" parent="/pokemon/type-chart" name="Dual Type Calculator" path="/calculator" />
      <ToolBanner title={toolCopy.calculator.heading}>Try Levitate or Thick Fat and see how a Tera type changes your weaknesses.</ToolBanner>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqItems.map(item => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      }} />
      <div className="mx-auto">
        <DualTypeCalculator advanced />

        <p className="mt-5 text-center text-gray-700">
          Picking actual Pokémon for a six-member team?{' '}
          <a href="/team-builder" className="font-semibold text-blue-700 underline">import your Showdown team to find shared weaknesses and test move swaps</a>, or run a{' '}
          <a href="/type-coverage-calculator" className="font-semibold text-blue-700 underline">type coverage calculator check</a> across the whole team.
        </p>

        <div className="mt-8">
          <AssistantEntryCta compact />
        </div>

        <section className="mt-10 bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold mb-5">Pokemon Type Calculator FAQ</h2>
          <div className="space-y-5">
            {faqItems.map(item => (
              <div key={item.question}>
                <h3 className="text-lg font-semibold mb-2">{item.question}</h3>
                <p className="text-gray-700">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
        <details className="mt-6 mb-8 rounded-lg border border-gray-200 p-5">
          <summary className="cursor-pointer font-semibold">How to use the dual type calculator</summary>
          <p className="mt-3">Pick up to two defending types or start from a popular pair. Tap a selected type to remove it. Choose an optional Ability or Tera type, then open the calculations to see what changed for each attack. Reset restores Fire/Flying with no modifiers.</p>
        </details>
      </div>
    </div>
  );
}
