import JsonLd, { BreadcrumbSchema } from './JsonLd';
import { SITE_URL } from '@/lib/seo';

export function PageTrail({ category, parent, name, path }: {
  category: string; parent: string; name: string; path: string;
}) {
  return <BreadcrumbSchema items={[
    { name: 'Home', url: SITE_URL + '/' },
    { name: category, url: SITE_URL + parent },
    { name, url: SITE_URL + path },
  ]} />;
}

export function Questions({items}: {items: {question:string; answer:string}[]}) {
  return <JsonLd data={{
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map(({question, answer}) => ({
      '@type': 'Question', name: question, acceptedAnswer: {'@type':'Answer', text:answer},
    })),
  }} />;
}
