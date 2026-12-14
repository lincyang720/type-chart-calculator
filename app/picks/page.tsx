import type { Metadata } from 'next';
import Link from 'next/link';
import Picks from './Picks';
import './picks.css';

const title = 'TypeMatchup Picks – Compare Favorite Pokémon with Friends';
const description = 'Pick three favorite Pokémon, make a card and send a link to a friend. See which Pokémon you both chose. No account or typing needed.';
export const metadata: Metadata = {
  title, description, alternates: {canonical:'/picks'},
  openGraph: {title:'Which three Pokémon would you pick? | TypeMatchup Picks',description,
    url:'https://www.typematchup.org/picks',type:'website',images:['/og-image.png']},
  twitter: {card:'summary_large_image',title,description,images:['/og-image.png']},
};

export default function PicksPage() {
  return <div className="picks-wrap">
    <header className="tm-banner">
      <div><span className="tm-generation">FAVORITES · FRIENDS</span>
        <h1>TypeMatchup Picks</h1>
        <p>Choose three favorite Pokémon and compare with a friend.</p>
      </div>
    </header>
    <Picks/>
    <section className="picks-info">
      <h2>How do we compare favorites?</h2>
      <p>Choose any three different Pokémon from this collection. Send your card link to a friend. They pick three before the page reveals yours. A match counts in any order. If you both picked Eevee and Lapras, that’s two in common.</p>
      <p>Anyone with the link can read your three picks. It includes only your choices. Copy invite includes a prompt and your card link. After comparing, your friend can use Copy reply to send their own link and the number of matches back to you. Nothing is posted automatically.</p>
      <p>Looking for inspiration? See our <Link href="/blog/fav-pokemon-of-each-type">favorites by type</Link> or <Link href="/team-builder">plan a team</Link>. Icons are symbolic. Species data from <a href="/pokeapi-LICENSE.txt">PokéAPI</a>.</p>
    </section>
  </div>;
}
