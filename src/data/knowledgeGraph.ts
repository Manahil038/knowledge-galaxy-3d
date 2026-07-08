import type { KnowledgeDomain, KnowledgeNode } from '../types/knowledge';

export const domains: KnowledgeDomain[] = [
  {
    id: 'computer-science',
    name: 'Logic & Math',
    description: 'Secrets of codes, mathematical rules, and step-by-step thinking.',
    color: '#3B82F6',
    glowColor: 'rgba(59, 130, 246, 0.3)',
    center: [-110, 5, -40],
    icon: 'cpu',
  },
  {
    id: 'space',
    name: 'Universe & Life',
    description: 'The physical world, from tiny atoms to massive stars and living ecosystems.',
    color: '#8B5CF6',
    glowColor: 'rgba(139, 92, 246, 0.3)',
    center: [110, 20, -100],
    icon: 'orbit',
  },
  {
    id: 'philosophy',
    name: 'Arts & Ideas',
    description: 'Human culture, creative expressions, historical stories, and big ideas.',
    color: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.3)',
    center: [0, -70, 90],
    icon: 'brain',
  },
];

export const knowledgeNodes: KnowledgeNode[] = [
  // ═══════════════════════════════════════════════
  // BLACK HOLES (Level 0 — Centers of Gravity)
  // ═══════════════════════════════════════════════
  {
    id: 'bh-formal',
    name: 'Logic & Math',
    type: 'black-hole',
    visualType: 'black-hole',
    domainId: 'computer-science',
    summary: 'This gravity core holds the rules of mathematics, logic, and computer coding that run our digital world.',
    importance: 1.0,
    connections: ['bh-natural', 'bh-humanities'],
    tags: ['abstract', 'logic', 'computation', 'math'],
    orbitRadius: 0,
    orbitSpeed: 0,
    orbitInclination: [0, 0],
    orbitPhase: 0,
    color: '#3B82F6',
  },
  {
    id: 'bh-natural',
    name: 'Universe & Life',
    type: 'black-hole',
    visualType: 'black-hole',
    domainId: 'space',
    summary: 'This gravity core explores the physical universe, from subatomic quantum particles to the biology of living organisms.',
    importance: 1.0,
    connections: ['bh-formal', 'bh-humanities'],
    tags: ['empirical', 'physics', 'biology', 'cosmos'],
    orbitRadius: 0,
    orbitSpeed: 0,
    orbitInclination: [0, 0],
    orbitPhase: 0,
    color: '#8B5CF6',
  },
  {
    id: 'bh-humanities',
    name: 'Arts & Ideas',
    type: 'black-hole',
    visualType: 'black-hole',
    domainId: 'philosophy',
    summary: 'This gravity core holds humanity\'s creative self-expression, historical stories, philosophy, and aesthetics.',
    importance: 1.0,
    connections: ['bh-formal', 'bh-natural'],
    tags: ['meaning', 'culture', 'philosophy', 'aesthetics'],
    orbitRadius: 0,
    orbitSpeed: 0,
    orbitInclination: [0, 0],
    orbitPhase: 0,
    color: '#F59E0B',
  },

  // ═══════════════════════════════════════════════
  // STARS (Level 1 — Orbiting the Black Holes)
  // ═══════════════════════════════════════════════
  
  // Orbiting Formal Sciences Black Hole (bh-formal)
  {
    id: 'star-mathematics',
    name: 'Mathematics',
    type: 'star',
    visualType: 'star-blue',
    parentId: 'bh-formal',
    domainId: 'computer-science',
    summary: 'The universal language of quantity, space, structure, and change. Mathematics provides the precise foundations for logic, physics, and computing.',
    importance: 0.9,
    connections: ['star-computer-science', 'star-physics'],
    tags: ['foundations', 'geometry', 'proofs', 'calculus'],
    orbitRadius: 28,
    orbitSpeed: 0.05,
    orbitInclination: [0.1, 0.2],
    orbitPhase: 0,
    color: '#60A5FA',
  },
  {
    id: 'star-computer-science',
    name: 'Computer Science',
    type: 'star',
    visualType: 'pulsar',
    parentId: 'bh-formal',
    domainId: 'computer-science',
    summary: 'The architectural science of information, algorithms, and automated reasoning. It transforms abstract logic into physical machines and intelligence.',
    importance: 0.9,
    connections: ['star-mathematics', 'star-philosophy'],
    tags: ['algorithms', 'compilers', 'systems', 'intelligence'],
    orbitRadius: 38,
    orbitSpeed: 0.035,
    orbitInclination: [-0.15, 0.1],
    orbitPhase: 2.1,
    color: '#3B82F6',
  },

  // Orbiting Natural Sciences Black Hole (bh-natural)
  {
    id: 'star-physics',
    name: 'Physics',
    type: 'star',
    visualType: 'pulsar',
    parentId: 'bh-natural',
    domainId: 'space',
    summary: 'The study of matter, energy, space, and time, seeking to understand the fundamental laws that govern the micro-quantum realm and the macro-cosmos.',
    importance: 0.9,
    connections: ['star-mathematics', 'star-biology'],
    tags: ['quantum', 'gravity', 'thermodynamics', 'relativity'],
    orbitRadius: 29,
    orbitSpeed: 0.045,
    orbitInclination: [0.2, -0.1],
    orbitPhase: 1.2,
    color: '#A78BFA',
  },
  {
    id: 'star-biology',
    name: 'Biology',
    type: 'star',
    visualType: 'star-yellow',
    parentId: 'bh-natural',
    domainId: 'space',
    summary: 'The study of life, organic structures, and complex evolutionary adaptations. It spans from molecular genetics to entire planetary ecosystems.',
    importance: 0.9,
    connections: ['star-physics', 'star-philosophy'],
    tags: ['life', 'evolution', 'genetics', 'ecology'],
    orbitRadius: 38,
    orbitSpeed: 0.03,
    orbitInclination: [-0.05, -0.2],
    orbitPhase: 4.5,
    color: '#10B981',
  },

  // Orbiting Humanities & Arts Black Hole (bh-humanities)
  {
    id: 'star-philosophy',
    name: 'Philosophy',
    type: 'star',
    visualType: 'white-dwarf',
    parentId: 'bh-humanities',
    domainId: 'philosophy',
    summary: 'The investigation of the nature of knowledge, reality, existence, and ethics. It builds the conceptual frameworks that guide human thought and behavior.',
    importance: 0.9,
    connections: ['star-computer-science', 'star-biology', 'star-history'],
    tags: ['ethics', 'truth', 'mind', 'existence'],
    orbitRadius: 28,
    orbitSpeed: 0.052,
    orbitInclination: [0.15, 0.15],
    orbitPhase: 3.1,
    color: '#FBBF24',
  },
  {
    id: 'star-history',
    name: 'History & Culture',
    type: 'star',
    visualType: 'star-yellow',
    parentId: 'bh-humanities',
    domainId: 'philosophy',
    summary: 'The collective story of human civilizations, technologies, and social systems. History tracks how ideas spark revolutions and shape modern society.',
    importance: 0.85,
    connections: ['star-philosophy', 'star-art-design'],
    tags: ['empires', 'revolutions', 'trade', 'societies'],
    orbitRadius: 37,
    orbitSpeed: 0.038,
    orbitInclination: [-0.1, -0.15],
    orbitPhase: 0.8,
    color: '#F59E0B',
  },
  {
    id: 'star-art-design',
    name: 'Art & Aesthetics',
    type: 'star',
    visualType: 'star-blue',
    parentId: 'bh-humanities',
    domainId: 'philosophy',
    summary: 'The creative expression of human emotion, ideas, and visual aesthetics. It explores the dialogue between form, function, and visual communication.',
    importance: 0.85,
    connections: ['star-history', 'star-computer-science'],
    tags: ['creativity', 'renaissance', 'modernism', 'media'],
    orbitRadius: 45,
    orbitSpeed: 0.028,
    orbitInclination: [0.05, 0.25],
    orbitPhase: 5.2,
    color: '#EC4899',
  },

  // Expanded Stars
  {
    id: 'star-statistics',
    name: 'Probability & Statistics',
    type: 'star',
    visualType: 'pulsar',
    parentId: 'bh-formal',
    domainId: 'computer-science',
    summary: 'The science of uncertainty, data analysis, and mathematical inference. It forms the foundation of modern data science, experimental research, and algorithms.',
    importance: 0.88,
    connections: ['star-mathematics', 'star-computer-science'],
    tags: ['probability', 'inference', 'data', 'distribution'],
    orbitRadius: 46,
    orbitSpeed: 0.024,
    orbitInclination: [0.2, 0.05],
    orbitPhase: 4.8,
    color: '#60A5FA',
  },
  {
    id: 'star-chemistry',
    name: 'Chemistry',
    type: 'star',
    visualType: 'star-blue',
    parentId: 'bh-natural',
    domainId: 'space',
    summary: 'The study of matter, chemical bonds, reactions, and synthesis. Chemistry forms the bridge between fundamental physics and complex living biology.',
    importance: 0.88,
    connections: ['star-physics', 'star-biology'],
    tags: ['molecules', 'bonds', 'reactions', 'elements'],
    orbitRadius: 45,
    orbitSpeed: 0.025,
    orbitInclination: [-0.1, 0.18],
    orbitPhase: 2.5,
    color: '#34D399',
  },
  {
    id: 'star-astronomy',
    name: 'Astronomy & Cosmology',
    type: 'star',
    visualType: 'pulsar',
    parentId: 'bh-natural',
    domainId: 'space',
    summary: 'The study of celestial bodies, space, and the origins of the universe. It tracks stellar life cycles, black holes, and the cosmic microwave background.',
    importance: 0.88,
    connections: ['star-physics', 'planet-relativity'],
    tags: ['space', 'cosmology', 'stars', 'galaxies'],
    orbitRadius: 52,
    orbitSpeed: 0.02,
    orbitInclination: [0.15, -0.15],
    orbitPhase: 5.6,
    color: '#818CF8',
  },
  {
    id: 'star-literature',
    name: 'Literature & Language',
    type: 'star',
    visualType: 'white-dwarf',
    parentId: 'bh-humanities',
    domainId: 'philosophy',
    summary: 'The study of texts, narratives, narratives, and creative writing. It captures human storytelling and language systems across centuries and civilizations.',
    importance: 0.86,
    connections: ['star-philosophy', 'star-history'],
    tags: ['narrative', 'linguistics', 'fiction', 'myth'],
    orbitRadius: 52,
    orbitSpeed: 0.022,
    orbitInclination: [-0.05, 0.25],
    orbitPhase: 1.8,
    color: '#FBBF24',
  },
  {
    id: 'star-music',
    name: 'Music & Performing Arts',
    type: 'star',
    visualType: 'star-yellow',
    parentId: 'bh-humanities',
    domainId: 'philosophy',
    summary: 'The study and creation of sound, rhythm, and stage performances. It translates abstract mathematical ratios and emotions into resonant soundwaves.',
    importance: 0.86,
    connections: ['star-art-design', 'star-mathematics'],
    tags: ['harmony', 'rhythm', 'theater', 'composition'],
    orbitRadius: 59,
    orbitSpeed: 0.018,
    orbitInclination: [0.12, 0.1],
    orbitPhase: 3.5,
    color: '#F59E0B',
  },

  // ── More Expanded Stars ──────────────────────────────────────────────────

  // Engineering & Technology (orbiting bh-formal)
  {
    id: 'star-engineering',
    name: 'Engineering & Technology',
    type: 'star',
    visualType: 'star-blue',
    parentId: 'bh-formal',
    domainId: 'computer-science',
    summary: 'The discipline of designing and building complex systems, machines, and infrastructure. Engineering transforms abstract scientific principles into real-world tools and civilization.',
    importance: 0.87,
    connections: ['star-mathematics', 'star-physics', 'star-computer-science'],
    tags: ['mechanics', 'circuits', 'structures', 'systems'],
    orbitRadius: 58,
    orbitSpeed: 0.016,
    orbitInclination: [-0.12, 0.18],
    orbitPhase: 2.2,
    color: '#38BDF8',
  },

  // Psychology (orbiting bh-humanities)
  {
    id: 'star-psychology',
    name: 'Psychology',
    type: 'star',
    visualType: 'white-dwarf',
    parentId: 'bh-humanities',
    domainId: 'philosophy',
    summary: 'The scientific study of the human mind, behavior, emotions, and cognition. Psychology bridges biology and philosophy to explain why humans think, feel, and act.',
    importance: 0.87,
    connections: ['star-biology', 'star-philosophy', 'star-art-design'],
    tags: ['cognition', 'behavior', 'emotion', 'therapy'],
    orbitRadius: 66,
    orbitSpeed: 0.015,
    orbitInclination: [0.08, -0.22],
    orbitPhase: 6.1,
    color: '#E879F9',
  },

  // Economics & Society (orbiting bh-humanities)
  {
    id: 'star-economics',
    name: 'Economics & Society',
    type: 'star',
    visualType: 'star-yellow',
    parentId: 'bh-humanities',
    domainId: 'philosophy',
    summary: 'The study of how individuals, markets, and institutions allocate scarce resources. Economics models human decision-making, trade, and the flows of wealth and power.',
    importance: 0.86,
    connections: ['star-history', 'star-mathematics', 'star-philosophy'],
    tags: ['markets', 'trade', 'incentives', 'macro'],
    orbitRadius: 74,
    orbitSpeed: 0.013,
    orbitInclination: [-0.08, 0.14],
    orbitPhase: 3.8,
    color: '#FBBF24',
  },

  // Neuroscience & Medicine (orbiting bh-natural)
  {
    id: 'star-neuroscience',
    name: 'Neuroscience & Medicine',
    type: 'star',
    visualType: 'pulsar',
    parentId: 'bh-natural',
    domainId: 'space',
    summary: 'The study of the brain, neural networks, and the biological mechanisms of thought, consciousness, and disease. It bridges physics, chemistry, and behavior.',
    importance: 0.87,
    connections: ['star-biology', 'star-psychology', 'star-chemistry'],
    tags: ['neurons', 'consciousness', 'disease', 'therapy'],
    orbitRadius: 60,
    orbitSpeed: 0.016,
    orbitInclination: [0.20, 0.10],
    orbitPhase: 1.5,
    color: '#F87171',
  },

  // ═══════════════════════════════════════════════
  // PLANETS (Level 2 — Orbiting the Stars)
  // ═══════════════════════════════════════════════

  // Orbiting star-mathematics
  {
    id: 'planet-algebra',
    name: 'Algebraic Structures',
    type: 'planet',
    visualType: 'rocky',
    parentId: 'star-mathematics',
    domainId: 'computer-science',
    summary: 'The study of mathematical symbols and the operational rules that govern them, generalising groups, rings, and fields.',
    importance: 0.7,
    connections: ['planet-geometry', 'planet-algorithms'],
    tags: ['groups', 'fields', 'matrices', 'equations'],
    orbitRadius: 4.5,
    orbitSpeed: 0.15,
    orbitInclination: [0.1, 0.1],
    orbitPhase: 0,
    color: '#93C5FD',
  },
  {
    id: 'planet-geometry',
    name: 'Geometry & Topology',
    type: 'planet',
    visualType: 'ocean',
    parentId: 'star-mathematics',
    domainId: 'computer-science',
    summary: 'The study of shape, size, relative position of figures, and properties of space that are preserved under continuous deformations.',
    importance: 0.7,
    connections: ['planet-algebra', 'planet-relativity'],
    tags: ['shapes', 'manifolds', 'topology', 'curvature'],
    orbitRadius: 6.5,
    orbitSpeed: 0.11,
    orbitInclination: [-0.1, 0.15],
    orbitPhase: 2.5,
    color: '#60A5FA',
  },

  // Orbiting star-computer-science
  {
    id: 'planet-algorithms',
    name: 'Algorithms',
    type: 'planet',
    visualType: 'volcanic',
    parentId: 'star-computer-science',
    domainId: 'computer-science',
    summary: 'Step-by-step procedures for computational problem-solving. They dictate the speed, efficiency, and resource consumption of digital processes.',
    importance: 0.75,
    connections: ['planet-algebra', 'planet-data-structures'],
    tags: ['graphs', 'sorting', 'complexity', 'dynamic-programming'],
    orbitRadius: 5.0,
    orbitSpeed: 0.14,
    orbitInclination: [0.15, -0.05],
    orbitPhase: 1.1,
    color: '#3B82F6',
  },
  {
    id: 'planet-data-structures',
    name: 'Data Structures',
    type: 'planet',
    visualType: 'gas-giant',
    parentId: 'star-computer-science',
    domainId: 'computer-science',
    summary: 'The organizations used to store and manipulate data. Trees, heaps, and graphs enable efficient query execution and storage algorithms.',
    importance: 0.7,
    connections: ['planet-algorithms'],
    tags: ['heaps', 'trees', 'hashing', 'linked-lists'],
    orbitRadius: 7.2,
    orbitSpeed: 0.1,
    orbitInclination: [-0.08, 0.12],
    orbitPhase: 3.8,
    color: '#2563EB',
  },

  // Orbiting star-physics
  {
    id: 'planet-relativity',
    name: 'General Relativity',
    type: 'planet',
    visualType: 'volcanic',
    parentId: 'star-physics',
    domainId: 'space',
    summary: 'Einstein\'s theory depicting gravity not as a force, but as the warping of spacetime curvature created by mass and energy.',
    importance: 0.75,
    connections: ['planet-geometry', 'planet-quantum'],
    tags: ['spacetime', 'lensing', 'black-holes', 'gravity'],
    orbitRadius: 4.8,
    orbitSpeed: 0.145,
    orbitInclination: [0.12, 0.08],
    orbitPhase: 1.8,
    color: '#C084FC',
  },
  {
    id: 'planet-quantum',
    name: 'Quantum Mechanics',
    type: 'planet',
    visualType: 'ocean',
    parentId: 'star-physics',
    domainId: 'space',
    summary: 'The physics of the subatomic scale where particles exist in superpositions, tunnel through solid barriers, and share instantaneous connections.',
    importance: 0.75,
    connections: ['planet-relativity'],
    tags: ['superposition', 'wave-function', 'entanglement', 'quarks'],
    orbitRadius: 6.8,
    orbitSpeed: 0.105,
    orbitInclination: [-0.15, -0.1],
    orbitPhase: 4.2,
    color: '#818CF8',
  },

  // Orbiting star-biology
  {
    id: 'planet-botany',
    name: 'Botany',
    type: 'planet',
    visualType: 'ocean',
    parentId: 'star-biology',
    domainId: 'space',
    summary: 'The study of plant life. Plants are the chemical factories of the Earth, transforming stellar photons into complex sugars that sustain life.',
    importance: 0.7,
    connections: ['planet-anatomy'],
    tags: ['photosynthesis', 'flora', 'hormones', 'cells'],
    orbitRadius: 5.2,
    orbitSpeed: 0.13,
    orbitInclination: [0.1, -0.15],
    orbitPhase: 0.5,
    color: '#34D399',
  },
  {
    id: 'planet-anatomy',
    name: 'Human Anatomy',
    type: 'planet',
    visualType: 'rocky',
    parentId: 'star-biology',
    domainId: 'space',
    summary: 'The structural mapping of the human body. From skeletal supports to neural signal networks, it shows how biology organizes complex locomotion.',
    importance: 0.7,
    connections: ['planet-botany'],
    tags: ['skeleton', 'nerves', 'circulation', 'tissues'],
    orbitRadius: 7.4,
    orbitSpeed: 0.095,
    orbitInclination: [-0.05, 0.18],
    orbitPhase: 2.9,
    color: '#10B981',
  },

  // Orbiting star-philosophy
  {
    id: 'planet-epistemology',
    name: 'Epistemology',
    type: 'planet',
    visualType: 'rocky',
    parentId: 'star-philosophy',
    domainId: 'philosophy',
    summary: 'The philosophy of knowledge. It investigates how we justify beliefs, what constitutes truth, and the structural limits of human understanding.',
    importance: 0.7,
    connections: ['planet-ethics', 'planet-quantum'],
    tags: ['justification', 'truth', 'rationalism', 'empiricism'],
    orbitRadius: 4.5,
    orbitSpeed: 0.155,
    orbitInclination: [0.1, 0.1],
    orbitPhase: 1.5,
    color: '#FCD34D',
  },
  {
    id: 'planet-ethics',
    name: 'Ethics & Morality',
    type: 'planet',
    visualType: 'gas-giant',
    parentId: 'star-philosophy',
    domainId: 'philosophy',
    summary: 'The systematic analysis of right, wrong, duty, and utility. It guides human governance, AI alignment, and personal values.',
    importance: 0.7,
    connections: ['planet-epistemology'],
    tags: ['utility', 'duty', 'virtue', 'justice'],
    orbitRadius: 6.6,
    orbitSpeed: 0.11,
    orbitInclination: [-0.12, 0.08],
    orbitPhase: 4.8,
    color: '#F59E0B',
  },

  // Orbiting star-history
  {
    id: 'planet-ancient-civ',
    name: 'Ancient Civilizations',
    type: 'planet',
    visualType: 'rocky',
    parentId: 'star-history',
    domainId: 'philosophy',
    summary: 'The rise of written law, agriculture, and monumental architecture in Mesopotamia, Egypt, and the Indus Valley.',
    importance: 0.7,
    connections: ['planet-revolutions'],
    tags: ['agriculture', 'cradle', 'hieroglyphs', 'empires'],
    orbitRadius: 4.8,
    orbitSpeed: 0.145,
    orbitInclination: [0.15, -0.05],
    orbitPhase: 0.2,
    color: '#D97706',
  },
  {
    id: 'planet-revolutions',
    name: 'Revolutions',
    type: 'planet',
    visualType: 'volcanic',
    parentId: 'star-history',
    domainId: 'philosophy',
    summary: 'Pivotal social and industrial upheavals (French, Industrial, Digital) that completely shattered and rebuilt civilizations and technology.',
    importance: 0.7,
    connections: ['planet-ancient-civ'],
    tags: ['industrial', 'political', 'steam', 'digital'],
    orbitRadius: 6.8,
    orbitSpeed: 0.105,
    orbitInclination: [-0.1, 0.15],
    orbitPhase: 3.3,
    color: '#EF4444',
  },

  // Orbiting star-art-design
  {
    id: 'planet-art-history',
    name: 'Art History',
    type: 'planet',
    visualType: 'ocean',
    parentId: 'star-art-design',
    domainId: 'philosophy',
    summary: 'The historical evolution of visual arts, exploring the movement from the Renaissance focus on depth to the abstract expressions of Modernism.',
    importance: 0.7,
    connections: ['planet-visual-design'],
    tags: ['renaissance', 'impressionism', 'modernism', 'perspective'],
    orbitRadius: 5.0,
    orbitSpeed: 0.14,
    orbitInclination: [0.05, 0.2],
    orbitPhase: 2.2,
    color: '#F472B6',
  },
  {
    id: 'planet-visual-design',
    name: 'Visual Design',
    type: 'planet',
    visualType: 'gas-giant',
    parentId: 'star-art-design',
    domainId: 'philosophy',
    summary: 'The practical grammar of visual aesthetics. It studies color relationships, typography systems, and the composition of interface designs.',
    importance: 0.7,
    connections: ['planet-art-history', 'planet-data-structures'],
    tags: ['typography', 'color-theory', 'layout', 'usability'],
    orbitRadius: 7.2,
    orbitSpeed: 0.1,
    orbitInclination: [-0.15, -0.05],
    orbitPhase: 5.0,
    color: '#EC4899',
  },

  // Expanded Planets
  {
    id: 'planet-probability',
    name: 'Probability Theory',
    type: 'planet',
    visualType: 'rocky',
    parentId: 'star-statistics',
    domainId: 'computer-science',
    summary: 'The study of random events, distributions, and sample spaces. It provides the exact mathematical framework to evaluate risk and uncertainty.',
    importance: 0.72,
    connections: ['planet-algebra'],
    tags: ['probability', 'random', 'variance', 'bayes'],
    orbitRadius: 5.0,
    orbitSpeed: 0.14,
    orbitInclination: [0.1, 0.1],
    orbitPhase: 1.5,
    color: '#93C5FD',
  },
  {
    id: 'planet-data-science',
    name: 'Data Science & Analytics',
    type: 'planet',
    visualType: 'gas-giant',
    parentId: 'star-statistics',
    domainId: 'computer-science',
    summary: 'The practical extraction of patterns from massive datasets. It combines statistical modeling with algorithms to drive predictive analytics.',
    importance: 0.74,
    connections: ['planet-algorithms'],
    tags: ['analytics', 'regression', 'clustering', 'big-data'],
    orbitRadius: 7.2,
    orbitSpeed: 0.105,
    orbitInclination: [-0.12, 0.08],
    orbitPhase: 4.2,
    color: '#60A5FA',
  },
  {
    id: 'planet-organic-chem',
    name: 'Organic Chemistry',
    type: 'planet',
    visualType: 'ocean',
    parentId: 'star-chemistry',
    domainId: 'space',
    summary: 'The chemistry of carbon compounds. It investigates the structures and synthesis of molecules that form the organic basis of all life.',
    importance: 0.72,
    connections: ['planet-botany'],
    tags: ['carbon', 'reaction', 'synthesis', 'polymers'],
    orbitRadius: 5.2,
    orbitSpeed: 0.135,
    orbitInclination: [0.15, -0.05],
    orbitPhase: 2.1,
    color: '#34D399',
  },
  {
    id: 'planet-materials',
    name: 'Material Science',
    type: 'planet',
    visualType: 'rocky',
    parentId: 'star-chemistry',
    domainId: 'space',
    summary: 'The engineering of solid materials on the atomic scale. It develops new alloys, semiconductors, and nanostructures.',
    importance: 0.7,
    connections: ['planet-quantum'],
    tags: ['crystals', 'alloys', 'nanotechnology', 'silicon'],
    orbitRadius: 7.4,
    orbitSpeed: 0.1,
    orbitInclination: [-0.08, 0.12],
    orbitPhase: 5.0,
    color: '#10B981',
  },
  {
    id: 'planet-astrophysics',
    name: 'Astrophysics',
    type: 'planet',
    visualType: 'volcanic',
    parentId: 'star-astronomy',
    domainId: 'space',
    summary: 'The physical laws governing stellar engines and deep-space objects, explaining nucleosynthesis, white dwarfs, and stellar death.',
    importance: 0.74,
    connections: ['planet-relativity'],
    tags: ['stars', 'gravity', 'thermodynamics', 'nucleosynthesis'],
    orbitRadius: 5.5,
    orbitSpeed: 0.125,
    orbitInclination: [0.08, 0.15],
    orbitPhase: 0.8,
    color: '#818CF8',
  },
  {
    id: 'planet-planetary-science',
    name: 'Planetary Systems',
    type: 'planet',
    visualType: 'gas-giant',
    parentId: 'star-astronomy',
    domainId: 'space',
    summary: 'The formation and dynamics of planets and planetary disks, exploring orbit stability, atmospheric chemistry, and exoplanet search.',
    importance: 0.72,
    connections: ['planet-botany'],
    tags: ['exoplanets', 'orbits', 'atmospheres', 'kepler'],
    orbitRadius: 7.6,
    orbitSpeed: 0.09,
    orbitInclination: [-0.15, -0.1],
    orbitPhase: 3.6,
    color: '#A78BFA',
  },
  {
    id: 'planet-linguistics',
    name: 'Linguistics & Semiotics',
    type: 'planet',
    visualType: 'rocky',
    parentId: 'star-literature',
    domainId: 'philosophy',
    summary: 'The structural science of language, examining syntax, phonology, and semantic symbols that govern human and machine grammar.',
    importance: 0.7,
    connections: ['planet-epistemology'],
    tags: ['syntax', 'grammar', 'phonetics', 'semantics'],
    orbitRadius: 5.0,
    orbitSpeed: 0.14,
    orbitInclination: [0.1, 0.1],
    orbitPhase: 1.2,
    color: '#FCD34D',
  },
  {
    id: 'planet-narratology',
    name: 'Narrative Structures',
    type: 'planet',
    visualType: 'ocean',
    parentId: 'star-literature',
    domainId: 'philosophy',
    summary: 'The structural study of plot, archetypes, and creative writing, revealing how myths build cultural foundations.',
    importance: 0.7,
    connections: ['planet-ancient-civ'],
    tags: ['storytelling', 'folklore', 'archetypes', 'genres'],
    orbitRadius: 7.0,
    orbitSpeed: 0.105,
    orbitInclination: [-0.08, 0.14],
    orbitPhase: 4.5,
    color: '#FBBF24',
  },
  {
    id: 'planet-music-theory',
    name: 'Music Theory',
    type: 'planet',
    visualType: 'gas-giant',
    parentId: 'star-music',
    domainId: 'philosophy',
    summary: 'The structural rules of sound, analyzing scales, chords, rhythms, and forms that convert sound into aesthetic harmony.',
    importance: 0.72,
    connections: ['planet-visual-design'],
    tags: ['intervals', 'harmony', 'counterpoint', 'scales'],
    orbitRadius: 5.4,
    orbitSpeed: 0.13,
    orbitInclination: [0.12, -0.1],
    orbitPhase: 2.8,
    color: '#F59E0B',
  },
  {
    id: 'planet-performing-arts',
    name: 'Theater & Performing Arts',
    type: 'planet',
    visualType: 'volcanic',
    parentId: 'star-music',
    domainId: 'philosophy',
    summary: 'The study of dramatic composition, stagecraft, acting, and opera as synthesis modes of literature, visuals, and music.',
    importance: 0.7,
    connections: ['planet-revolutions'],
    tags: ['drama', 'acting', 'opera', 'scenography'],
    orbitRadius: 7.5,
    orbitSpeed: 0.095,
    orbitInclination: [-0.1, 0.08],
    orbitPhase: 5.4,
    color: '#EF4444',
  },

  // ── Planets for new stars ───────────────────────────────────────────────

  // Orbiting star-engineering
  {
    id: 'planet-civil-engineering',
    name: 'Civil & Structural Engineering',
    type: 'planet',
    visualType: 'rocky',
    parentId: 'star-engineering',
    domainId: 'computer-science',
    summary: 'The design and construction of bridges, dams, skyscrapers, and infrastructure. It applies mechanics and materials science to build the physical backbone of civilization.',
    importance: 0.72,
    connections: ['planet-materials'],
    tags: ['bridges', 'concrete', 'steel', 'load'],
    orbitRadius: 5.2,
    orbitSpeed: 0.13,
    orbitInclination: [0.12, -0.08],
    orbitPhase: 0.6,
    color: '#38BDF8',
  },
  {
    id: 'planet-electrical-engineering',
    name: 'Electrical Engineering',
    type: 'planet',
    visualType: 'ice-giant',
    parentId: 'star-engineering',
    domainId: 'computer-science',
    summary: 'The engineering of electrical circuits, semiconductors, and electromagnetic systems. It powers everything from microchips to power grids and radio communication.',
    importance: 0.74,
    connections: ['planet-quantum', 'planet-algorithms'],
    tags: ['circuits', 'semiconductors', 'electromagnetics', 'signals'],
    orbitRadius: 7.4,
    orbitSpeed: 0.098,
    orbitInclination: [-0.10, 0.15],
    orbitPhase: 3.4,
    color: '#0EA5E9',
  },

  // Orbiting star-psychology
  {
    id: 'planet-cognitive-science',
    name: 'Cognitive Science',
    type: 'planet',
    visualType: 'ocean',
    parentId: 'star-psychology',
    domainId: 'philosophy',
    summary: 'The interdisciplinary study of mind and intelligence, spanning attention, memory, learning, and artificial intelligence models of thought.',
    importance: 0.72,
    connections: ['planet-epistemology', 'planet-algorithms'],
    tags: ['attention', 'memory', 'perception', 'AI'],
    orbitRadius: 5.0,
    orbitSpeed: 0.135,
    orbitInclination: [0.10, 0.10],
    orbitPhase: 1.4,
    color: '#D946EF',
  },
  {
    id: 'planet-social-psychology',
    name: 'Social Psychology',
    type: 'planet',
    visualType: 'gas-giant',
    parentId: 'star-psychology',
    domainId: 'philosophy',
    summary: 'How people influence each other in group settings — studying conformity, persuasion, bias, identity, and intergroup conflict.',
    importance: 0.70,
    connections: ['planet-ethics', 'planet-ancient-civ'],
    tags: ['conformity', 'persuasion', 'identity', 'groups'],
    orbitRadius: 7.2,
    orbitSpeed: 0.100,
    orbitInclination: [-0.12, -0.08],
    orbitPhase: 4.9,
    color: '#C026D3',
  },

  // Orbiting star-economics
  {
    id: 'planet-macroeconomics',
    name: 'Macroeconomics',
    type: 'planet',
    visualType: 'gas-giant',
    parentId: 'star-economics',
    domainId: 'philosophy',
    summary: 'The study of economy-wide phenomena: inflation, unemployment, GDP, monetary policy, and the business cycle. It informs national and global financial policy.',
    importance: 0.72,
    connections: ['planet-probability'],
    tags: ['GDP', 'inflation', 'monetary', 'Keynesian'],
    orbitRadius: 5.5,
    orbitSpeed: 0.125,
    orbitInclination: [0.08, 0.12],
    orbitPhase: 2.8,
    color: '#F59E0B',
  },
  {
    id: 'planet-game-theory',
    name: 'Game Theory',
    type: 'planet',
    visualType: 'volcanic',
    parentId: 'star-economics',
    domainId: 'philosophy',
    summary: 'The mathematical study of strategic interaction between rational agents. Nash equilibria and prisoner dilemmas illuminate conflict, cooperation, and evolution.',
    importance: 0.72,
    connections: ['planet-algorithms', 'planet-epistemology'],
    tags: ['Nash', 'strategy', 'equilibrium', 'cooperation'],
    orbitRadius: 7.6,
    orbitSpeed: 0.093,
    orbitInclination: [-0.10, 0.08],
    orbitPhase: 5.8,
    color: '#D97706',
  },

  // Orbiting star-neuroscience
  {
    id: 'planet-neuroplasticity',
    name: 'Neuroplasticity',
    type: 'planet',
    visualType: 'ocean',
    parentId: 'star-neuroscience',
    domainId: 'space',
    summary: 'The brain\'s remarkable ability to reorganize itself by forming new neural connections throughout life, enabling learning, memory, and recovery from injury.',
    importance: 0.72,
    connections: ['planet-cognitive-science', 'planet-anatomy'],
    tags: ['learning', 'synapses', 'recovery', 'adaptation'],
    orbitRadius: 5.2,
    orbitSpeed: 0.130,
    orbitInclination: [0.14, -0.06],
    orbitPhase: 0.9,
    color: '#FB7185',
  },
  {
    id: 'planet-genomics',
    name: 'Genomics & Genetics',
    type: 'planet',
    visualType: 'ice-giant',
    parentId: 'star-neuroscience',
    domainId: 'space',
    summary: 'The study of the complete genetic blueprint of organisms. Genomics decodes hereditary information, disease risks, and evolutionary lineages written in DNA.',
    importance: 0.74,
    connections: ['planet-botany', 'planet-organic-chem'],
    tags: ['DNA', 'CRISPR', 'inheritance', 'sequencing'],
    orbitRadius: 7.5,
    orbitSpeed: 0.095,
    orbitInclination: [-0.16, 0.12],
    orbitPhase: 3.7,
    color: '#E11D48',
  },

  // ═══════════════════════════════════════════════
  // MOONS (Level 3 — Orbiting the Planets)
  // ═══════════════════════════════════════════════

  // Orbiting planet-algebra
  {
    id: 'moon-linear-algebra',
    name: 'Linear Algebra',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-algebra',
    domainId: 'computer-science',
    summary: 'The mathematics of vector spaces, matrices, and transformations. It is the fundamental numerical engine behind 3D graphics and deep learning.',
    importance: 0.5,
    connections: [],
    tags: ['vectors', 'matrices', 'eigenvalues', 'tensors'],
    orbitRadius: 1.8,
    orbitSpeed: 0.45,
    orbitInclination: [0.05, 0.05],
    orbitPhase: 0,
    color: '#93C5FD',
  },
  {
    id: 'moon-group-theory',
    name: 'Group Theory',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-algebra',
    domainId: 'computer-science',
    summary: 'The study of groups, representing algebraic structures of symmetry. It helps solve Rubik\'s Cubes and describes subatomic particle spin patterns.',
    importance: 0.45,
    connections: [],
    tags: ['symmetry', 'permutation', 'isomorphism', 'galois'],
    orbitRadius: 2.8,
    orbitSpeed: 0.35,
    orbitInclination: [-0.05, 0.08],
    orbitPhase: Math.PI,
    color: '#A5B4FC',
  },

  // Orbiting planet-geometry
  {
    id: 'moon-euclidean',
    name: 'Euclidean Geometry',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-geometry',
    domainId: 'computer-science',
    summary: 'The classic study of flat planes and geometric shapes, formalized by Euclid on simple axioms.',
    importance: 0.5,
    connections: [],
    tags: ['axioms', 'proofs', 'congruence', 'polygons'],
    orbitRadius: 1.8,
    orbitSpeed: 0.42,
    orbitInclination: [0.08, -0.05],
    orbitPhase: 1.2,
    color: '#60A5FA',
  },
  {
    id: 'moon-topology',
    name: 'Topology',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-geometry',
    domainId: 'computer-science',
    summary: '"Rubber-sheet geometry". It studies properties of geometric objects that remain invariant when stretched, twisted, or crumpled without tearing.',
    importance: 0.5,
    connections: [],
    tags: ['manifolds', 'continuity', 'genus', 'homology'],
    orbitRadius: 2.8,
    orbitSpeed: 0.32,
    orbitInclination: [-0.08, 0.1],
    orbitPhase: 4.0,
    color: '#38BDF8',
  },

  // Orbiting planet-algorithms
  {
    id: 'moon-graph-alg',
    name: 'Graph Algorithms',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-algorithms',
    domainId: 'computer-science',
    summary: 'Operations on graph data structures, like pathfinding (Dijkstra\'s) and tree search, mapping networks and routes.',
    importance: 0.5,
    connections: [],
    tags: ['Dijkstra', 'BFS', 'DFS', 'trees'],
    orbitRadius: 1.8,
    orbitSpeed: 0.43,
    orbitInclination: [0.1, 0.02],
    orbitPhase: 2.0,
    color: '#93C5FD',
  },
  {
    id: 'moon-dynamic-prog',
    name: 'Dynamic Programming',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-algorithms',
    domainId: 'computer-science',
    summary: 'An optimization technique breaking complex recursive problems into simpler overlapping subproblems, memoizing their results.',
    importance: 0.5,
    connections: [],
    tags: ['recursion', 'memoization', 'optimization', 'fibonacci'],
    orbitRadius: 2.8,
    orbitSpeed: 0.33,
    orbitInclination: [-0.1, -0.05],
    orbitPhase: 5.1,
    color: '#60A5FA',
  },

  // Orbiting planet-data-structures
  {
    id: 'moon-hashing',
    name: 'Hash Tables',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-data-structures',
    domainId: 'computer-science',
    summary: 'Structures mapping key inputs to array buckets using hashing functions, offering instant average lookup times.',
    importance: 0.48,
    connections: [],
    tags: ['keys', 'collisions', 'arrays', 'complexity'],
    orbitRadius: 1.8,
    orbitSpeed: 0.41,
    orbitInclination: [0.05, 0.1],
    orbitPhase: 0.8,
    color: '#3B82F6',
  },
  {
    id: 'moon-btrees',
    name: 'B-Trees',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-data-structures',
    domainId: 'computer-science',
    summary: 'Self-balancing search trees optimized for storage devices like SSDs and relational database indexes.',
    importance: 0.48,
    connections: [],
    tags: ['indexing', 'disks', 'balancing', 'nodes'],
    orbitRadius: 2.8,
    orbitSpeed: 0.31,
    orbitInclination: [-0.05, -0.1],
    orbitPhase: 3.5,
    color: '#1D4ED8',
  },

  // Orbiting planet-relativity
  {
    id: 'moon-time-dilation',
    name: 'Time Dilation',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-relativity',
    domainId: 'space',
    summary: 'The stretching of time. Time moves slower relative to an observer moving extremely fast or resting near deep gravitational mass.',
    importance: 0.5,
    connections: [],
    tags: ['Einstein', 'velocity', 'gravity', 'observers'],
    orbitRadius: 1.8,
    orbitSpeed: 0.45,
    orbitInclination: [0.08, 0.08],
    orbitPhase: 1.5,
    color: '#C084FC',
  },
  {
    id: 'moon-spacetime-curvature',
    name: 'Spacetime Curvature',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-relativity',
    domainId: 'space',
    summary: 'The physical bending of the coordinates of space and time around mass, bending passing starlight (gravitational lensing).',
    importance: 0.5,
    connections: [],
    tags: ['spacetime', 'lensing', 'mass', 'geodesic'],
    orbitRadius: 2.8,
    orbitSpeed: 0.35,
    orbitInclination: [-0.08, -0.05],
    orbitPhase: 4.8,
    color: '#A78BFA',
  },

  // Orbiting planet-quantum
  {
    id: 'moon-superposition',
    name: 'Superposition',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-quantum',
    domainId: 'space',
    summary: 'The quantum state of existing in multiple potential configurations simultaneously until collapsed by measurement.',
    importance: 0.52,
    connections: [],
    tags: ['Schrodinger', 'measurement', 'wavefunction', 'spin'],
    orbitRadius: 1.8,
    orbitSpeed: 0.43,
    orbitInclination: [0.12, 0.04],
    orbitPhase: 2.2,
    color: '#818CF8',
  },
  {
    id: 'moon-entanglement',
    name: 'Quantum Entanglement',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-quantum',
    domainId: 'space',
    summary: '"Spooky action at a distance". Entangled subatomic particles share unified states instantly, regardless of physical separation distance.',
    importance: 0.52,
    connections: [],
    tags: ['Einstein', 'Bell', 'correlation', 'spin'],
    orbitRadius: 2.8,
    orbitSpeed: 0.33,
    orbitInclination: [-0.12, -0.04],
    orbitPhase: 5.5,
    color: '#6366F1',
  },

  // Orbiting planet-botany
  {
    id: 'moon-photosynthesis',
    name: 'Photosynthesis',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-botany',
    domainId: 'space',
    summary: 'The chemical reaction where plant chlorophyll binds solar photons to split water, yielding glucose energy and releasing oxygen.',
    importance: 0.5,
    connections: [],
    tags: ['chloroplast', 'glucose', 'photons', 'carbon'],
    orbitRadius: 1.8,
    orbitSpeed: 0.45,
    orbitInclination: [0.06, -0.08],
    orbitPhase: 0.9,
    color: '#34D399',
  },
  {
    id: 'moon-plant-hormones',
    name: 'Plant Hormones',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-botany',
    domainId: 'space',
    summary: 'Chemical messengers (like auxins and gibberellins) regulating cellular growth, fruit ripening, and plant direction bending towards sunlight.',
    importance: 0.45,
    connections: [],
    tags: ['auxin', 'growth', 'tropism', 'ripening'],
    orbitRadius: 2.8,
    orbitSpeed: 0.35,
    orbitInclination: [-0.06, 0.08],
    orbitPhase: 4.2,
    color: '#10B981',
  },

  // Orbiting planet-anatomy
  {
    id: 'moon-skeletal-system',
    name: 'Skeletal System',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-anatomy',
    domainId: 'space',
    summary: 'The rigid framework of bones and joints protecting vital organs and serving as mechanical levers for muscles.',
    importance: 0.48,
    connections: [],
    tags: ['bones', 'joints', 'calcium', 'locomotion'],
    orbitRadius: 1.8,
    orbitSpeed: 0.41,
    orbitInclination: [0.08, 0.05],
    orbitPhase: 1.8,
    color: '#34D399',
  },
  {
    id: 'moon-nervous-system',
    name: 'Nervous System',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-anatomy',
    domainId: 'space',
    summary: 'The sensory network. Neurons fire electrical synapses to transmit sensory information to the brain and coordinate motor actions.',
    importance: 0.5,
    connections: [],
    tags: ['brain', 'neurons', 'synapse', 'spine'],
    orbitRadius: 2.8,
    orbitSpeed: 0.31,
    orbitInclination: [-0.08, -0.05],
    orbitPhase: 4.9,
    color: '#059669',
  },

  // Orbiting planet-epistemology
  {
    id: 'moon-rationalism',
    name: 'Rationalism',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-epistemology',
    domainId: 'philosophy',
    summary: 'The epistemological belief that reason and logical deduction, rather than sensory experience, are the primary sources of knowledge.',
    importance: 0.48,
    connections: [],
    tags: ['reason', 'deduction', 'Descartes', 'apriori'],
    orbitRadius: 1.8,
    orbitSpeed: 0.46,
    orbitInclination: [0.05, -0.05],
    orbitPhase: 0,
    color: '#FCD34D',
  },
  {
    id: 'moon-empiricism',
    name: 'Empiricism',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-epistemology',
    domainId: 'philosophy',
    summary: 'The philosophical view that knowledge originates primarily in sensory perception and observable experiments.',
    importance: 0.48,
    connections: [],
    tags: ['experience', 'observation', 'Locke', 'aposteriori'],
    orbitRadius: 2.8,
    orbitSpeed: 0.36,
    orbitInclination: [-0.05, 0.05],
    orbitPhase: Math.PI,
    color: '#F59E0B',
  },

  // Orbiting planet-ethics
  {
    id: 'moon-utilitarianism',
    name: 'Utilitarianism',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-ethics',
    domainId: 'philosophy',
    summary: 'The consequentialist theory that actions are morally right if they maximize overall happiness or utility for the greatest number.',
    importance: 0.46,
    connections: [],
    tags: ['consequences', 'Bentham', 'Mill', 'utility'],
    orbitRadius: 1.8,
    orbitSpeed: 0.42,
    orbitInclination: [0.08, 0.02],
    orbitPhase: 1.5,
    color: '#FCD34D',
  },
  {
    id: 'moon-deontology',
    name: 'Deontology',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-ethics',
    domainId: 'philosophy',
    summary: 'The duty-based ethics of Kant, asserting that actions are intrinsically right or wrong based on rules, regardless of consequences.',
    importance: 0.46,
    connections: [],
    tags: ['duty', 'rules', 'Kant', 'categorical-imperative'],
    orbitRadius: 2.8,
    orbitSpeed: 0.32,
    orbitInclination: [-0.08, -0.02],
    orbitPhase: 4.7,
    color: '#D97706',
  },

  // Orbiting planet-ancient-civ
  {
    id: 'moon-mesopotamia',
    name: 'Mesopotamia',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-ancient-civ',
    domainId: 'philosophy',
    summary: 'The ancient valley of the Tigris and Euphrates, birthing writing (cuneiform) and the Code of Hammurabi.',
    importance: 0.48,
    connections: [],
    tags: ['cuneiform', 'Hammurabi', 'Sumer', 'agriculture'],
    orbitRadius: 1.8,
    orbitSpeed: 0.45,
    orbitInclination: [0.06, 0.06],
    orbitPhase: 0.5,
    color: '#F59E0B',
  },
  {
    id: 'moon-egypt',
    name: 'Ancient Egypt',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-ancient-civ',
    domainId: 'philosophy',
    summary: 'The Nile civilization ruled by Pharoahs, leaving massive monuments, hieroglyphic writing, and complex astronomical calendars.',
    importance: 0.48,
    connections: [],
    tags: ['Nile', 'pharaohs', 'pyramids', 'hieroglyphs'],
    orbitRadius: 2.8,
    orbitSpeed: 0.35,
    orbitInclination: [-0.06, -0.06],
    orbitPhase: 3.8,
    color: '#B45309',
  },

  // Orbiting planet-revolutions
  {
    id: 'moon-industrial',
    name: 'Industrial Revolution',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-revolutions',
    domainId: 'philosophy',
    summary: 'The shift to coal, steam-powered factories, and railways in the 18th-19th centuries, automating production.',
    importance: 0.48,
    connections: [],
    tags: ['steam', 'factories', 'coal', 'urbanization'],
    orbitRadius: 1.8,
    orbitSpeed: 0.43,
    orbitInclination: [0.1, -0.05],
    orbitPhase: 1.8,
    color: '#EF4444',
  },
  {
    id: 'moon-digital',
    name: 'Digital Revolution',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-revolutions',
    domainId: 'philosophy',
    summary: 'The late-20th-century shift from analog tech to silicon microchips, computers, and the global internet.',
    importance: 0.5,
    connections: [],
    tags: ['transistors', 'internet', 'computers', 'information'],
    orbitRadius: 2.8,
    orbitSpeed: 0.33,
    orbitInclination: [-0.1, 0.05],
    orbitPhase: 5.0,
    color: '#F87171',
  },

  // Orbiting planet-art-history
  {
    id: 'moon-renaissance',
    name: 'The Renaissance',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-art-history',
    domainId: 'philosophy',
    summary: 'The 14th-17th century rebirth of humanist values, perspective geometry, and artistic realism in Italy.',
    importance: 0.5,
    connections: [],
    tags: ['Florence', 'perspective', 'Leonardo', 'Michelangelo'],
    orbitRadius: 1.8,
    orbitSpeed: 0.45,
    orbitInclination: [0.04, 0.08],
    orbitPhase: 1.2,
    color: '#F472B6',
  },
  {
    id: 'moon-modernism',
    name: 'Modernism',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-art-history',
    domainId: 'philosophy',
    summary: 'The late 19th-20th century break from representational realism into Cubism, abstraction, and surrealism.',
    importance: 0.48,
    connections: [],
    tags: ['Picasso', 'abstraction', 'surrealism', 'avantgarde'],
    orbitRadius: 2.8,
    orbitSpeed: 0.35,
    orbitInclination: [-0.04, -0.08],
    orbitPhase: 4.4,
    color: '#EC4899',
  },

  // Orbiting planet-visual-design
  {
    id: 'moon-color-theory',
    name: 'Color Theory',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-visual-design',
    domainId: 'philosophy',
    summary: 'The science of color relationships and perception. It outlines complementary, analogous, and emotional palettes.',
    importance: 0.45,
    connections: [],
    tags: ['rgb', 'hsl', 'complementary', 'contrast'],
    orbitRadius: 1.8,
    orbitSpeed: 0.43,
    orbitInclination: [0.08, -0.04],
    orbitPhase: 2.1,
    color: '#F472B6',
  },
  {
    id: 'moon-typography',
    name: 'Typography',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-visual-design',
    domainId: 'philosophy',
    summary: 'The structural design of letterforms and hierarchy. Font weights, line-heights, and kerning guide reader attention.',
    importance: 0.45,
    connections: [],
    tags: ['serif', 'sans-serif', 'hierarchy', 'kerning'],
    orbitRadius: 2.8,
    orbitSpeed: 0.33,
    orbitInclination: [-0.08, 0.04],
    orbitPhase: 5.3,
    color: '#F43F5E',
  },
  {
    id: 'moon-bayes',
    name: 'Bayesian Probability',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-probability',
    domainId: 'computer-science',
    summary: 'The mathematical formulation of updating beliefs in light of new evidence, critical for statistical inference and AI decision networks.',
    importance: 0.46,
    connections: ['planet-epistemology'],
    tags: ['prior', 'posterior', 'evidence', 'update'],
    orbitRadius: 1.6,
    orbitSpeed: 0.44,
    orbitInclination: [0.08, -0.06],
    orbitPhase: 1.1,
    color: '#93C5FD',
  },
  {
    id: 'moon-hypothesis',
    name: 'Hypothesis Testing',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-data-science',
    domainId: 'computer-science',
    summary: 'The formal method of testing claims using experimental samples, calculating p-values to determine statistical significance.',
    importance: 0.44,
    connections: [],
    tags: ['p-value', 'null-hypothesis', 'testing', 'error'],
    orbitRadius: 1.8,
    orbitSpeed: 0.38,
    orbitInclination: [-0.05, 0.1],
    orbitPhase: 4.6,
    color: '#60A5FA',
  },
  {
    id: 'moon-periodic-table',
    name: 'The Periodic Table',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-materials',
    domainId: 'space',
    summary: 'The structural taxonomy of chemical elements sorted by atomic number, showing valence patterns that dictate atomic bonding.',
    importance: 0.46,
    connections: [],
    tags: ['elements', 'atoms', 'electrons', 'periods'],
    orbitRadius: 1.6,
    orbitSpeed: 0.42,
    orbitInclination: [0.1, 0.05],
    orbitPhase: 2.2,
    color: '#10B981',
  },
  {
    id: 'moon-stellar-evolution',
    name: 'Stellar Evolution',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-astrophysics',
    domainId: 'space',
    summary: 'The life cycle of stars, tracking fusion stages from nebular birth to supernova collapses and compact remnants.',
    importance: 0.46,
    connections: [],
    tags: ['supernova', 'fusion', 'collapse', 'remnant'],
    orbitRadius: 1.7,
    orbitSpeed: 0.4,
    orbitInclination: [-0.1, 0.08],
    orbitPhase: 3.1,
    color: '#818CF8',
  },
  {
    id: 'moon-exoplanets',
    name: 'Exoplanets & Astrobiology',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-planetary-science',
    domainId: 'space',
    summary: 'The search for planets outside our solar system, evaluating transit data and atmospheric spectra for biological markers.',
    importance: 0.44,
    connections: [],
    tags: ['exoplanet', 'astrobiology', 'transit', 'biosignatures'],
    orbitRadius: 1.9,
    orbitSpeed: 0.36,
    orbitInclination: [0.06, -0.12],
    orbitPhase: 0.5,
    color: '#A78BFA',
  },
  {
    id: 'moon-mythology',
    name: 'Comparative Mythology',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-narratology',
    domainId: 'philosophy',
    summary: 'The study of shared narrative themes, hero structures, and archetypes across separated ancient cultures.',
    importance: 0.46,
    connections: ['planet-ancient-civ'],
    tags: ['myth', 'monomyth', 'archetypes', 'legends'],
    orbitRadius: 1.6,
    orbitSpeed: 0.45,
    orbitInclination: [0.1, -0.05],
    orbitPhase: 1.8,
    color: '#FBBF24',
  },
  {
    id: 'moon-acoustics',
    name: 'Acoustics & Resonance',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-music-theory',
    domainId: 'philosophy',
    summary: 'The physics of sound wave propagation and resonant modes, showing how physical vibrating columns create harmonic notes.',
    importance: 0.46,
    connections: ['planet-quantum'],
    tags: ['frequency', 'timbre', 'amplitude', 'waves'],
    orbitRadius: 1.6,
    orbitSpeed: 0.43,
    orbitInclination: [-0.12, 0.06],
    orbitPhase: 3.5,
    color: '#F59E0B',
  },

  // ── Moons for new planets ───────────────────────────────────────────────

  // Orbiting planet-civil-engineering
  {
    id: 'moon-structural-mechanics',
    name: 'Structural Mechanics',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-civil-engineering',
    domainId: 'computer-science',
    summary: 'The mathematical analysis of how forces flow through beams, arches, and trusses, determining load capacity and failure points in engineering structures.',
    importance: 0.46,
    connections: [],
    tags: ['stress', 'strain', 'beams', 'trusses'],
    orbitRadius: 1.7,
    orbitSpeed: 0.42,
    orbitInclination: [0.08, 0.04],
    orbitPhase: 0.4,
    color: '#38BDF8',
  },
  {
    id: 'moon-robotics',
    name: 'Robotics & Automation',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-civil-engineering',
    domainId: 'computer-science',
    summary: 'Programmable machines that perform autonomous tasks, from precision manufacturing arms to planetary exploration rovers.',
    importance: 0.48,
    connections: ['planet-algorithms'],
    tags: ['actuators', 'sensors', 'autonomous', 'kinematics'],
    orbitRadius: 2.8,
    orbitSpeed: 0.32,
    orbitInclination: [-0.08, 0.10],
    orbitPhase: 3.6,
    color: '#0EA5E9',
  },

  // Orbiting planet-electrical-engineering
  {
    id: 'moon-semiconductors',
    name: 'Semiconductor Physics',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-electrical-engineering',
    domainId: 'computer-science',
    summary: 'The quantum physics of silicon and compound semiconductor materials that enable transistors, diodes, and all modern microelectronics.',
    importance: 0.46,
    connections: ['planet-quantum'],
    tags: ['silicon', 'dopants', 'transistor', 'band-gap'],
    orbitRadius: 1.8,
    orbitSpeed: 0.40,
    orbitInclination: [0.10, -0.06],
    orbitPhase: 1.6,
    color: '#7DD3FC',
  },

  // Orbiting planet-cognitive-science
  {
    id: 'moon-unconscious-mind',
    name: 'The Unconscious Mind',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-cognitive-science',
    domainId: 'philosophy',
    summary: 'The vast non-conscious layer of processing — implicit memory, emotional priming, and automatic behavior — that shapes most human thought.',
    importance: 0.46,
    connections: [],
    tags: ['implicit', 'priming', 'Freud', 'automaticity'],
    orbitRadius: 1.6,
    orbitSpeed: 0.44,
    orbitInclination: [0.08, 0.04],
    orbitPhase: 2.3,
    color: '#D946EF',
  },

  // Orbiting planet-social-psychology
  {
    id: 'moon-cognitive-bias',
    name: 'Cognitive Biases',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-social-psychology',
    domainId: 'philosophy',
    summary: 'Systematic patterns of deviation from rational judgment — confirmation bias, availability heuristic, and anchoring — that shape everyday decisions.',
    importance: 0.46,
    connections: [],
    tags: ['bias', 'heuristic', 'Kahneman', 'anchoring'],
    orbitRadius: 1.8,
    orbitSpeed: 0.38,
    orbitInclination: [-0.06, 0.10],
    orbitPhase: 5.1,
    color: '#A855F7',
  },

  // Orbiting planet-macroeconomics
  {
    id: 'moon-behavioral-economics',
    name: 'Behavioral Economics',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-macroeconomics',
    domainId: 'philosophy',
    summary: 'The fusion of psychology and economics that shows how cognitive biases cause irrational market behavior, informing nudge policy and financial design.',
    importance: 0.46,
    connections: ['planet-cognitive-science'],
    tags: ['nudge', 'irrationality', 'Thaler', 'prospect-theory'],
    orbitRadius: 1.7,
    orbitSpeed: 0.41,
    orbitInclination: [0.06, 0.06],
    orbitPhase: 2.0,
    color: '#FBBF24',
  },

  // Orbiting planet-game-theory
  {
    id: 'moon-evolutionary-game',
    name: 'Evolutionary Game Theory',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-game-theory',
    domainId: 'philosophy',
    summary: 'Applies game-theoretic strategies to biological evolution, explaining how cooperation, altruism, and aggression emerge from competitive selection pressures.',
    importance: 0.44,
    connections: [],
    tags: ['selection', 'ESS', 'cooperation', 'Dawkins'],
    orbitRadius: 2.0,
    orbitSpeed: 0.35,
    orbitInclination: [-0.08, -0.06],
    orbitPhase: 4.2,
    color: '#D97706',
  },

  // Orbiting planet-neuroplasticity
  {
    id: 'moon-memory-systems',
    name: 'Memory Systems',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-neuroplasticity',
    domainId: 'space',
    summary: 'How the brain encodes, stores, and retrieves information through hippocampal consolidation and distributed cortical networks for short and long-term memory.',
    importance: 0.46,
    connections: [],
    tags: ['hippocampus', 'recall', 'encoding', 'LTP'],
    orbitRadius: 1.7,
    orbitSpeed: 0.43,
    orbitInclination: [0.10, -0.05],
    orbitPhase: 1.0,
    color: '#FDA4AF',
  },

  // Orbiting planet-genomics
  {
    id: 'moon-crispr',
    name: 'CRISPR & Gene Editing',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-genomics',
    domainId: 'space',
    summary: 'Precision molecular scissors that cut and edit specific DNA sequences, enabling treatment of genetic disease and programmable synthetic biology.',
    importance: 0.48,
    connections: [],
    tags: ['Cas9', 'gene-therapy', 'editing', 'hereditary'],
    orbitRadius: 1.8,
    orbitSpeed: 0.40,
    orbitInclination: [-0.12, 0.08],
    orbitPhase: 4.0,
    color: '#F43F5E',
  },
  {
    id: 'moon-geotechnical',
    name: 'Geotechnical Engineering',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-civil-engineering',
    domainId: 'computer-science',
    summary: 'The branch of civil engineering concerned with the engineering behavior of earth materials. It uses soil and rock mechanics to design foundations, retaining walls, and tunnels.',
    importance: 0.44,
    connections: [],
    tags: ['soil', 'foundations', 'geology', 'mechanics'],
    orbitRadius: 2.7,
    orbitSpeed: 0.34,
    orbitInclination: [-0.08, 0.06],
    orbitPhase: 2.1,
    color: '#0284C7',
  },
  {
    id: 'moon-signals',
    name: 'Signals & Systems',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-electrical-engineering',
    domainId: 'computer-science',
    summary: 'The mathematical analysis of continuous and discrete signals and their modification by hardware systems. It deals with Fourier transforms, filtering, and system stability.',
    importance: 0.45,
    connections: ['planet-algorithms'],
    tags: ['fourier', 'filtering', 'systems', 'frequency'],
    orbitRadius: 2.7,
    orbitSpeed: 0.33,
    orbitInclination: [0.08, -0.10],
    orbitPhase: 4.8,
    color: '#38BDF8',
  },
  {
    id: 'moon-group-dynamics',
    name: 'Group Dynamics',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-social-psychology',
    domainId: 'philosophy',
    summary: 'The study of forces operating within groups, including leadership structures, communication patterns, and how individuals adapt behavior to group norms.',
    importance: 0.45,
    connections: [],
    tags: ['leadership', 'groups', 'influence', 'cohesion'],
    orbitRadius: 2.6,
    orbitSpeed: 0.36,
    orbitInclination: [0.06, 0.08],
    orbitPhase: 1.8,
    color: '#C026D3',
  },
  {
    id: 'moon-monetary-policy',
    name: 'Monetary Policy',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-macroeconomics',
    domainId: 'philosophy',
    summary: 'The actions undertaken by a nation\'s central bank to control money supply and achieve sustainable economic growth. It manipulates interest rates and reserve requirements.',
    importance: 0.46,
    connections: [],
    tags: ['fed', 'interest-rates', 'inflation', 'banking'],
    orbitRadius: 2.7,
    orbitSpeed: 0.32,
    orbitInclination: [-0.06, 0.08],
    orbitPhase: 5.2,
    color: '#F59E0B',
  },
  {
    id: 'moon-mechanism-design',
    name: 'Mechanism Design',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-game-theory',
    domainId: 'philosophy',
    summary: 'Reverse game theory. It designs games or economic rules to incentivize self-interested players to achieve a desired social or collective outcome.',
    importance: 0.46,
    connections: [],
    tags: ['incentives', 'markets', 'auctions', 'revelation'],
    orbitRadius: 2.8,
    orbitSpeed: 0.31,
    orbitInclination: [0.10, -0.04],
    orbitPhase: 0.5,
    color: '#D97706',
  },
  {
    id: 'moon-epigenetics',
    name: 'Epigenetics',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-genomics',
    domainId: 'space',
    summary: 'The study of stable, heritable changes in gene function that do not involve alterations in the underlying DNA sequence, such as DNA methylation and histone modification.',
    importance: 0.46,
    connections: ['planet-organic-chem'],
    tags: ['methylation', 'histones', 'gene-expression', 'hereditary'],
    orbitRadius: 2.7,
    orbitSpeed: 0.32,
    orbitInclination: [0.12, -0.06],
    orbitPhase: 1.9,
    color: '#FB7185',
  },

  // ══════════════════════════════════════════════════════
  // CONSCIOUSNESS & EXISTENCE CLUSTER (bh-humanities)
  // ══════════════════════════════════════════════════════
  {
    id: 'star-consciousness',
    name: 'Consciousness & Existence',
    type: 'star',
    visualType: 'white-dwarf',
    parentId: 'bh-natural',
    domainId: 'space',
    summary: 'The deepest mystery of being: why there is something rather than nothing, why we experience anything at all, and whether reality is what it seems.',
    importance: 0.90,
    connections: ['star-philosophy', 'star-physics'],
    tags: ['consciousness', 'existence', 'reality', 'experience', 'mind'],
    orbitRadius: 48,
    orbitSpeed: 0.014,
    orbitInclination: [0.20, -0.12],
    orbitPhase: 2.4,
    color: '#C084FC',
  },
  {
    id: 'planet-hard-problem',
    name: 'Hard Problem of Consciousness',
    type: 'planet',
    visualType: 'ocean',
    parentId: 'star-consciousness',
    domainId: 'space',
    summary: 'Why does subjective experience (qualia) exist at all? Why does physical brain activity feel like something from the inside? David Chalmers\' famous "hard problem."',
    importance: 0.80,
    connections: ['planet-epistemology', 'planet-quantum'],
    tags: ['qualia', 'phenomenology', 'subjective-experience', 'mind-body'],
    orbitRadius: 5.5,
    orbitSpeed: 0.12,
    orbitInclination: [0.10, 0.08],
    orbitPhase: 0.8,
    color: '#A855F7',
  },
  {
    id: 'planet-simulation-hypothesis',
    name: 'Simulation Hypothesis',
    type: 'planet',
    visualType: 'gas-giant',
    parentId: 'star-consciousness',
    domainId: 'space',
    summary: 'The possibility that our entire universe is a computational simulation running inside a more fundamental layer of reality — Nick Bostrom\'s trilemma.',
    importance: 0.76,
    connections: ['planet-quantum', 'planet-data-structures'],
    tags: ['simulation', 'computation', 'virtual-reality', 'base-reality', 'bostrom'],
    orbitRadius: 7.8,
    orbitSpeed: 0.09,
    orbitInclination: [-0.12, 0.15],
    orbitPhase: 3.5,
    color: '#7C3AED',
  },
  {
    id: 'planet-panpsychism',
    name: 'Panpsychism',
    type: 'planet',
    visualType: 'rocky',
    parentId: 'star-consciousness',
    domainId: 'space',
    summary: 'The philosophical view that consciousness is a fundamental and ubiquitous feature of the universe, present in all matter at some level.',
    importance: 0.73,
    connections: ['planet-epistemology', 'planet-quantum'],
    tags: ['panpsychism', 'mind', 'matter', 'integrated-information', 'IIT'],
    orbitRadius: 10.5,
    orbitSpeed: 0.07,
    orbitInclination: [0.05, -0.18],
    orbitPhase: 5.9,
    color: '#9333EA',
  },
  {
    id: 'moon-qualia',
    name: 'Qualia & Phenomenal Experience',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-hard-problem',
    domainId: 'space',
    summary: 'The raw subjective "what it is like" quality of experience — the redness of red, the pain of pain — that no physical description can fully capture.',
    importance: 0.52,
    connections: [],
    tags: ['qualia', 'phenomenology', 'mary-problem', 'zombies', 'Nagel'],
    orbitRadius: 1.9,
    orbitSpeed: 0.40,
    orbitInclination: [0.08, 0.05],
    orbitPhase: 1.2,
    color: '#C084FC',
  },
  {
    id: 'moon-digital-physics',
    name: 'Digital Physics',
    type: 'moon',
    visualType: 'cratered-moon',
    parentId: 'planet-simulation-hypothesis',
    domainId: 'space',
    summary: 'The hypothesis that the universe is fundamentally informational and computational — reality is made of bits, not matter. Wheeler\'s "It from Bit."',
    importance: 0.48,
    connections: [],
    tags: ['information', 'bits', 'computation', 'it-from-bit', 'Wheeler'],
    orbitRadius: 2.1,
    orbitSpeed: 0.35,
    orbitInclination: [-0.06, 0.10],
    orbitPhase: 3.8,
    color: '#8B5CF6',
  },
  {
    id: 'moon-integrated-information',
    name: 'Integrated Information Theory',
    type: 'moon',
    visualType: 'icy-moon',
    parentId: 'planet-panpsychism',
    domainId: 'space',
    summary: 'IIT by Giulio Tononi proposes that consciousness equals integrated information (phi, Φ) — the more integrated a system is, the more conscious it is.',
    importance: 0.50,
    connections: [],
    tags: ['IIT', 'phi', 'integration', 'consciousness-measure', 'Tononi'],
    orbitRadius: 1.8,
    orbitSpeed: 0.42,
    orbitInclination: [0.10, -0.07],
    orbitPhase: 0.5,
    color: '#A78BFA',
  },

];


