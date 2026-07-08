import type { KnowledgeNode, NodeType } from '../types/knowledge';
import { staticExplanations } from '../data/staticExplanations';
import { useKnowledgeStore } from '../store/useKnowledgeStore';

// Default keys provided by user, check environments first
const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_API_KEY || '';
const OPENROUTER_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || '';

// Caching layer using LocalStorage
const getCache = (key: string): string | null => {
  try {
    return localStorage.getItem(`kg-cache-${key}`);
  } catch {
    return null;
  }
};

const setCache = (key: string, value: string) => {
  try {
    localStorage.setItem(`kg-cache-${key}`, value);
  } catch {}
};

// Clean Markdown JSON wrapping if AI outputs it
function cleanJSONResponse(text: string): string {
  let cleaned = text.trim();
  // Remove markdown code blocks if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```json\s*/i, '');
    cleaned = cleaned.replace(/```$/, '');
  }
  return cleaned.trim();
}

/**
 * Base chat fetch wrapper with failover
 */
function getHash(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

async function callLLM(prompt: string, jsonMode = false): Promise<string> {
  const cacheKey = `${getHash(prompt)}-${prompt.length}`;
  const cached = getCache(cacheKey);
  if (cached) {
    console.log('[AI Service] Serving response from local cache.');
    return cached;
  }

  // 1. Try Google Gemini API (Primary)
  try {
    console.log('[AI Service] Calling Google Gemini API (Primary)...');
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GOOGLE_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: jsonMode
            ? { responseMimeType: 'application/json' }
            : undefined,
        }),
      }
    );

    if (response.ok) {
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        setCache(cacheKey, text);
        return text;
      }
    }
    console.warn(`[AI Service] Primary Google API failed with status ${response.status}`);
  } catch (err: any) {
    console.warn('[AI Service] Primary Google API error:', err.message);
  }

  // 2. Try OpenRouter API (Backup)
  try {
    console.log('[AI Service] Calling OpenRouter API (Backup)...');
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_KEY}`,
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1500,
        response_format: jsonMode ? { type: 'json_object' } : undefined,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (text) {
        setCache(cacheKey, text);
        return text;
      }
    }
    console.warn(`[AI Service] Backup OpenRouter API failed with status ${response.status}`);
  } catch (err: any) {
    console.warn('[AI Service] Backup OpenRouter API error:', err.message);
  }

  throw new Error('All AI models failed to respond.');
}

/**
 * Interface for the structured Tabbed explanation
 */
export interface StructuredExplanation {
  overview: string;
  facts: string[];
  scientificConcept: string;
  connections: Array<{ targetName: string; relationship: string }>;
}

/**
 * 1. Generate Structured Explanation for a node detail view
 */
export async function getStructuredExplanation(
  nodeId: string,
  nodeName: string,
  nodeType: NodeType,
  domainName: string
): Promise<StructuredExplanation> {
  // Check static cache first
  const cachedExplanation = staticExplanations[nodeId];
  if (cachedExplanation) {
    console.log(`[AI Service] Serving static pre-authored explanation for node: ${nodeId}`);
    return cachedExplanation;
  }

  const prompt = `You are a museum curator and master educator for the Knowledge Galaxy.
Explain the concept: "${nodeName}" (Type: ${nodeType}, Domain: ${domainName}).
Format your response as a valid JSON object matching this schema. Write in a clear, educational, yet fascinating tone. Keep descriptions short and highly structured (1-2 sentences maximum, avoiding walls of text).

JSON Schema:
{
  "overview": "A short, structured 2-sentence overview of the concept.",
  "facts": [
    "Fascinating fact 1 explaining a key aspect.",
    "Fascinating fact 2 detailing another insight.",
    "Fascinating fact 3 highlighting a real-world effect."
  ],
  "scientificConcept": "A short details breakdown (1-2 sentences). For science/math/comp-sci, explain the formulas or logic. For humanities/arts, explain the stylistic movement or grammar.",
  "connections": [
    {
      "targetName": "A related topic in another domain",
      "relationship": "1-2 sentences explaining the conceptual bridge."
    },
    {
      "targetName": "Another related topic",
      "relationship": "1-2 sentences explaining the conceptual bridge."
    }
  ]
}

Ensure the response is strictly JSON. Do not include markdown code ticks.`;

  try {
    const raw = await callLLM(prompt, true);
    const cleaned = cleanJSONResponse(raw);
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('[AI Service] Failed to get structured explanation, loading mock data:', err);
    // Return high-quality mock backup
    return {
      overview: `Exploring "${nodeName}", a pivotal concept within the ${domainName} branch of the galaxy. It represents an intellectual crossroads shaping modern understanding.`,
      facts: [
        `Historical studies of ${nodeName} reveal that it is deeply interconnected with neighboring areas of study.`,
        `Modern applications of this topic form the infrastructure for key systems we interact with daily.`,
        `Theoretical limits of this field are still being pushed by researchers and artists worldwide.`
      ],
      scientificConcept: `At its core, ${nodeName} operates on principles of structural organization and rules of transformational grammar. It outlines a systematic approach to converting complex inputs into recognizable patterns.`,
      connections: [
        {
          targetName: 'Computational Logic',
          relationship: `The algorithmic structures used to model ${nodeName} align with classical logic gates, showing how thought mirrors machine computation.`
        },
        {
          targetName: 'Aesthetics',
          relationship: `The patterns inherent in ${nodeName} showcase a natural symmetry, a recurring theme explored by Renaissance masters and modern digital artists.`
        }
      ]
    };
  }
}

