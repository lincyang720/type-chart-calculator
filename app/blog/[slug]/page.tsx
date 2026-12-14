import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import JsonLd from '@/components/SEO/JsonLd';

export async function generateStaticParams() {
  const blogDir = path.join(process.cwd(), 'content/blog');
  const files = fs.readdirSync(blogDir).filter(f => f.endsWith('.md'));
  return files.map(f => {
    const { data } = matter(fs.readFileSync(path.join(blogDir, f), 'utf-8'));
    return { slug: typeof data.slug === 'string' ? data.slug : f.replace(/\.md$/, '') };
  });
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const blogDir = path.join(process.cwd(), 'content/blog');
  const files = fs.readdirSync(blogDir);

  const file = files.find(f => {
    const fileContent = fs.readFileSync(path.join(blogDir, f), 'utf-8');
    const { data } = matter(fileContent);
    return data.slug === resolvedParams.slug;
  });

  if (!file) {
    return { title: 'Post Not Found' };
  }

  const fileContent = fs.readFileSync(path.join(blogDir, file), 'utf-8');
  const { data } = matter(fileContent);

  return {
    title: data.searchTitle || (data.title.length + ' | TypeMatchup'.length < 70
      ? `${data.title} | TypeMatchup` : data.title),
    description: data.description || '',
    keywords: data.tags?.join(', ') || '',
    authors: [{ name: data.author || 'TypeMatchup' }],
    openGraph: {
    siteName: 'TypeMatchup',
      title: data.title,
      description: data.description || '',
      url: `https://www.typematchup.org/blog/${resolvedParams.slug}`,
      type: 'article',
      publishedTime: data.date,
      modifiedTime: data.updated || data.date,
      images: data.image ? [{ url: data.image }] : [],
    },
    alternates: {
      canonical: `/blog/${resolvedParams.slug}`,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const blogDir = path.join(process.cwd(), 'content/blog');
  const files = fs.readdirSync(blogDir);

  const file = files.find(f => {
    const fileContent = fs.readFileSync(path.join(blogDir, f), 'utf-8');
    const { data } = matter(fileContent);
    return data.slug === resolvedParams.slug;
  });

  if (!file) {
    notFound();
  }

  const fileContent = fs.readFileSync(path.join(blogDir, file), 'utf-8');
  const { data, content } = matter(fileContent);
  const faqSchema = Array.isArray(data.faq) && data.faq.length > 0
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: data.faq.map((item: { question: string; answer: string }) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      }
    : null;

  return (
    <div className="container mx-auto px-3 py-6 sm:px-4 sm:py-8">
      {faqSchema && <JsonLd data={faqSchema} />}
      <div className="max-w-4xl mx-auto">
        {/* Back to Blog */}
        <Link
          href="/blog"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6"
        >
          ← Back to Blog
        </Link>

        {/* Article Header */}
        <article className="bg-white rounded-lg shadow-lg p-4 sm:p-8">
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {data.tags?.map((tag: string) => (
                <span
                  key={tag}
                  className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-gray-900 mb-4">
              {data.title}
            </h1>

            <div className="flex flex-col gap-2 text-sm text-gray-600 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
              <span>By {data.author}</span>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <time dateTime={data.date}>
                  Published {new Date(data.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
                {data.updated && (
                  <time dateTime={data.updated}>
                    Updated {new Date(data.updated).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </time>
                )}
              </div>
            </div>
          </header>

          {/* Article Content */}
          <div className="prose prose-lg max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ node, ...props }) => {
                  const href = props.href || '#';
                  const canonicalHref = href.startsWith('/combo/')
                    ? href.replace('/combo/', '/types/')
                    : href;

                  return (
                    <Link
                      href={canonicalHref}
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      {props.children}
                    </Link>
                  );
                },
                h1: ({ node, ...props }) => (
                  <h2 className="text-2xl font-bold mt-6 mb-3" {...props} />
                ),
                h2: ({ node, ...props }) => (
                  <h2 className="text-2xl font-bold mt-6 mb-3" {...props} />
                ),
                h3: ({ node, ...props }) => (
                  <h3 className="text-xl font-semibold mt-4 mb-2" {...props} />
                ),
                p: ({ node, ...props }) => (
                  <p className="mb-4 leading-relaxed" {...props} />
                ),
                ul: ({ node, ...props }) => (
                  <ul className="list-disc pl-6 mb-4" {...props} />
                ),
                ol: ({ node, ...props }) => (
                  <ol className="list-decimal pl-6 mb-4" {...props} />
                ),
                li: ({ node, ...props }) => (
                  <li className="mb-2" {...props} />
                ),
                blockquote: ({ node, ...props }) => (
                  <blockquote className="border-l-4 border-blue-500 pl-4 italic my-4" {...props} />
                ),
                code: ({ node, ...props }) => (
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm" {...props} />
                ),
                hr: ({ node, ...props }) => (
                  <hr className="my-8 border-gray-300" {...props} />
                ),
                table: ({ node, ...props }) => (
                  <div className="my-6 max-w-full overflow-x-auto rounded-lg border border-gray-200" tabIndex={0} role="region" aria-label="Scrollable data table">
                    <table className="w-full min-w-[32rem] border-collapse text-left text-sm sm:text-base" {...props} />
                  </div>
                ),
                img: ({ node, alt, ...props }) => (
                  <img alt={alt || ""} loading="lazy" className="my-5 h-auto max-w-full rounded-lg border border-gray-200" {...props} />
                ),
              }}
            >
              {/* The article header already renders the title. Leave leading ## sections intact. */}
              {content.replace(/^\s*#\s+[^\r\n]+(?:\r?\n|$)/, '')}
            </ReactMarkdown>
          </div>
        </article>

        {/* Back to Blog (bottom) */}
        <div className="mt-8 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 font-semibold"
          >
            ← Back to All Posts
          </Link>
        </div>
      </div>
    </div>
  );
}