export const getNodesByDomain = (domainId: string): KnowledgeNode[] =>
  knowledgeNodes.filter((n) => n.domainId === domainId);

export const getNodeById = (id: string, customNodes?: KnowledgeNode[]): KnowledgeNode | undefined => {
  const merged = customNodes ? [...knowledgeNodes, ...customNodes] : knowledgeNodes;
  return merged.find((n) => n.id === id);
};

export const getDomainById = (id: string): KnowledgeDomain | undefined =>
  domains.find((d) => d.id === id);

export const getConnectedNodes = (nodeId: string, customNodes?: KnowledgeNode[]): KnowledgeNode[] => {
  const merged = customNodes ? [...knowledgeNodes, ...customNodes] : knowledgeNodes;
  const node = merged.find((n) => n.id === nodeId);
  if (!node) return [];
  return node.connections
    .map((id) => merged.find((n) => n.id === id))
    .filter((n): n is KnowledgeNode => n !== undefined);
};

export const getAllEdges = (customNodes?: KnowledgeNode[]) => {
  const merged = customNodes ? [...knowledgeNodes, ...customNodes] : knowledgeNodes;
  const edges: { from: string; to: string }[] = [];
  const seen = new Set<string>();

  // Helper to add edge safely
  const addEdge = (f: string, t: string) => {
    const key = [f, t].sort().join('->');
    if (!seen.has(key)) {
      seen.add(key);
      edges.push({ from: f, to: t });
    }
  };

  merged.forEach((node) => {
    // 1. Structural orbits edges (Parent to Child)
    if (node.parentId) {
      addEdge(node.parentId, node.id);
    }
    
    // 2. Cross-connections threads
    node.connections.forEach((targetId) => {
      // Only draw if target exists in our merged list
      if (merged.some(n => n.id === targetId)) {
        addEdge(node.id, targetId);
      }
    });
  });
  
  return edges;
};