/**
 * 2. Generate new orbiting bodies to expand the constellation
 */
export async function generateSpawningSubnodes(
  parentNode: KnowledgeNode,
  existingNodesCount: number
): Promise<KnowledgeNode[]> {
  const childType: NodeType =
    parentNode.type === 'black-hole'
      ? 'star'
      : parentNode.type === 'star'
      ? 'planet'
      : 'moon';

  const visualTypesForChild = {
    star: ['pulsar', 'star-yellow', 'star-blue', 'white-dwarf'],
    planet: ['gas-giant', 'rocky', 'volcanic', 'ocean'],
    moon: ['cratered-moon', 'icy-moon'],
  }[childType];

  const currentNodes = useKnowledgeStore.getState().nodes;
  const existingChildren = currentNodes.filter((n) => n.parentId === parentNode.id);
  const existingNames = existingChildren.map((c) => c.name).join(', ');
  const excludePrompt = existingNames
    ? `EXCLUDE these existing subtopics that are already present: [${existingNames}]. Do NOT repeat or generate these names.`
    : '';

  const prompt = `You are the Knowledge Galaxy Oracle. The user has expanded the constellation node: "${parentNode.name}" (Type: ${parentNode.type}).
Please generate exactly 3 new, highly-specific subtopics that directly orbit this parent node.
Each subtopic will be rendered in our 3D galaxy canvas.
${excludePrompt}

For each subtopic, supply:
1. id: unique URL-friendly string (e.g., if parent is 'botany', children can be 'botany-photosynthesis', 'botany-angiosperms', etc.)
2. name: clean, short title (2-4 words, e.g. "Photosynthesis")
3. summary: 1-2 sentences of fascinating description
4. visualType: Choose one of these options exactly: ${JSON.stringify(visualTypesForChild)}
5. tags: 3-4 keyword tags

Format your response as a valid JSON object matching this schema:
{
  "subtopics": [
    {
      "id": "string",
      "name": "string",
      "summary": "string",
      "visualType": "string",
      "tags": ["string"]
    }
  ]
}

Ensure the response is strictly JSON. Do not include markdown code ticks.`;

  try {
    const raw = await callLLM(prompt, true);
    const cleaned = cleanJSONResponse(raw);
    const parsed = JSON.parse(cleaned);

    if (!Array.isArray(parsed.subtopics) || parsed.subtopics.length === 0) {
      throw new Error('Invalid subtopics structure returned.');
    }

    // Convert into KnowledgeNode objects
    return parsed.subtopics.map((sub: any, idx: number) => {
      let childId = sub.id || `${parentNode.id}-sub-${Date.now()}-${idx}`;
      childId = childId.toLowerCase().replace(/[^a-z0-9-_]/g, '');
      if (currentNodes.some((existingNode) => existingNode.id === childId)) {
        childId = `${childId}-${Date.now()}-${idx}`;
      }

      // Spacing physics: concentric orbit lanes (base + index * space) ensuring no overlaps
      const radius =
        parentNode.type === 'black-hole'
          ? 16 + (existingNodesCount + idx) * 5.0
          : parentNode.type === 'star'
          ? 4.5 + (existingNodesCount + idx) * 2.0
          : 1.8 + (existingNodesCount + idx) * 1.0;

      const speed = 0.55 / Math.sqrt(radius);
      const tiltX = (idx % 2 === 0 ? 0.15 : -0.15) + (Math.random() - 0.5) * 0.05;
      const tiltZ = (idx % 2 === 1 ? 0.15 : -0.15) + (Math.random() - 0.5) * 0.05;
      const phase = (idx * (Math.PI * 2)) / 3 + 0.5;

      return {
        id: childId,
        name: sub.name,
        type: childType,
        visualType: sub.visualType || visualTypesForChild[0],
        parentId: parentNode.id,
        domainId: parentNode.domainId,
        summary: sub.summary,
        importance: parentNode.importance * 0.7,
        connections: [],
        tags: sub.tags || [],
        isCustom: true,
        orbitRadius: radius,
        orbitSpeed: speed,
        orbitInclination: [tiltX, tiltZ],
        orbitPhase: phase,
        color: parentNode.color,
      } as KnowledgeNode;
    });
  } catch (err) {
    console.error('[AI Service] Failed to generate subnodes, loading high-quality mock:', err);
    
    // Generate high-quality mock fallbacks
    const mocks = [
      { name: `${parentNode.name} Dynamics`, visual: visualTypesForChild[0], id: 'dyn' },
      { name: `Applied ${parentNode.name}`, visual: visualTypesForChild[1 % visualTypesForChild.length], id: 'app' },
      { name: `Advanced Theories`, visual: visualTypesForChild[2 % visualTypesForChild.length], id: 'adv' }
    ];

    return mocks.map((m, idx) => {
      const radius =
        parentNode.type === 'black-hole'
          ? 16 + (existingNodesCount + idx) * 5.0
          : parentNode.type === 'star'
          ? 4.5 + (existingNodesCount + idx) * 2.0
          : 1.8 + (existingNodesCount + idx) * 1.0;
      const speed = 0.55 / Math.sqrt(radius);
      return {
        id: `${parentNode.id}-${m.id}-${Date.now()}-${idx}`,
        name: m.name,
        type: childType,
        visualType: m.visual,
        parentId: parentNode.id,
        domainId: parentNode.domainId,
        summary: `A deeper exploratory branch of ${parentNode.name} detailing the theoretical models and advanced concepts within this space.`,
        importance: parentNode.importance * 0.7,
        connections: [],
        tags: ['exploratory', 'advanced', 'systems'],
        isCustom: true,
        orbitRadius: radius,
        orbitSpeed: speed,
        orbitInclination: [idx % 2 === 0 ? 0.15 : -0.15, idx % 2 === 1 ? 0.15 : -0.15],
        orbitPhase: (idx * Math.PI * 2) / 3,
        color: parentNode.color,
      } as KnowledgeNode;
    });
  }
}

