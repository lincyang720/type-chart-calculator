import { Metadata } from 'next';

const description = 'Report an incorrect Pokemon type matchup, suggest a correction, or share the free TypeMatchup calculator with other players.';

export const metadata: Metadata = {
  title: 'Support TypeMatchup',
  description,
  keywords: 'support, report errors, Pokemon type matchup, feedback',
  openGraph: {
    siteName: 'TypeMatchup',
    title: 'Support TypeMatchup',
    description,
    url: 'https://www.typematchup.org/support',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Support TypeMatchup',
    description,
  },
  alternates: {
    canonical: '/support',
  },
};

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