// ── Recursive Orbit Solver with Global Weighted Relaxation ──
import * as THREE from 'three';

let cachedTime = -1;
let cachedPositions = new Map<string, THREE.Vector3>();

function getNodeSize(n: KnowledgeNode): number {
  switch (n.type) {
    case 'black-hole': return 3.2;
    case 'star': return 1.0 + n.importance * 0.6;
    case 'planet': return 0.44 + n.importance * 0.32;
    case 'moon': return 0.16 + n.importance * 0.16;
    default: return 0.6;
  }
}

export function getOrbitLocalPos(
  radius: number,
  speed: number,
  phase: number,
  type: string,
  time: number
): THREE.Vector3 {
  // Compute mean anomaly (Slowed down by 5x for atmospheric feel)
  const meanAnomaly = (time * 0.2) * speed + phase;

  let eccentricity = 0.0;
  let precession = 0.0;

  if (type === 'star') {
    eccentricity = 0.24;
    precession = -0.06 * radius; // Aligns orbits to form a beautiful spiral density wave galaxy
  } else if (type === 'planet') {
    eccentricity = 0.12;
    precession = 0.0;
  } else if (type === 'moon') {
    eccentricity = 0.04;
    precession = 0.0;
  }

  // Solve Kepler's equation: M = E - e * sin(E) using Newton-Raphson iteration
  let E = meanAnomaly;
  for (let i = 0; i < 4; i++) {
    E = E - (E - eccentricity * Math.sin(E) - meanAnomaly) / (1.0 - eccentricity * Math.cos(E));
  }

  // Calculate coordinates in the orbital plane
  let rx = radius * (Math.cos(E) - eccentricity);
  let rz = radius * Math.sqrt(1.0 - eccentricity * eccentricity) * Math.sin(E);

  // Apply precession angle to align orbits into a spiral density structure for stars
  if (precession !== 0.0) {
    const cosP = Math.cos(precession);
    const sinP = Math.sin(precession);
    const rxRot = rx * cosP - rz * sinP;
    const rzRot = rx * sinP + rz * cosP;
    rx = rxRot;
    rz = rzRot;
  }

  return new THREE.Vector3(rx, 0, rz);
}

