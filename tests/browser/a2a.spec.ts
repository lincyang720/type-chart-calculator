import { expect, test } from '@playwright/test';

test('A2A advertises the RPC route and answers all five published examples', async ({ request }) => {
  const response = await request.get('/.well-known/agent-card.json');
  expect(response.status()).toBe(200);
  const card = await response.json();
  expect(card.url).toBe('https://www.typematchup.org/api/a2a');
  expect(card.supportedInterfaces[0].url).toBe(card.url);
  expect(card.provider.url).toBe('https://www.typematchup.org');

  // Keep local and preview tests on the origin under test.
  const path = new URL(card.url).pathname;
  async function ask(text: string, state = 'completed') {
    const reply = await request.post(path, {
      data: {
        jsonrpc: '2.0', id: 1, method: 'message/send',
        params: { message: { kind: 'message', messageId: crypto.randomUUID(), role: 'user', parts: [{ kind: 'text', text }] } },
      },
    });
    expect(reply.status()).toBe(200);
    const { result } = await reply.json();
    expect(result.status.state, text).toBe(state);
    return result.artifacts[0].parts[0].text as string;
  }

  const examples = new Map<string, RegExp>([
    ['Is Fire super effective against Steel?', /Fire against Steel: 2x/],
    ['What is the multiplier for Ice against Dragon/Flying?', /Ice against Dragon\/Flying: 4x/],
    ['What is Water/Ground weak to?', /Water\/Ground:\n4x weak to: Grass/],
    ['Show the resistances of Steel/Fairy.', /Steel\/Fairy:[\s\S]*0.25x resists: Bug/],
    ['What type is Charizard?', /Charizard: Fire\/Flying \(Generation 1\)[\s\S]*Blaze, Solar Power[\s\S]*hp 78/],
  ]);
  const prompts = card.skills.flatMap((skill: { examples: string[] }) => skill.examples);
  expect(prompts.sort()).toEqual([...examples.keys()].sort());
  for (const text of prompts) expect(await ask(text)).toMatch(examples.get(text)!);

  expect(await ask('What is the multiplier for Fire against Fire/Steel?')).toContain('Fire against Fire/Steel: 1x');
  expect(await ask('Ice vs Dragon/Ice')).toContain('Ice against Dragon/Ice: 1x');
  expect(await ask('Is Ghost super effective against Ghost?')).toContain('Ghost against Ghost: 2x');
  expect(await ask('What works against Water/Ground?')).toContain('4x weak to: Grass');
  expect(await ask('Is Water/Ground weak to Grass?')).toContain('Grass against Water/Ground: 4x');
  expect(await ask('Does Steel resist Fire?')).toContain('Fire against Steel: 2x');
  expect(await ask('What is Ghost immune to?')).toContain('0x immune to: Normal, Fighting');
  expect(await ask('great tusk')).toContain('Ground/Fighting');
  expect(await ask('Charizardian', 'input-required')).toContain('Name a Pokemon');
});
