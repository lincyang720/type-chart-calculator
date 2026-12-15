import pokemonData from '@/data/pokemon.json';
import { TypeId } from '@/lib/types';
import {
  calculateDualTypeWeaknesses,
  calculateMultiplier,
  getEffectivenessLabel,
} from '@/lib/typeCalculations';
import { findTypesInText, isTypeId, typeName, typeNames } from '@/lib/typeFacts';
import { SERVER_VERSION } from '@/lib/agentReady';

export const dynamic = 'force-dynamic';

// In "Is Steel weak to Fire?" the defender comes before the attack.
// In "What is Water/Ground weak to?" there is no named attack.
const DEFENDER_FIRST = /\b(?:weak\s+to|resists?|immune\s+to)\b/i;
const ATTACKER_FIRST = /\b(?:against|vs|versus|hits?)\b/i;
const MATCHUP_HINT = /\b(super[- ]?effective|not very|damage|multiplier)\b/i;

function lookupPokemon(prompt: string): string | undefined {
  const words = ` ${prompt.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
  const matches = pokemonData.pokemon.filter(p => words.includes(` ${p.id.replace(/-/g, ' ')} `));
  if (matches.length !== 1) return;
  const p = matches[0];
  const types = typeNames(p.types.filter(isTypeId)).join('/');
  const stats = Object.entries(p.baseStats).map(([stat, value]) => `${stat} ${value}`);
  return [
    `${p.name}: ${types} (Generation ${p.generation}).`,
    `Abilities: ${p.abilities.join(', ')}.`,
    `Base stats: ${stats.join(', ')}.`,
  ].join('\n');
}

type JsonRpc = { jsonrpc?: string; id?: unknown; method?: string; params?: Record<string, unknown> };

function textOf(message: unknown): string {
  const m = message as { parts?: Array<{ kind?: string; text?: string }> } | undefined;
  if (!m || !Array.isArray(m.parts)) return '';
  return m.parts
    .filter((p) => p && (p.kind === 'text' || typeof p.text === 'string'))
    .map((p) => p.text || '')
    .join(' ')
    .trim();
}

function summarizeProfile(ids: TypeId[]): string {
  const p = calculateDualTypeWeaknesses(ids[0], ids[1]);
  const fmt = (k: string, v: TypeId[]) => (v.length ? `${k}: ${typeNames(v).join(', ')}` : null);
  const lines = [
    `Defensive profile for ${ids.map(typeName).join('/')}:`,
    fmt('4x weak to', p.quadrupleWeak),
    fmt('2x weak to', p.doubleWeak),
    fmt('1x neutral', p.normal),
    fmt('0.5x resists', p.doubleResist),
    fmt('0.25x resists', p.quadrupleResist),
    fmt('0x immune to', p.immune),
  ].filter(Boolean);
  return lines.join('\n');
}

function summarizeMatchup(attacking: TypeId, defending: TypeId[]): string {
  const m = calculateMultiplier(attacking, defending);
  return (
    `${typeName(attacking)} against ${defending.map(typeName).join('/')}: ${m}x ` +
    `(${getEffectivenessLabel(m)}).`
  );
}

function answer(prompt: string): { text: string; state: 'completed' | 'input-required' } {
  const found = findTypesInText(prompt);
  if (found.length === 0) {
    const pokemon = lookupPokemon(prompt);
    if (pokemon) return { state: 'completed', text: pokemon };
    return {
      state: 'input-required',
      text:
        'Name a Pokemon in the directory or give me the types to check. Example: ' +
        '"Is Ice super effective against Dragon/Flying?" or "What is Water/Ground weak to?"',
    };
  }
  // Deduplicate within each side only. Fire against Fire/Steel has two distinct roles for Fire.
  const defenderFirst = DEFENDER_FIRST.exec(prompt);
  const direction = defenderFirst ?? ATTACKER_FIRST.exec(prompt);
  if (direction) {
    const left = findTypesInText(prompt.slice(0, direction.index));
    const right = findTypesInText(prompt.slice(direction.index + direction[0].length));
    const [attacks, defenders] = defenderFirst ? [right, left] : [left, right];
    if (defenders.length && attacks.length) {
      return { state: 'completed', text: summarizeMatchup(attacks[0], defenders.slice(0, 2)) };
    }
    return { state: 'completed', text: summarizeProfile(found.slice(0, 2)) };
  }
  if (found.length === 1) return { state: 'completed', text: summarizeProfile(found) };
  if (MATCHUP_HINT.test(prompt)) {
    return { state: 'completed', text: summarizeMatchup(found[0], found.slice(1, 3)) };
  }
  return { state: 'completed', text: summarizeProfile(found.slice(0, 2)) };
}

function rpcResult(id: unknown, result: unknown) {
  return { jsonrpc: '2.0', id: id ?? null, result };
}
function rpcError(id: unknown, code: number, message: string) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
}

function handle(req: JsonRpc) {
  const id = req.id;
  const params = req.params ?? {};

  switch (req.method) {
    case 'message/send':
    case 'tasks/send': {
      const message = params.message;
      const prompt = textOf(message);
      const { text, state } = answer(prompt);
      const taskId = `task-${Date.now()}`;
      const reply = {
        kind: 'message',
        role: 'agent',
        messageId: `msg-${Date.now()}`,
        parts: [{ kind: 'text', text }],
      };
      return rpcResult(id, {
        id: taskId,
        contextId: `ctx-${taskId}`,
        kind: 'task',
        status: { state, message: state === 'input-required' ? reply : undefined, timestamp: new Date().toISOString() },
        artifacts: [
          { artifactId: `art-${taskId}`, name: 'answer', parts: [{ kind: 'text', text }] },
        ],
        history: message ? [message, reply] : [reply],
      });
    }

    case 'agent/getAuthenticatedExtendedCard':
    case 'agent/card':
      return rpcResult(id, { url: 'https://www.typematchup.org/.well-known/agent-card.json' });

    default:
      return rpcError(id, -32601, `Method not found: ${String(req.method)}`);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(rpcError(null, -32700, 'Parse error'), { status: 400 });
  }
  const payload = handle((body ?? {}) as JsonRpc);
  return Response.json(payload, { status: 200, headers: { 'cache-control': 'no-store' } });
}

export async function GET() {
  return Response.json(
    {
      name: 'TypeMatchup Pokemon Type Calculator',
      version: SERVER_VERSION,
      card: 'https://www.typematchup.org/.well-known/agent-card.json',
      methods: ['message/send'],
      note: 'Send A2A JSON-RPC 2.0 requests via POST.',
    },
    { status: 200 },
  );
}