/**
 * 3. Chat Explorer query
 */
export async function getAIChatResponse(
  userPrompt: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  currentNodeContext?: string
): Promise<string> {
  const contextText = currentNodeContext
    ? `The user is currently focused on the concept: "${currentNodeContext}". Keep your response relevant to this topic if they ask about it, otherwise converse naturally.`
    : '';

  const historyText = history
    .slice(-4)
    .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`)
    .join('\n');

  const prompt = `You are the Knowledge Galaxy AI Guide, a friendly, warm stellar navigator showing visitors around this 3D map.
${contextText}

Conversation history:
${historyText}

User's prompt: "${userPrompt}"

CRITICAL INSTRUCTIONS:
1. Speak in a natural, friendly, human voice. Strictly avoid generic AI boilerplate, excessive fluff, or introductory greetings like "Greetings, explorer!" or "Aha! You've traversed..." unless responding directly to a greeting.
2. Keep answers extremely CONCISE, ideally under 75-90 words.
3. If the user greets you (e.g. "hello", "hi", "hey"), respond with a simple 1-2 sentence warm welcoming response and invite them to click or explore nodes. Do not write a long structural guide or lists of facts.
4. Use markdown headers (## and ###) to organize and title your sections clearly.
5. Use bold text (**text**) for key terms to highlight important concepts.
6. Use simple list bullets for lists of facts or points.`;

  try {
    return await callLLM(prompt, false);
  } catch (err) {
    console.error('[AI Service] Chat failed, falling back:', err);
    return `### Connection Established (Backup Channel)
    
It seems my primary telepathic array is navigating a solar storm. Let me share a quick insight about your query:
    
Knowledge is inherently structured like a galaxy — a complex graph of interconnected ideas. Every topic you explore (like ${currentNodeContext || 'what you just asked'}) shares a deep conceptual bridge with other subjects. For example:
- **Computers and Philosophy**: Algorithms run on logic, which Cartesian philosophy explored centuries ago.
- **Physics and Art**: Curved space-geometry mirrors the linear perspectives that Renaissance artists discovered.
    
*Try selecting another star or clicking "Explore Deeper" to reveal orbiting child nodes.*`;
  }
}
