import type { Offer } from '../../types/resource.ts';

export interface OfferQuickstart {
  baseUrl: string;
  authScheme: 'api_key_env' | 'anonymous';
  curl: string;
  python: string;
  javascript: string;
}

const EXPLICIT_V1_ENDPOINT_RE = /\b(?:https:\/\/)?([a-z0-9.-]+\.[a-z]{2,}\/v1)(?:\/|\b)/i;

/**
 * Generates copy-paste curl, Python, and JavaScript quickstart snippets ONLY when
 * an offer's verified data (`description` or `evidence.claims`) explicitly states
 * an OpenAI-compatible `/v1` base URL. Never fabricates endpoints or keys.
 */
export function buildOfferQuickstart(offer: Offer): OfferQuickstart | null {
  if (offer.classification.category !== 'ai-ml') return null;

  const blob = [
    offer.description ?? '',
    ...(offer.evidence?.claims ?? []).map((c) => c.quote ?? ''),
  ].join(' ');

  const match = blob.match(EXPLICIT_V1_ENDPOINT_RE);
  if (!match) return null;

  const baseUrl = `https://${match[1].replace(/\.+$/, '')}`;
  const isAnonymous =
    offer.access.requirements.account_required === 'not_required' ||
    /\banonymous\b|\bno api key\b/i.test(blob);

  const authScheme: OfferQuickstart['authScheme'] = isAnonymous ? 'anonymous' : 'api_key_env';

  const curlAuthLine =
    authScheme === 'anonymous' ? '' : `  -H "Authorization: Bearer $API_KEY" \\\n`;
  const pyKey = authScheme === 'anonymous' ? '"unused"' : 'os.environ["API_KEY"]';
  const jsKeyLine =
    authScheme === 'anonymous' ? '' : `    Authorization: \`Bearer \${process.env.API_KEY}\`,\n`;

  const curl = [
    `curl ${baseUrl}/chat/completions \\`,
    `  -H "Content-Type: application/json" \\`,
    `${curlAuthLine}  -d '{"model":"<model-id>","messages":[{"role":"user","content":"Hello"}]}'`,
  ].join('\n');

  const python = [
    `import os`,
    `from openai import OpenAI`,
    ``,
    `client = OpenAI(base_url="${baseUrl}", api_key=${pyKey})`,
    `res = client.chat.completions.create(`,
    `    model="<model-id>",`,
    `    messages=[{"role": "user", "content": "Hello"}],`,
    `)`,
    `print(res.choices[0].message.content)`,
  ].join('\n');

  const javascript = [
    `const res = await fetch("${baseUrl}/chat/completions", {`,
    `  method: "POST",`,
    `  headers: {`,
    `    "Content-Type": "application/json",`,
    `${jsKeyLine}  },`,
    `  body: JSON.stringify({`,
    `    model: "<model-id>",`,
    `    messages: [{ role: "user", content: "Hello" }],`,
    `  }),`,
    `});`,
    `const data = await res.json();`,
    `console.log(data.choices?.[0]?.message?.content);`,
  ].join('\n');

  return { baseUrl, authScheme, curl, python, javascript };
}
