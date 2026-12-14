// Wording alignment for specific dual-type combos, driven by real Search Console queries.
// Scoped to the combos listed below — every other combination keeps its existing template.

export type ComboWording = {
  h1: string;
  title: string;
  description: string;
  intro: string;
  faq: { q: string; a: string }[];
};

export const COMBO_WORDING: Record<string, ComboWording> = {
  'steel-fairy': {
    h1: 'Steel Fairy Pokemon',
    title: 'Steel Fairy Pokemon — Weaknesses, Resistances & Best Counters',
    description:
      'Steel Fairy Pokemon in one place: what Steel/Fairy is weak to, what it resists, what it is immune to, and the best counters to use against it.',
    intro:
      'Steel/Fairy is weak to Fire and Ground, both at 2×, and it has no 4× weakness. Poison and Dragon do 0×. Tinkaton is the Generation 9 Pokémon with this typing. Crowned Zacian and Magearna share the same chart when the format allows them. Players also search this pairing as Fairy Steel.',
    faq: [
      {
        q: 'What is the Steel Fairy Pokémon weakness?',
        a: 'Fire and Ground, each at 2×. There is no 4× weakness. Fighting cancels to 1× because Steel is weak to Fighting and Fairy resists it.',
      },
      {
        q: 'What is the Fairy Steel weakness?',
        a: 'The same two attacks: Fire and Ground at 2×. Fairy/Steel and Steel/Fairy are one defensive profile.',
      },
      {
        q: 'Is Steel/Fairy weakness different from Steel Fairy weakness?',
        a: 'Steel/Fairy and Steel Fairy are the same two types. Fire and Ground are 2× either way you write the name.',
      },
      {
        q: 'Which Steel Fairy Pokemon weakness matters most in battle?',
        a: 'Ground, when Great Tusk or Excadrill is in the game, and Fire, when Heatran or Charizard is. Neither is 4×, so one hit is not automatically a KO, and both still force Tinkaton out.',
      },
      {
        q: 'What is Steel/Fairy immune to?',
        a: 'Poison, through Steel, and Dragon, through Fairy. Draco Meteor and Sludge Bomb both do 0× into Tinkaton.',
      },
      {
        q: 'How do I read the Fairy Steel type chart?',
        a: 'Multiply the two factors. Fire is 2× into Steel and 1× into Fairy, so it stays 2×. Dragon is 0.5× into Steel and 0× into Fairy, so it is 0×. Open the Steel/Fairy preset on the Dual Type Calculator to see every row.',
      },
    ],
  },
  'water-ground': {
    h1: 'Water/Ground Pokémon and Weaknesses',
    title: 'Water Ground Weakness & All 9 Water/Ground Pokémon',
    description:
      'Grass deals 4× damage to Water/Ground. Find all 9 species and Mega Swampert, check Freeze-Dry and Electric, then try a Grass-resistant teammate.',
    intro:
      'Grass is the only Water/Ground type weakness (4×). Electric deals 0×. Most Ice moves deal 1×, but Freeze-Dry deals 4×.',
    faq: [],
  },
  'grass-poison': {
    h1: 'Grass Poison Weakness',
    title: 'Grass Poison Weakness — Resistances & Best Counters',
    description:
      'Grass Poison weakness explained: what Grass/Poison is weak to, what it resists, what it is immune to, and the best counters.',
    intro:
      'Grass Poison weakness shapes how this pairing is played. Check the full defensive profile, resistances, and counters below.',
    faq: [
      {
        q: 'What is the Grass Poison weakness?',
        a: 'The Grass Poison weakness list is in the defensive matchups above, with exact multipliers for every attacking type.',
      },
      {
        q: 'How do I counter Grass/Poison?',
        a: 'Lead with the attacking types shown as weaknesses above, and prioritise any 4x weakness first.',
      },
    ],
  },
};