// Scratch vectors to avoid GC allocations during physics calculations
const _scratchPushDir = new THREE.Vector3();
const _scratchAxisX = new THREE.Vector3(1, 0, 0);
const _scratchAxisZ = new THREE.Vector3(0, 0, 1);

export function resolveAllPositions(nodes: KnowledgeNode[], time: number): Map<string, THREE.Vector3> {
  // If the time is within a tiny delta, return the cached positions
  if (Math.abs(time - cachedTime) < 0.0002 && cachedPositions.size === nodes.length) {
    return cachedPositions;
  }

  // Ensure all nodes have an allocated Vector3 instance in the cache
  for (const n of nodes) {
    if (!cachedPositions.has(n.id)) {
      cachedPositions.set(n.id, new THREE.Vector3());
    }
  }

  // Compute base positions in parent-first order (nodes list is naturally parent-first)
  for (const n of nodes) {
    const pos = cachedPositions.get(n.id)!;

    if (!n.parentId) {
      const domain = domains.find((d) => d.id === n.domainId);
      const center = domain?.center || [0, 0, 0];
      pos.set(center[0], center[1], center[2]);
    } else {
      // Find parent position (guaranteed to be computed already as parent comes first in array)
      const parentPos = cachedPositions.get(n.parentId);
      if (parentPos) {
        const localPos = getOrbitLocalPos(n.orbitRadius, n.orbitSpeed, n.orbitPhase, n.type, time);
        localPos.applyAxisAngle(_scratchAxisX, n.orbitInclination[0]);
        localPos.applyAxisAngle(_scratchAxisZ, n.orbitInclination[1]);
        pos.copy(parentPos).add(localPos);
      } else {
        pos.set(0, 0, 0);
      }
    }
  }

  // Relaxation passes: push colliding bodies apart based on physics mass weights
  const passes = 3;
  for (let p = 0; p < passes; p++) {
    for (let i = 0; i < nodes.length; i++) {
      const nodeA = nodes[i];
      const posA = cachedPositions.get(nodeA.id)!;
      const sizeA = getNodeSize(nodeA);

      for (let j = i + 1; j < nodes.length; j++) {
        const nodeB = nodes[j];
        const posB = cachedPositions.get(nodeB.id)!;
        const sizeB = getNodeSize(nodeB);

        const dist = posA.distanceTo(posB);
        // Minimum distance is sum of sizes + 0.45 buffer to prevent touch overlaps
        let minDistance = sizeA + sizeB + 0.45;
        
        // Custom gravity core avoidance: prevent orbiting bodies from entering black holes
        if (nodeA.type === 'black-hole' || nodeB.type === 'black-hole') {
          const otherNode = nodeA.type === 'black-hole' ? nodeB : nodeA;
          if (otherNode.type === 'star') {
            minDistance = 24.0;
          } else if (otherNode.type === 'planet') {
            minDistance = 27.0;
          } else if (otherNode.type === 'moon') {
            minDistance = 28.5;
          }
        }

        if (dist < minDistance) {
          const overlap = minDistance - dist;
          const pushDir = _scratchPushDir;

          if (dist > 0.001) {
            pushDir.subVectors(posA, posB).normalize();
          } else {
            pushDir.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
          }

          // Physics mass weights:
          // Black hole is completely unmovable.
          // Star is very heavy (weight = 0.08, pushed very little).
          // Planet is medium (weight = 1.0).
          // Moon is very light (weight = 1.96).
          let weightA = 1.0;
          let weightB = 1.0;

          if (nodeA.type === 'black-hole') { weightA = 0.0; weightB = 2.0; }
          else if (nodeB.type === 'black-hole') { weightA = 2.0; weightB = 0.0; }
          else if (nodeA.type === 'star' && nodeB.type === 'planet') { weightA = 0.08; weightB = 1.92; }
          else if (nodeB.type === 'star' && nodeA.type === 'planet') { weightA = 1.92; weightB = 0.08; }
          else if (nodeA.type === 'planet' && nodeB.type === 'moon') { weightA = 0.04; weightB = 1.96; }
          else if (nodeB.type === 'planet' && nodeA.type === 'moon') { weightA = 1.96; weightB = 0.04; }
          else if (nodeA.type === 'star' && nodeB.type === 'moon') { weightA = 0.01; weightB = 1.99; }
          else if (nodeB.type === 'star' && nodeA.type === 'moon') { weightA = 1.99; weightB = 0.01; }

          const totalWeight = weightA + weightB;
          if (totalWeight > 0) {
            const amountA = overlap * (weightA / totalWeight);
            const amountB = overlap * (weightB / totalWeight);

            posA.addScaledVector(pushDir, amountA);
            posB.addScaledVector(pushDir, -amountB);
          }
        }
      }
    }
  }

  cachedTime = time;
  return cachedPositions;
}

const _resolveFallback = new THREE.Vector3();

export function resolveNodePosition(
  node: KnowledgeNode,
  nodes: KnowledgeNode[],
  time: number
): THREE.Vector3 {
  const positions = resolveAllPositions(nodes, time);
  return positions.get(node.id) || _resolveFallback;
}


