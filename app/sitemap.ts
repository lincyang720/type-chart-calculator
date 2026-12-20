import { MetadataRoute } from 'next';
import popularCombinations from '@/data/popularCombinations.json';
import pokemonData from '@/data/pokemon.json';
import { getBlogPosts } from '@/lib/blog';
import { isIndexableDualType } from '@/lib/dualTypeIndexing';
import { EDITORIAL_COMBINATIONS } from '@/lib/editorialCombinations';
import { EDITORIAL_POKEMON } from '@/lib/editorialPokemon';

const ALL_TYPES = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.typematchup.org';

  const staticPages = [
    { url: `${baseUrl}/picks`, lastModified: '2026-12-17' },
    { url: `${baseUrl}/eeveelutions` },
    { url: `${baseUrl}/assistant`, lastModified: '2026-12-14T06:54:42Z' },
    {
      url: baseUrl,
      // Omit lastModified when the page has no tracked content date.
      changeFrequency: 'weekly' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/calculator`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/team-builder`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/battle-simulator`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/dual-type-chart`,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/type-effectiveness-calculator`,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/type-coverage-calculator`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pokemon-champions-type-chart`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/types`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/support`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/disclaimer`,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/embed`,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    {
      url: `${baseUrl}/blog`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
  ];

  const typePages = ALL_TYPES.map(type => ({
    url: `${baseUrl}/types/${type}`,
    lastModified: '2026-12-17',
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // Submit dual-type guides that name at least one real Pokémon. Theoretical
  // pairings with an empty roster are noindex and intentionally absent here.
  const comboPages: MetadataRoute.Sitemap = [];
  for (const slug of EDITORIAL_COMBINATIONS) {
    if (!isIndexableDualType(slug)) continue;
    const [type1, type2] = slug.split('-');
    const isPopular = popularCombinations.combinations.some(
      c => (c.type1 === type1 && c.type2 === type2) ||
        (c.type1 === type2 && c.type2 === type1)
    );
    comboPages.push({
      url: `${baseUrl}/types/${slug}`,
      changeFrequency: 'monthly' as const,
      priority: isPopular ? 0.8 : 0.7,
    });
  }

  const blogPages: MetadataRoute.Sitemap = getBlogPosts().map(post => {
    const contentDate = [post.updated, post.date, post.seoUpdated]
      .filter((date): date is string => !!date && !Number.isNaN(Date.parse(date)))
      .sort((a,b) => Date.parse(b) - Date.parse(a))[0];
    const lastModified = contentDate ? new Date(contentDate) : null;

    return {
      url: `${baseUrl}/blog/${post.slug}`,
      ...(lastModified && !Number.isNaN(lastModified.getTime()) ? { lastModified } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    };
  });

  // Add pokemon pages
  const pokemonPages = pokemonData.pokemon.filter(p => EDITORIAL_POKEMON.has(p.id)).map(p => ({
    url: `${baseUrl}/pokemon/${p.id}`,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  // Add pokemon list page
  const pokemonListPage = {
    url: `${baseUrl}/pokemon`,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  };

  // Add canonical type-chart and type-quiz pages
  const pokemonToolPages = [
    {
      url: `${baseUrl}/pokemon/nature-chart`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pokemon/type-chart`,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pokemon/type-quiz`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pokemon/type-calculator-gen-9`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pokemon/type-chart-with-abilities`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pokemon/best-type-combinations`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pokemon/team-calculator`,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
  ];

  // Track substantial content changes only. Do not stamp all URLs at build time.
  const reviewed: Record<string, string> = {
    '/team-builder': '2026-12-17',
    '/types/steel-fairy': '2026-12-17',
    '/types/water-electric': '2026-12-17',
    '/types/bug-steel': '2026-12-17',
    '/privacy': '2026-12-20',
    '/support': '2026-12-19',
    '/': '2026-12-17',
    '/calculator': '2026-12-17',
    '/type-coverage-calculator': '2026-12-18',
    '/pokemon/team-calculator': '2026-12-14',
    '/pokemon/type-chart': '2026-12-14',
    '/types/water-ground': '2026-12-14',
    '/dual-type-chart': '2026-12-14',
  };
  return [...staticPages, ...typePages, ...comboPages, ...pokemonPages, pokemonListPage, ...pokemonToolPages, ...blogPages]
    .map(page => {
      const date = reviewed[new URL(page.url).pathname];
      return date ? { ...page, lastModified: date } : page;
    });
}
