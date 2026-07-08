import type { StructuredExplanation } from '../services/aiService';

export const staticExplanations: Record<string, StructuredExplanation> = {
  // ── Black Holes ─────────────────────────────────────────────
  'bh-formal': {
    overview: 'This core holds the secrets of math, codes, and logical puzzles. It is the framework we use to write programs, design video games, and build thinking tools.',
    facts: [
      'It works with abstract ideas and relationships rather than physical objects.',
      'Logic and mathematics are the oldest subjects here, going back thousands of years.',
      'Every algorithm and computer app is built on these foundational math rules.'
    ],
    scientificConcept: 'Logic and math use clear, unbreakable rules. We start with simple truths (axioms) and combine them step-by-step (deduction) to prove new facts with absolute certainty.',
    connections: [
      { targetName: 'General Relativity', relationship: 'Einstein used mathematical geometry to calculate how heavy stars warp the fabric of space.' },
      { targetName: 'Art & Aesthetics', relationship: 'Artists use math to create perfect repeating patterns and 3D depth on a flat canvas.' }
    ]
  },
  'bh-natural': {
    overview: 'This core explores the physical world around us. It explains how tiny atoms work, how stars burn, and how living ecosystems grow and survive.',
    facts: [
      'It covers everything from tiny subatomic quarks to the massive size of the universe.',
      'Chemistry is applied physics, and biology is the study of complex chemistry in action.',
      'Scientific experiments help us double-check our theories using real-world measurements.'
    ],
    scientificConcept: 'Scientists observe the world, make hypotheses, and test them with experiments. If the results match, the theory is strengthened; if not, it gets updated.',
    connections: [
      { targetName: 'Logic & Math', relationship: 'Math is the quantitative language natural sciences use to write formulas for gravity, speed, and energy.' },
      { targetName: 'Arts & Ideas', relationship: 'Mind-bending quantum physics experiments force us to rethink what reality actually is when we aren\'t looking.' }
    ]
  },
  'bh-humanities': {
    overview: 'This core is all about human culture, historical stories, creative self-expression, and the big questions of life, ethics, and meaning.',
    facts: [
      'It looks at how languages, societies, and art styles change across history.',
      'It explores subjective human feelings and experiences, bridging logic with emotion.',
      'Ethics helps us build fair laws and guide the development of new technologies like AI.'
    ],
    scientificConcept: 'This branch studies history, language, and culture to understand human thoughts. Instead of formulas, it uses symbols, writing, and art to track how ideas evolve.',
    connections: [
      { targetName: 'Computer Science', relationship: 'Logic rules cracked codes in WWII, changing the course of history and launching our digital world.' },
      { targetName: 'Biology', relationship: 'The anatomy and bone structure of the human body directly dictate the proportions of classical sculpture and design.' }
    ]
  },

  // ── Stars ───────────────────────────────────────────────────
  'star-mathematics': {
    overview: 'Mathematics is the abstract science of numbers, spaces, and operations. It provides the absolute proofs and language that underpins all natural sciences and digital systems.',
    facts: [
      'Symmetry is a fundamental mathematical concept found in subatomic particles and the structure of snow.',
      'Calculus was developed independently by Isaac Newton and Gottfried Leibniz in the 17th century.',
      'Primes are the atomic elements of numbers, acting as the secure foundation of modern encryption.'
    ],
    scientificConcept: 'Mathematics relies on axiomatic logic: defining rules, and proving theorems using deduction. Important areas include Algebra (operations), Geometry (shapes and space), and Calculus (changes).',
    connections: [
      { targetName: 'Physics', relationship: 'Mathematical equations express the core laws of physics, like gravitational pull or electromagnetic field vectors.' },
      { targetName: 'Visual Design', relationship: 'The golden ratio (1.618) is a mathematical proportion used to compose balanced visual layouts.' }
    ]
  },
  'star-computer-science': {
    overview: 'Computer Science is the study of computational systems, algorithms, and data processing. It translates abstract logic into physical silicon instructions that power digital intelligence.',
    facts: [
      'The first computer programmer was Ada Lovelace, who wrote an algorithm for Babbage\'s mechanical engine in 1843.',
      'All computational devices rely on binary logic (1s and 0s) to perform complex logic operations.',
      'The P vs NP question is one of the most famous unsolved problems, offering $1 million to whoever solves it.'
    ],
    scientificConcept: 'Computing relies on the Turing Machine model: reading instructions, mutating tape states, and computing outputs. Information is represented as bits and processed through algorithms.',
    connections: [
      { targetName: 'Philosophy', relationship: 'AI development raises questions about consciousness, theory of mind, and the moral status of artificial agents.' },
      { targetName: 'History & Culture', relationship: 'The cracking of the Nazi Enigma code shortened WWII by years and catalyzed the creation of digital computing.' }
    ]
  },
  'star-physics': {
    overview: 'Physics is the fundamental science of matter, energy, space, and time. It seeks to discover the mathematical laws governing the subatomic scale and the cosmic horizon.',
    facts: [
      'Time flows slower near massive gravitational objects due to relativistic warping.',
      'Light behaves simultaneously as a wave and a particle depending on how it is measured.',
      'The observable universe contains over 2 trillion galaxies bound by gravity.'
    ],
    scientificConcept: 'Physics divides into Classical Mechanics (large and slow), Relativity (large and fast), and Quantum Mechanics (extremely small), each using distinct mathematical formulations to model vectors, fields, and states.',
    connections: [
      { targetName: 'Mathematics', relationship: 'Calculus was invented specifically to calculate the dynamic rates of physical acceleration and planetary orbits.' },
      { targetName: 'Philosophy', relationship: 'The Big Bang and physical singularity theories challenge our metaphysical notions of causal origins and time.' }
    ]
  },
  'star-biology': {
    overview: 'Biology is the study of living organisms and complex adaptations. It explains how organic cells extract energy to counter thermodynamic decay and propagate genetics.',
    facts: [
      'DNA is a biological memory code containing all instructions to synthesize organic life.',
      'Plants are natural chemical factories, converting solar light into chemical energy.',
      'All terrestrial life shares a single universal common ancestor (LUCA).'
    ],
    scientificConcept: 'Living systems are governed by evolution via natural selection: genetic mutations occur, and adaptive traits propagate. Key processes include cellular respiration, homeostasis, and genetic replication.',
    connections: [
      { targetName: 'Chemistry', relationship: 'Chemical reactions within mitochondria convert glucose into ATP, driving biological life.' },
      { targetName: 'Computer Science', relationship: 'Neural networks are inspired by the biological pathways of synapses and neurons in the human brain.' }
    ]
  },
  'star-philosophy': {
    overview: 'Philosophy is the critical study of knowledge, reality, consciousness, and ethics. It builds the conceptual grammar humans use to justify beliefs and values.',
    facts: [
      'Socrates didn\'t write anything down; his dialogues were recorded by his student Plato.',
      'Existentialism states that humans must create their own purpose in an indifferent universe.',
      'Ethics is critical to AI development, governing how machines should make value decisions.'
    ],
    scientificConcept: 'Philosophy analyzes arguments using formal logic. Subfields include Epistemology (theory of knowledge), Metaphysics (nature of reality), and Ethics (moral principles).',
    connections: [
      { targetName: 'Computer Science', relationship: 'Formal logic developed by philosophers like George Boole is the basis of logic gates in all computer microchips.' },
      { targetName: 'History & Culture', relationship: 'Political philosophies, like the social contract, inspired the American and French revolutions.' }
    ]
  },
  'star-history': {
    overview: 'History is the systematic chronicle of human civilizations, technologies, and social systems. It maps how ideas spark social revolutions and shape modern borders.',
    facts: [
      'The Silk Road was not a single path, but a massive web of cultural and commercial exchanges.',
      'The industrial revolution shifted humanity from organic fuels to mineral energy (coal).',
      'The space race between superpowers led directly to the digital technology we use today.'
    ],
    scientificConcept: 'Historiography uses primary records and archaeological findings. It analyzes societal shifts through frameworks like technological determinism or cultural dialectics.',
    connections: [
      { targetName: 'Philosophy', relationship: 'The birth of democracy in ancient Greece emerged alongside philosophical debates about justice and state governance.' },
      { targetName: 'Computer Science', relationship: 'Codebreaking networks at Bletchley Park during WWII gave birth to the first electronic computers.' }
    ]
  },
  'star-art-design': {
    overview: 'Art and Design explore human self-expression, aesthetics, and visual communication. They study the balance between form, function, and visual grammar.',
    facts: [
      'Linear perspective was discovered mathematically in Florence during the early Renaissance.',
      'Modern art movements like Cubism were inspired by new physics models of space and time.',
      'Generative design uses computer algorithms to create unique visual structures.'
    ],
    scientificConcept: 'Visual composition is governed by design principles: color harmony (theory), visual hierarchy, and composition layout (e.g. Rule of Thirds).',
    connections: [
      { targetName: 'Mathematics', relationship: 'Renaissance perspective relies on vanishing points and geometric scale to create depth on a flat canvas.' },
      { targetName: 'Biology', relationship: 'The proportions of the human skeletal system are represented in classical drawing and ergonomic design.' }
    ]
  },

  // ── Planets ─────────────────────────────────────────────────
  'planet-algebra': {
    overview: 'Algebraic Structures generalize operations on numbers, defining abstract mathematical groups, rings, and fields.',
    facts: [
      'Group theory explains the atomic symmetries of physical crystals.',
      'Algebraic calculations allow us to securely encrypt internet traffic.',
      'It generalizes mathematical operations beyond simple addition.'
    ],
    scientificConcept: 'Structures are defined by sets and binary operations satisfying axioms like closure, associativity, identity, and invertibility.',
    connections: [
      { targetName: 'Algorithms', relationship: 'Linear algebra matrices are used by algorithms to perform rotations in 3D game engines.' },
      { targetName: 'Quantum Mechanics', relationship: 'Quantum states are modeled mathematically as vectors in complex Hilbert spaces.' }
    ]
  },
  'planet-geometry': {
    overview: 'Geometry and Topology explore the properties of shape, scale, and spatial manifolds that are invariant under deformation.',
    facts: [
      'A topologist cannot tell the difference between a coffee mug and a donut.',
      'Euclidean geometry assumes space is flat, but real cosmic space is curved.',
      'Manifolds define the multidimensional coordinates of physical spacetime.'
    ],
    scientificConcept: 'Topology measures spaces up to homeomorphisms (continuous stretching), while geometry measures angles, lengths, and volumes.',
    connections: [
      { targetName: 'General Relativity', relationship: 'Spacetime gravity is modeled as the geometric warping of four-dimensional manifolds.' },
      { targetName: 'Art History', relationship: 'Perspective painting uses projective geometry to create the optical illusion of depth.' }
    ]
  },
  'planet-algorithms': {
    overview: 'Algorithms are step-by-step logic procedures to process data and solve computational problems efficiently.',
    facts: [
      'The word algorithm originates from the 9th-century mathematician al-Khwarizmi.',
      'Search algorithms index billions of web pages in milliseconds.',
      'Dynamic programming solves complex tasks by memoizing simple overlapping subtasks.'
    ],
    scientificConcept: 'Algorithms are characterized by time and space complexity, measured using Big O notation (e.g., O(n log n) for sorting).',
    connections: [
      { targetName: 'Algebraic Structures', relationship: 'Encryption algorithms rely on the prime factorization mathematics of group theory.' },
      { targetName: 'Epistemology', relationship: 'Algorithms raise philosophical questions about what can be computed vs what can be known.' }
    ]
  },
  'planet-data-structures': {
    overview: 'Data Structures are systematic organizations to store, access, and manipulate data within computational memory.',
    facts: [
      'B-trees are optimized to fetch blocks of memory from slow solid-state drives.',
      'Hash tables offer near-instant average lookup times (O(1)).',
      'Graphs represent complex real-world relationships, like networks of friends.'
    ],
    scientificConcept: 'Structures balance memory layouts. Storing data continuously (arrays) allows fast reads but slow insertions, while pointers (trees) offer flexible updates.',
    connections: [
      { targetName: 'Visual Design', relationship: 'Typography hierarchy and CSS trees mirror the parent-child structure of binary tree designs.' },
      { targetName: 'Algorithms', relationship: 'Efficient graph search algorithms rely on stacks and queues to track node routes.' }
    ]
  },
  'planet-relativity': {
    overview: 'General Relativity is Einstein\'s theory describing gravity as the curvature of spacetime warped by mass and energy.',
    facts: [
      'Gravity bends light, creating optical illusions in space called gravitational lensing.',
      'Relativity predicts that black holes collapse matter into points of infinite density (singularities).',
      'GPS satellites must adjust for relativistic time differences to remain accurate.'
    ],
    scientificConcept: 'Expressed in the Einstein Field Equations: G_mu_nu = (8 * pi * G / c^4) * T_mu_nu. Mass-energy dictates spacetime curvature, which dictates mass motion.',
    connections: [
      { targetName: 'Geometry & Topology', relationship: 'Einstein used non-Euclidean differential geometry to calculate space curvature.' },
      { targetName: 'Quantum Mechanics', relationship: 'Relativity fails at subatomic scales, prompting the search for a unifying Quantum Gravity theory.' }
    ]
  },
  'planet-quantum': {
    overview: 'Quantum Mechanics governs the subatomic scale, where matter exhibits wave-particle duality and exists in probabilistic superpositions.',
    facts: [
      'Quantum entanglement allows particles to synchronize states instantly across light years.',
      'Subatomic particles can tunnel through physical barriers they lack the energy to climb.',
      'Quantum computers use qubits in superpositions to run parallel operations.'
    ],
    scientificConcept: 'Particle states are wavefunctions evolving via the Schrodinger Equation: i*hbar * d/dt |psi> = H |psi>. Measurement collapses probabilities into discrete realities.',
    connections: [
      { targetName: 'General Relativity', relationship: 'Quantum mechanics operates on flat spacetime, incompatible with Einstein\'s warped relativity calculations.' },
      { targetName: 'Epistemology', relationship: 'Heisenberg\'s Uncertainty Principle challenges the philosophical idea of a fully deterministic universe.' }
    ]
  },
  'planet-botany': {
    overview: 'Botany is the scientific study of plants. Plants convert solar photons into organic matter, forming the energy baseline of terrestrial ecosystems.',
    facts: [
      'Chlorophyll molecules capture red and blue light but reflect green light, making plants green.',
      'Plants communicate using chemical warning signals sent through soil fungal networks.',
      'Some ancient redwoods have been alive for over 3,000 years.'
    ],
    scientificConcept: 'Key mechanisms are photosynthesis (light and dark reactions generating ATP and glucose) and phototropism (auxin hormone accumulation causing growth bending).',
    connections: [
      { targetName: 'Human Anatomy', relationship: 'Both systems use capillary pathways and vascular networks to transport fluids and nutrients.' },
      { targetName: 'Visual Design', relationship: 'Fibonacci spiral arrangements of seeds in sunflowers optimize light exposure.' }
    ]
  },
  'planet-anatomy': {
    overview: 'Human Anatomy is the structural mapping of the human body, tracing the mechanical systems that sustain life.',
    facts: [
      'The human skeletal system contains 206 bones that are continuously remodeling.',
      'Neurons transmit electrical signals along axons at speeds up to 250 miles per hour.',
      'Bones are stronger than steel relative to their weight, combining calcium and collagen.'
    ],
    scientificConcept: 'Anatomy studies skeletal levers, muscular contractions, circulatory transport loops, and the central nervous coordinate grid.',
    connections: [
      { targetName: 'Botany', relationship: 'The vascular transport systems in human vessels mirror the xylem and phloem transport tubes in tree trunks.' },
      { targetName: 'Art & Aesthetics', relationship: 'Classical proportions (like Da Vinci\'s Vitruvian Man) map anatomical symmetry to aesthetic beauty.' }
    ]
  },
  'planet-epistemology': {
    overview: 'Epistemology is the branch of philosophy exploring the nature, sources, justification, and limits of human knowledge.',
    facts: [
      'Rationalism claims we gain knowledge via logical reasoning, independent of senses.',
      'Empiricism argues that all ideas must be derived from sensory observations.',
      'Gettier problems prove that knowledge is more than just justified true belief.'
    ],
    scientificConcept: 'Analyses the criteria of knowledge (S knows P if and only if P is true, S believes P, and S is justified in believing P) and explores skeptic limitations.',
    connections: [
      { targetName: 'Quantum Mechanics', relationship: 'Quantum measurement challenges whether objects possess definite physical properties prior to observation.' },
      { targetName: 'Ethics & Morality', relationship: 'Ethical decisions depend on what we can epistemologically know about their future consequences.' }
    ]
  },
  'planet-ethics': {
    overview: 'Ethics is the philosophical study of moral principles, analyzing rules of duty, utility, and justice to guide actions.',
    facts: [
      'Utilitarianism calculates the morality of an action by its total consequences (happiness).',
      'Deontology claims actions are intrinsically right or wrong based on duties, not results.',
      'AI ethics attempts to align algorithmic choices with human moral values.'
    ],
    scientificConcept: 'Subdivided into Meta-ethics (origins), Normative Ethics (criteria like utility vs duty), and Applied Ethics (issues like bioethics or machine safety).',
    connections: [
      { targetName: 'Epistemology', relationship: 'Moral claims require epistemological justification to be considered objective truths.' },
      { targetName: 'Revolutions', relationship: 'Philosophical ethics of natural human rights served as the spark for major democratic revolutions.' }
    ]
  },
  'planet-ancient-civ': {
    overview: 'Ancient Civilizations mark the birth of writing, code systems, agriculture, and urban centers in fertile river basins.',
    facts: [
      'Cuneiform writing began in Sumer as simple accounting records for wheat sales.',
      'The Nile river flooding cycles allowed Egypt to develop highly accurate solar calendars.',
      'The Code of Hammurabi established the rule of law on physical stone pillars.'
    ],
    scientificConcept: 'Civilization emergence requires agricultural surplus, division of labor, social stratification, centralized administration, and formal symbolic codes (writing).',
    connections: [
      { targetName: 'Revolutions', relationship: 'The transition from hunter-gatherers to agriculture was the first major economic revolution.' },
      { targetName: 'Algebraic Structures', relationship: 'Early mathematical algebra emerged from Egyptian land auditing and Babylonian trading ledgers.' }
    ]
  },
  'planet-revolutions': {
    overview: 'Revolutions are major historical upheavals that completely rebuild political structures, industrial production, or digital communications.',
    facts: [
      'The French Revolution challenged absolute monarchy using ideas of rational human rights.',
      'The Industrial Revolution replaced human labor with coal-driven steam automation.',
      'The Digital Revolution shifted the global economy from manufacturing to information data.'
    ],
    scientificConcept: 'Revolutions follow paradigm shifts: when existing systems cannot resolve emerging issues, the structure fractures, leading to rapid social re-organization.',
    connections: [
      { targetName: 'Ancient Civilizations', relationship: 'Urbanization patterns in modern industrial cities trace back to early Mesopotamian farming centers.' },
      { targetName: 'Ethics & Morality', relationship: 'Political changes are argued and justified through moral frameworks of human rights and justice.' }
    ]
  },
  'planet-art-history': {
    overview: 'Art History is the study of visual arts, tracking how stylistic movements express changing cultural values.',
    facts: [
      'Renaissance artists used mathematical scale to capture realistic 3D space on canvas.',
      'Impressionism broke from academic styles to paint the optical effects of shifting sunlight.',
      'Modernism rejected representational art, moving into pure abstract cubism.'
    ],
    scientificConcept: 'Analyzes visual artifacts through style periods (Renaissance, Baroque, Modernism), iconographic symbols, and technical methods of perspective and depth.',
    connections: [
      { targetName: 'Visual Design', relationship: 'Modern layout grids directly inherit from the Bauhaus theories of form and function.' },
      { targetName: 'Geometry & Topology', relationship: 'Cubist painters like Picasso were inspired by early non-Euclidean geometry models of space.' }
    ]
  },
  'planet-visual-design': {
    overview: 'Visual Design is the functional grammar of visual layouts, balancing color, type, and composition to communicate ideas.',
    facts: [
      'Typography hierarchy uses font weight and scale to guide the reader\'s eyes.',
      'Complementary colors sit opposite each other on the color wheel, creating high contrast.',
      'Bauhaus design established that aesthetic form must follow functional utility.'
    ],
    scientificConcept: 'Composition is built on typographic grids, color theory harmonies (triadic, analogous), and optical balance principles.',
    connections: [
      { targetName: 'Art History', relationship: 'Design layouts utilize color wheels and grids developed by Renaissance and Modernist masters.' },
      { targetName: 'Data Structures', relationship: 'Website layouts represent their data structures visually through HTML DOM trees.' }
    ]
  },

  // ── Moons ───────────────────────────────────────────────────
  'moon-linear-algebra': {
    overview: 'Linear Algebra is the study of vector spaces and matrices, transforming multi-dimensional space coordinates.',
    facts: [
      'Matrix multiplication calculates all camera positions in 3D game engines.',
      'Deep learning uses multidimensional matrices called tensors to train models.',
      'Eigenvalues find the key axes of rotation in complex physical systems.'
    ],
    scientificConcept: 'Focuses on linear equations: Ax = b, where A is a matrix operator, x is an input vector, and b is the transformed coordinate.',
    connections: [
      { targetName: 'Algorithms', relationship: 'Search engines use vector mathematics to rank pages based on relevance weights.' },
      { targetName: 'Quantum Mechanics', relationship: 'Quantum states are represented as vector vectors in Hilbert spaces.' }
    ]
  },
  'moon-group-theory': {
    overview: 'Group Theory is the mathematical study of symmetry, defining abstract structures called groups.',
    facts: [
      'It mathematically proves why a Rubik\'s Cube can always be solved in 20 moves or less.',
      'It describes the symmetric coordinates of subatomic particle spin states.',
      'Galois used group theory to prove why there is no general formula for fifth-degree equations.'
    ],
    scientificConcept: 'A group is a set G combined with an operation * satisfying four axioms: closure, associativity, identity, and inverse elements.',
    connections: [
      { targetName: 'Algebraic Structures', relationship: 'Groups are the baseline algebraic structure, which build rings and fields.' },
      { targetName: 'Quantum Mechanics', relationship: 'Lie groups define the physical symmetries of elementary particles in quantum field theory.' }
    ]
  },
  'moon-euclidean': {
    overview: 'Euclidean Geometry is the classical study of flat planes, lines, and shapes, formulated by Euclid on basic axioms.',
    facts: [
      'Euclid\'s "Elements" was the standard mathematics textbook for over 2,000 years.',
      'It assumes parallel lines will never cross, which is only true in flat space.',
      'It uses simple tools—a straightedge and a compass—to prove geometric theorems.'
    ],
    scientificConcept: 'Built on five postulates, defining lines, angles, circles, and right angles. Derives theorems like Pythagoras\' using deduction.',
    connections: [
      { targetName: 'Geometry & Topology', relationship: 'It is a special flat-space subset of differential geometry used on curved manifolds.' },
      { targetName: 'Visual Design', relationship: 'Visual grid systems use Euclidean shapes to divide layout canvas space.' }
    ]
  },
  'moon-topology': {
    overview: 'Topology is the mathematics of space deformability, studying properties preserved under continuous stretching.',
    facts: [
      'A coffee cup and a donut are topologically identical because both have exactly one hole.',
      'It explains why headphones always tangle in your pocket (knot theory).',
      'Manifold topology defines the shape of our physical universe.'
    ],
    scientificConcept: 'Analyzes topological spaces up to homeomorphism, measuring invariants like the Euler characteristic (Vertices - Edges + Faces).',
    connections: [
      { targetName: 'Geometry & Topology', relationship: 'Topology is qualitative geometry, ignoring lengths and angles to focus on connectedness.' },
      { targetName: 'General Relativity', relationship: 'The event horizons of black holes are studied using topological manifold calculations.' }
    ]
  },
  'moon-graph-alg': {
    overview: 'Graph Algorithms compute properties of network nodes, finding shortest paths or routing paths.',
    facts: [
      'Dijkstra\'s algorithm calculates the fastest driving route in navigation maps.',
      'Web crawlers use depth-first search to catalog internet pages.',
      'Social networks use graph clustering to recommend friends.'
    ],
    scientificConcept: 'Operates on Graphs G = (V, E) with Vertices and Edges. Uses search loops to find routes, verify loops, or optimize networks.',
    connections: [
      { targetName: 'Algorithms', relationship: 'Graph search is a primary algorithmic paradigm alongside sorting and search.' },
      { targetName: 'Data Structures', relationship: 'Uses queues and adjacency lists to store and traverse nodes efficiently.' }
    ]
  },
  'moon-dynamic-prog': {
    overview: 'Dynamic Programming is a code optimization strategy solving complex tasks by dividing them into simpler overlapping subtasks.',
    facts: [
      'It speeds up recursive calls from exponential time to simple linear time.',
      'It memoizes results: storing subproblem solutions in memory to avoid recalculating.',
      'It is the engine used to align DNA sequences in bioinformatics.'
    ],
    scientificConcept: 'Applies to tasks with optimal substructure and overlapping subproblems. Solves bottom-up or top-down (with memoization).',
    connections: [
      { targetName: 'Algorithms', relationship: 'It is a core algorithm paradigm alongside greedy approaches and divide-and-conquer.' },
      { targetName: 'Data Structures', relationship: 'Relies on arrays or hash tables to store memoized values for fast access.' }
    ]
  },
  'moon-hashing': {
    overview: 'Hash Tables use hash functions to map key values to array indexes, enabling instant lookups.',
    facts: [
      'They offer average O(1) lookup times, regardless of the data size.',
      'Cryptographic hashing is the key security engine of blockchains.',
      'Hash collisions occur when different keys yield the same index, resolved via chaining.'
    ],
    scientificConcept: 'A hash function h(k) maps key k to bucket indices. Good hashes distribute keys uniformly to minimize collisions.',
    connections: [
      { targetName: 'Data Structures', relationship: 'A fundamental storage structure alongside arrays and linked lists.' },
      { targetName: 'Algorithms', relationship: 'Hashing algorithms are used to rapidly verify data integrity.' }
    ]
  },
  'moon-btrees': {
    overview: 'B-Trees are self-balancing search trees designed to index large blocks of database storage.',
    facts: [
      'They keep data sorted, allowing logarithmic search, insertion, and deletion.',
      'Relational databases use B-Trees to index tables for fast query searches.',
      'They minimize disk reads by storing multiple keys per node.'
    ],
    scientificConcept: 'A B-tree node can have many children. It remains balanced by splitting nodes when they exceed their key limit.',
    connections: [
      { targetName: 'Data Structures', relationship: 'A multi-way extension of binary search trees optimized for disk storage.' },
      { targetName: 'Algorithms', relationship: 'Tree balancing requires specialized insertion and rotation algorithms.' }
    ]
  },
  'moon-time-dilation': {
    overview: 'Time Dilation is the relativistic stretching of time, where time moves slower relative to an observer in motion or near gravity.',
    facts: [
      'A twin orbiting near a black hole will age slower than their twin on Earth (twin paradox).',
      'Cosmic muons reach Earth\'s surface only because high speeds dilate their lifespans.',
      'Time dilation is an active constraint in calculating astronaut aging.'
    ],
    scientificConcept: 'Calculated as t\' = t * gamma, where gamma = 1 / sqrt(1 - v^2/c^2). As speed v approaches speed of light c, time t\' dilates.',
    connections: [
      { targetName: 'General Relativity', relationship: 'Gravitational mass curves spacetime, causing clocks to run slower in deep gravity fields.' },
      { targetName: 'Philosophy', relationship: 'Time dilation proves that time is not absolute, challenging our philosophical models of chronological flow.' }
    ]
  },
  'moon-spacetime-curvature': {
    overview: 'Spacetime Curvature is the four-dimensional geometry warped by mass and energy, defining physical gravity.',
    facts: [
      'Mass tells space how to curve, and space tells mass how to move.',
      'Orbits are not circles drawn by forces, but straight paths on curved manifolds.',
      'Gravitational waves are ripples in spacetime curvature caused by colliding black holes.'
    ],
    scientificConcept: 'Modelled by Riemann curvature tensors. Geodesics represent the shortest curved paths objects naturally follow in space.',
    connections: [
      { targetName: 'Geometry & Topology', relationship: 'Calculated using non-Euclidean geometry and coordinate transformations.' },
      { targetName: 'General Relativity', relationship: 'The core physical concept of relativity, replacing Newton\'s force gravity.' }
    ]
  },
  'moon-superposition': {
    overview: 'Superposition is the quantum principle where a subatomic particle exists in multiple potential configurations simultaneously.',
    facts: [
      'Schrodinger\'s Cat is a thought experiment depicting a cat both alive and dead until observed.',
      'Superposition enables quantum bits (qubits) to perform multiple operations in parallel.',
      'Observation collapses the wavefunction, forcing the particle to choose a single state.'
    ],
    scientificConcept: 'A state |psi> is a linear combination of basis states: |psi> = a|0> + b|1>, where |a|^2 + |b|^2 = 1 are probabilities.',
    connections: [
      { targetName: 'Quantum Mechanics', relationship: 'The baseline mathematical assumption of all quantum state vectors.' },
      { targetName: 'Epistemology', relationship: 'Challenges whether physical reality possesses definite states independent of knowledge measurement.' }
    ]
  },
  'moon-entanglement': {
    overview: 'Quantum Entanglement links particles such that the state of one instantly dictates the state of the other, regardless of distance.',
    facts: [
      'Einstein called it "spooky action at a distance" and doubted its physical reality.',
      'Bell\'s theorem proved that entanglement cannot be explained by local hidden variables.',
      'It forms the secure foundation of quantum cryptography and teleportation.'
    ],
    scientificConcept: 'Entangled states cannot be factored into product states of individual particles: |psi> != |psi_A> * |psi_B> (e.g. Bell states).',
    connections: [
      { targetName: 'Quantum Mechanics', relationship: 'The most distinctive physical property of multi-particle quantum systems.' },
      { targetName: 'Philosophy', relationship: 'Implies that physical reality is non-local, challenging philosophical models of local cause and effect.' }
    ]
  },
  'moon-photosynthesis': {
    overview: 'Photosynthesis is the cellular process by which plants convert light photons into chemical energy (glucose).',
    facts: [
      'It splits water molecules to release oxygen, creating the breathable air of Earth.',
      'RuBisCO is the plant enzyme that captures carbon dioxide, key to life.',
      'It operates inside specialized cellular structures called chloroplasts.'
    ],
    scientificConcept: 'Splits into Light reactions (absorbing photons to produce ATP/NADPH) and Dark reactions (using ATP to convert CO2 into glucose).',
    connections: [
      { targetName: 'Botany', relationship: 'The primary chemical process driving botany and plant metabolism.' },
      { targetName: 'Quantum Mechanics', relationship: 'Energy transfer in chlorophyll uses quantum coherence to find the fastest reaction route.' }
    ]
  },
  'moon-plant-hormones': {
    overview: 'Plant Hormones are chemical signaling molecules regulating cellular growth, fruit ripening, and light bending.',
    facts: [
      'Auxin hormones accumulate on the dark side of stems, causing cells to stretch and bend towards light.',
      'Ethylene gas is a floating hormone that triggers neighboring fruit to ripen.',
      'They coordinate plant stress responses during droughts by closing leaf pores.'
    ],
    scientificConcept: 'Hormones (auxins, gibberellins, abscisic acid) act as chemical switches, triggering genetic pathways and regulating cellular division.',
    connections: [
      { targetName: 'Botany', relationship: 'The biochemical control grid governing plant physiology and growth movements.' },
      { targetName: 'Human Anatomy', relationship: 'Mirror the endocrine hormone system that regulates human physiological states.' }
    ]
  },
  'moon-skeletal-system': {
    overview: 'The Skeletal System is the rigid framework of bones and joints protecting vital organs and facilitating movement.',
    facts: [
      'Bone is a living tissue made of collagen fibers reinforced by calcium crystals.',
      'Red and white blood cells are manufactured inside the marrow of long bones.',
      'Joints are lubricated with synovial fluid, offering lower friction than Teflon.'
    ],
    scientificConcept: 'Bones provide structural support, store minerals, house hemopoiesis (blood birth), and act as mechanical levers for muscles.',
    connections: [
      { targetName: 'Human Anatomy', relationship: 'The structural chassis of the human body, anchoring all muscular systems.' },
      { targetName: 'Visual Design', relationship: 'Anatomical proportions are studied to build ergonomic chair and product designs.' }
    ]
  },
  'moon-nervous-system': {
    overview: 'The Nervous System is the rapid coordinate grid of neurons transmitting sensory inputs and motor actions via electrical signals.',
    facts: [
      'The human brain contains roughly 86 billion neurons sharing trillions of synaptic links.',
      'Signals travel across neural synapses using chemical messengers called neurotransmitters.',
      'The spinal cord is the main coordinates highway connecting the brain to the body.'
    ],
    scientificConcept: 'Neurons fire action potentials: brief electrical flips in cell membrane voltage, releasing chemical synapses.',
    connections: [
      { targetName: 'Human Anatomy', relationship: 'The electrical and processing coordinator of all anatomical systems.' },
      { targetName: 'Computer Science', relationship: 'Neural synapse networks inspired the computational architecture of deep learning models.' }
    ]
  },
  'moon-rationalism': {
    overview: 'Rationalism is the epistemological theory that reason and deduction, rather than sensory experience, are the primary paths to truth.',
    facts: [
      'Descartes used rationalism to doubt his senses, concluding: "I think, therefore I am."',
      'It claims humans possess innate ideas (like mathematics) prior to experience.',
      'Spinoza and Leibniz argued that the universe is structured like a logical proof.'
    ],
    scientificConcept: 'Prioritizes a priori reasoning (knowledge independent of experience), using deduction to derive truths from clear axioms.',
    connections: [
      { targetName: 'Epistemology', relationship: 'One of the two primary classical theories of knowledge, opposite empiricism.' },
      { targetName: 'Algebraic Structures', relationship: 'Abstract mathematical proofs are built on purely rational, a priori logical steps.' }
    ]
  },
  'moon-empiricism': {
    overview: 'Empiricism is the epistemological theory that all knowledge must originate in sensory observation and experimental evidence.',
    facts: [
      'John Locke claimed the human mind at birth is a blank slate (tabula rasa).',
      'It is the foundational philosophy behind the modern scientific method.',
      'David Hume argued that we cannot observe cause itself, only repeated correlations.'
    ],
    scientificConcept: 'Prioritizes a posteriori reasoning (knowledge derived from experience), using induction to construct models from observations.',
    connections: [
      { targetName: 'Epistemology', relationship: 'Opposes rationalism, claiming that logical reasoning without observation is blind.' },
      { targetName: 'Quantum Mechanics', relationship: 'Quantum measurements show that physical properties are only defined when empirically observed.' }
    ]
  },
  'moon-utilitarianism': {
    overview: 'Utilitarianism is the moral theory that actions are right if they maximize happiness or utility for the greatest number.',
    facts: [
      'Jeremy Bentham proposed a mathematical calculator to measure pleasure and pain.',
      'John Stuart Mill clarified that intellectual pleasures have higher value than physical ones.',
      'It is often used in public policy to calculate cost-benefit decisions.'
    ],
    scientificConcept: 'A consequentialist theory where the moral worth of action A is dictated by the net utility U(A) = Benefits - Harms.',
    connections: [
      { targetName: 'Ethics & Morality', relationship: 'A primary normative theory of ethics, opposed to duty-based deontology.' },
      { targetName: 'Algorithms', relationship: 'Autonomous vehicle programming must resolve utilitarian calculations during crash choices.' }
    ]
  },
  'moon-deontology': {
    overview: 'Deontology is the duty-based ethical theory claiming actions are right or wrong based on rules, regardless of consequences.',
    facts: [
      'Immanuel Kant argued that lying is always wrong, even to protect a friend.',
      'It is based on the categorical imperative: act only on rules you wish to be universal laws.',
      'Deontology emphasizes respect for human autonomy, treating people as ends, not means.'
    ],
    scientificConcept: 'A duty-centric normative theory. Morality is governed by universalizable duties derived from rational consistency.',
    connections: [
      { targetName: 'Ethics & Morality', relationship: 'Contrasts with utilitarianism, prioritizing rules of duty over utility calculations.' },
      { targetName: 'Revolutions', relationship: 'Kant\'s deontology directly shaped modern declarations of universal human rights.' }
    ]
  },
  'moon-mesopotamia': {
    overview: 'Mesopotamia was the fertile valley between the Tigris and Euphrates, birthing writing, law, and irrigation systems.',
    facts: [
      'The Sumerians developed cuneiform writing on clay tablets around 3200 BCE.',
      'The Epic of Gilgamesh, the oldest recorded story, was written in cuneiform.',
      'Mesopotamians constructed massive brick temple towers called ziggurats.'
    ],
    scientificConcept: 'Civilization arose due to silt-rich river irrigation, leading to wheat surpluses, urban density (Uruk), and written trade ledgers.',
    connections: [
      { targetName: 'Ancient Civilizations', relationship: 'The primary cradle of civilization, developing administrative patterns copied globally.' },
      { targetName: 'Algebraic Structures', relationship: 'Mesopotamian trade ledgers developed base-60 mathematics, which is why we have 60-minute hours.' }
    ]
  },
  'moon-egypt': {
    overview: 'Ancient Egypt was the Nile river valley civilization ruled by Pharaohs, leaving monumental architecture and hieroglyphic codes.',
    facts: [
      'Hieroglyphs were a complex mix of pictures and alphabetic letters.',
      'The Great Pyramid of Giza was the tallest human-made structure for over 3,800 years.',
      'Egyptians used copper tools and geometry to audit farmland after river floods.'
    ],
    scientificConcept: 'Egyptian state stability relied on the predictable flood cycles of the Nile, fueling centralized storage, labor drafts, and pharaoh worship.',
    connections: [
      { targetName: 'Ancient Civilizations', relationship: 'Co-existed with Mesopotamia, developing distinct writing, paper (papyrus), and stone monument techniques.' },
      { targetName: 'Geometry & Topology', relationship: 'Land taxation required the development of early geometry formulas to calculate field areas.' }
    ]
  },
  'moon-industrial': {
    overview: 'The Industrial Revolution shifted humanity from agriculture and muscles to coal-fueled steam factory automation.',
    facts: [
      'James Watt\'s steam engine converted heat coal energy into mechanical work.',
      'It triggered the largest migration in history, moving families from farms to factory cities.',
      'The telegraph emerged alongside railways, allowing instantaneous coordination.'
    ],
    scientificConcept: 'Replaced biological energy with mineral energy, creating mass factory lines, mechanical looms, and urban worker classes.',
    connections: [
      { targetName: 'Revolutions', relationship: 'The economic catalyst for the modern era, setting up the subsequent digital revolution.' },
      { targetName: 'Visual Design', relationship: 'Mass production prompted the need for standardized industrial product design.' }
    ]
  },
  'moon-digital': {
    overview: 'The Digital Revolution marks the late-20th-century transition from analog machines to silicon microchips and global internet databases.',
    facts: [
      'The transistor is the key switch, replacing hot glass vacuum tubes in computers.',
      'The internet connects global servers, translating communications into packets of light.',
      'Silicon microchips double their transistor count every two years (Moore\'s law).'
    ],
    scientificConcept: 'Transforms information into binary code processed by CPU registers, shifting the global economy from manufacturing to data networks.',
    connections: [
      { targetName: 'Revolutions', relationship: 'The current phase of technological revolution, transforming commerce and media.' },
      { targetName: 'Computer Science', relationship: 'Built on the algorithms and data structures developed by computer science theorists.' }
    ]
  },
  'moon-renaissance': {
    overview: 'The Renaissance was the rebirth of classical learning, perspective mathematics, and natural realism in European art.',
    facts: [
      'Brunelleschi discovered the linear perspective grid mathematically in Florence.',
      'Da Vinci used thin layers of glaze (sfumato) to create soft realistic faces like the Mona Lisa.',
      'It combined humanism philosophy with classical sculpture techniques.'
    ],
    scientificConcept: 'Renaissance art integrated geometry (vanishing points, ratios) and anatomy dissection to represent space and physical bodies realistically.',
    connections: [
      { targetName: 'Art History', relationship: 'The classical foundation of Western painting, setting rules of space and perspective.' },
      { targetName: 'Geometry & Topology', relationship: 'Used geometry calculations to create the optical illusion of 3D depth on flat canvas.' }
    ]
  },
  'moon-modernism': {
    overview: 'Modernism rejected classical representational painting, exploring pure abstraction, Cubism, and industrial visual expressions.',
    facts: [
      'Picasso shattered shapes into multiple viewing angles in Cubist paintings.',
      'Abstract Expressionism used splatters of paint to directly represent internal emotions.',
      'It was catalyzed by camera photography, freeing artists from copying physical reality.'
    ],
    scientificConcept: 'Rejects academic realism. Focuses on flat shapes, bold colors, and the conceptual nature of the medium (paint itself).',
    connections: [
      { targetName: 'Art History', relationship: 'The 20th-century reaction to Renaissance styles, redefining what art can represent.' },
      { targetName: 'Quantum Mechanics', relationship: 'Cubist fracturing of space mirrors relativity and quantum models of multiple observer angles.' }
    ]
  },
  'moon-color-theory': {
    overview: 'Color Theory is the science of color interactions and harmonies, analyzing how color choices generate visual mood.',
    facts: [
      'Isaac Newton discovered the color wheel by splitting sunlight with a glass prism.',
      'Complementary colors (like blue and orange) create dynamic visual energy when placed side-by-side.',
      'Light colors combine additively (RGB), while pigments combine subtractively (CMYK).'
    ],
    scientificConcept: 'Deconstructs color into Hue (angle), Saturation (intensity), and Value (lightness). Harmonizes palettes using geometric wheel relations.',
    connections: [
      { targetName: 'Visual Design', relationship: 'The primary visual foundation used to compose balanced palettes in interface design.' },
      { targetName: 'Physics', relationship: 'Colors are specific light wavelengths, interpreted by biological eye receptors.' }
    ]
  },
  'moon-typography': {
    overview: 'Typography is the structural layout of letterforms, balancing font styles, weights, and scale to organize readable text.',
    facts: [
      'Serif fonts have small strokes at character ends, dating back to Roman stone carvings.',
      'Sans-serif fonts are clean and geometric, optimized for low-resolution screens.',
      'Kerning adjusts the specific horizontal spacing between character pairs.'
    ],
    scientificConcept: 'Controls visual hierarchy using font sizes, line heights, letter-spacing, and line lengths (measure) to optimize readability.',
    connections: [
      { targetName: 'Visual Design', relationship: 'The primary communicative element of layouts, conveying text data structurally.' },
      { targetName: 'Data Structures', relationship: 'CSS typography hierarchies map directly to nested HTML text elements.' }
    ]
  },
  'moon-geotechnical': {
    overview: 'Geotechnical Engineering utilizes soil and rock mechanics to analyze subsurface conditions, designing foundations and retaining structures.',
    facts: [
      'It evaluates soil load-bearing capacities to prevent skyscrapers from sinking or tilting.',
      'Subsurface testing cores extract soil columns to map archaeological and geological layers.',
      'Landslide stabilization designs tie sliding soil layers back to solid bedrock with ground anchors.'
    ],
    scientificConcept: 'Applies soil compaction, shear strength, and effective stress principles (Terzaghi\'s formula) to calculate stability indices.',
    connections: [
      { targetName: 'Civil & Structural Engineering', relationship: 'Determines the foundation load limits that structural designs must conform to.' },
      { targetName: 'Material Science', relationship: 'Studies soil-water chemical interactions that can corrode concrete anchors.' }
    ]
  },
  'moon-signals': {
    overview: 'Signals & Systems is the mathematical framework representing continuous and discrete signal flows through transformation filters.',
    facts: [
      'Fourier analysis decomposes complex waves (like speech) into a sum of simple pure sine waves.',
      'Feedback loops allow control systems to dynamically adjust actions (like autopilot stabilization).',
      'Analog-to-digital converters slice continuous signals into precise numeric steps.'
    ],
    scientificConcept: 'Uses Laplace and Z-transforms to model system transfer functions, checking stability via poles and zeros in the complex plane.',
    connections: [
      { targetName: 'Electrical Engineering', relationship: 'The core math used to design filters, audio amplifiers, and radio receivers.' },
      { targetName: 'Algorithms', relationship: 'Fourier transform algorithms are utilized to compress MP3 audio and JPEG images.' }
    ]
  },
  'moon-group-dynamics': {
    overview: 'Group Dynamics explores the psychological and social forces that influence individual behaviors when acting inside groups.',
    facts: [
      'Groups establish implicit norms that govern communication and acceptable actions.',
      'Deindividuation in large crowds can lower personal inhibitions and sense of responsibility.',
      'Cohesive groups are vulnerable to groupthink, ignoring warning signs to maintain consensus.'
    ],
    scientificConcept: 'Analyzes interaction vectors, leadership roles, conformity thresholds, and social facilitation effects on performance.',
    connections: [
      { targetName: 'Social Psychology', relationship: 'The primary subfield tracking micro-social interactions and group behavior.' },
      { targetName: 'Ancient Civilizations', relationship: 'Early tribal groupings developed norms that evolved into centralized legal systems.' }
    ]
  },
  'moon-monetary-policy': {
    overview: 'Monetary Policy is the regulatory process where a central bank manages money supply and interest rates to maintain economic stability.',
    facts: [
      'Manipulating interest rates changes the cost of borrowing for banks and consumers.',
      'Quantitative easing involves buying bonds to inject cash directly into financial markets.',
      'Central banks target a stable 2% inflation rate to incentivize spending without devaluation.'
    ],
    scientificConcept: 'Analyzes monetary transmission vectors (interest rates, reserve ratios, open market actions) and their impact on liquidity and inflation.',
    connections: [
      { targetName: 'Macroeconomics', relationship: 'The primary national policy tool used to smooth out business cycle expansions and recessions.' },
      { targetName: 'Probability Theory', relationship: 'Stochastic models help policy makers estimate interest rate impacts under uncertainty.' }
    ]
  },
  'moon-mechanism-design': {
    overview: 'Mechanism Design is reverse game theory, constructing game rules to incentivize self-interested players to yield a desired collective outcome.',
    facts: [
      'It designs auction rules (like spectrum auctions) to maximize efficiency or revenue.',
      'The Vickrey-Clarke-Groves (VCG) mechanism forces bidding agents to declare their true values.',
      'It aligns individual incentives with global goals, such as voting fairness.'
    ],
    scientificConcept: 'Applies revelation principles and incentive compatibility constraints to design mathematical games where truth-telling is a Nash equilibrium.',
    connections: [
      { targetName: 'Game Theory', relationship: 'Reverses the question: instead of analyzing games, it builds the game that yields a target equilibrium.' },
      { targetName: 'Algorithms', relationship: 'Algorithmic mechanism design is used to organize ad-bidding networks in search engines.' }
    ]
  },
  'moon-epigenetics': {
    overview: 'Epigenetics is the study of heritable changes in gene expression caused by molecular modifications rather than altering the DNA sequence.',
    facts: [
      'DNA methylation tags act as molecular locks, turning specific genes off.',
      'Environmental factors like stress and nutrition can write epigenetic tags that pass to children.',
      'Different cell types (brain, skin) share identical DNA but have different epigenetic signatures.'
    ],
    scientificConcept: 'Studies chromatin remodeling, histone acetylation, and DNA methylation pathways that alter transcription factor accessibility.',
    connections: [
      { targetName: 'Genomics & Genetics', relationship: 'Adds a regulatory layer of software instructions on top of the raw genetic hardware code.' },
      { targetName: 'Organic Chemistry', relationship: 'Relies on standard organic methyl and acetyl groups binding to DNA bases.' }
    ]
  },

  // ── Consciousness & Existence Cluster ────────────────────────────
  'star-consciousness': {
    overview: 'The deepest mystery in existence: why is there subjective experience? Why does the universe not just process information in the dark, but generate inner worlds of feeling and awareness? This star orbits the tension between objective science and irreducibly first-person experience.',
    facts: [
      'The "hard problem" of consciousness — why physical processes produce subjective experience — remains completely unsolved by science.',
      'Some estimates suggest the human brain has more possible states than there are atoms in the observable universe.',
      'Consciousness may be the only thing we know directly and with absolute certainty — Descartes\' "I think, therefore I am."'
    ],
    scientificConcept: 'Consciousness studies span philosophy of mind, neuroscience, and physics. Key frameworks include functionalism (mind as software), biological naturalism, panpsychism, and integrated information theory.',
    connections: [
      { targetName: 'Philosophy', relationship: 'Philosophy of mind asks whether consciousness is reducible to physical processes or irreducibly subjective.' },
      { targetName: 'Physics', relationship: 'Quantum mechanics and consciousness intersect in theories like Penrose-Hameroff Orchestrated Objective Reduction.' }
    ]
  },
  'planet-hard-problem': {
    overview: 'Philosopher David Chalmers coined the "hard problem": explaining why and how physical brain processes give rise to subjective, first-person experience at all — not just behavior or information processing, but the felt quality of experience itself.',
    facts: [
      'Even a complete map of every neuron firing would not explain why there is "something it is like" to be you.',
      'Philosophical zombies are hypothetical beings physically identical to humans but with no inner experience — and we couldn\'t tell the difference.',
      'Mary\'s Room thought experiment: a color scientist who knows all physical facts about red learns something new when she finally sees it.'
    ],
    scientificConcept: 'The hard problem distinguishes from "easy problems" (explaining attention, memory, behavior). The hard problem asks why any of this generates phenomenal experience — not what the brain does, but why it feels like anything.',
    connections: [
      { targetName: 'Epistemology', relationship: 'How can we know other minds exist? The problem of other minds is directly tied to the hard problem.' },
      { targetName: 'Quantum Mechanics', relationship: 'Some theorists like Penrose argue quantum effects in microtubules may be essential to generating consciousness.' }
    ]
  },
  'planet-simulation-hypothesis': {
    overview: 'Nick Bostrom\'s trilemma: either civilizations always go extinct before becoming advanced, or advanced civilizations don\'t run simulations, or we are almost certainly living in a simulation. The math suggests the third option is most likely.',
    facts: [
      'The observable universe behaves like a discretized system — quantum granularity, speed-of-light limits — consistent with computational constraints.',
      'Elon Musk and Neil deGrasse Tyson have both publicly stated they think the odds are high that we are in a simulation.',
      'If our universe is simulated, so are all our physics experiments — making the hypothesis deeply difficult to test from the inside.'
    ],
    scientificConcept: 'A formal ancestor simulation argument: if substrate-independent minds are possible and computational resources grow without limit, simulated minds will vastly outnumber biological ones — making your probability of being biological near zero.',
    connections: [
      { targetName: 'Quantum Mechanics', relationship: 'Quantum uncertainty and wave function collapse resemble computational optimizations in a video-game-like simulation.' },
      { targetName: 'Data Structures', relationship: 'A simulated universe would require efficient data structures — rendering only observed regions, like a video game does.' }
    ]
  },
  'planet-panpsychism': {
    overview: 'Panpsychism holds that mind or proto-consciousness is not an emergent accident of biology, but a fundamental constituent of reality — present at some level even in elementary particles and fields.',
    facts: [
      'Panpsychism avoids the "emergence problem": instead of explaining how mind arises from mindless matter, it says matter was never mindless.',
      'Integrated Information Theory (IIT) by Giulio Tononi is a modern scientific form of panpsychism with a mathematical measure (Phi).',
      'Ancient Greek philosopher Thales held that "all things are full of gods" — one of the earliest panpsychist intuitions in Western thought.'
    ],
    scientificConcept: 'Panpsychism faces the "combination problem": how do micro-experiences of particles combine into the unified macro-consciousness of a human mind? This is its central unsolved challenge.',
    connections: [
      { targetName: 'Quantum Mechanics', relationship: 'Some interpretations attribute quantum wave-function collapse to conscious observation, implying mind is fundamental.' },
      { targetName: 'Epistemology', relationship: 'If consciousness is fundamental, it cannot be reduced to simpler physical concepts — challenging the whole reductive scientific program.' }
    ]
  },
  'moon-qualia': {
    overview: 'Qualia are the subjective, intrinsic properties of experience — the redness of red, the sharpness of pain — that resist complete functional or physical description. They are the "raw feel" of being alive.',
    facts: [
      'Frank Jackson\'s Mary\'s Room: a color scientist confined to black-and-white learns something genuinely new upon seeing red for the first time, despite knowing all the physics.',
      'Thomas Nagel\'s famous 1974 paper "What is it like to be a bat?" argues subjective experience is irreducibly first-person and cannot be captured from the outside.',
      'Eliminativist Daniel Dennett argues qualia are a user interface illusion — there are only functional brain states, no genuine inner felt quality.'
    ],
    scientificConcept: 'Qualia (singular: quale) are distinguished from functional states by their intrinsic, non-relational, non-structural character. They form the core evidence for the explanatory gap between physics and experience.',
    connections: [
      { targetName: 'Hard Problem of Consciousness', relationship: 'Qualia are the primary evidence for the hard problem — they resist physical explanation and seem to demand something more.' },
      { targetName: 'Epistemology', relationship: 'We have direct, seemingly incorrigible access to our own qualia — they are the most immediate things we know.' }
    ]
  },
  'moon-digital-physics': {
    overview: 'Digital physics proposes that the universe is fundamentally discrete and computational — physical reality is made of information processing, not continuous matter or energy. The cosmos is a giant computation.',
    facts: [
      'John Wheeler\'s "It from Bit" doctrine: every particle, field, and spacetime event derives its existence from yes/no observations — information is primary.',
      'The Planck length (1.6 × 10⁻³⁵ m) behaves like a minimum pixel size of reality, suggesting it has a discrete resolution.',
      'Konrad Zuse proposed in 1969 that the universe is literally being computed on a cellular automaton — a digital grid of simple rules.'
    ],
    scientificConcept: 'If reality is digital, physical laws are computational algorithms. The apparent continuity of fields may be emergent from an underlying discrete digital substrate processing information.',
    connections: [
      { targetName: 'Simulation Hypothesis', relationship: 'Digital physics provides the physical plausibility mechanism for why a simulation could be computationally feasible.' },
      { targetName: 'Quantum Mechanics', relationship: 'Quantum information theory treats quantum states as qubits, suggesting information is more fundamental than matter.' }
    ]
  },
  'moon-integrated-information': {
    overview: 'Integrated Information Theory (IIT) by Giulio Tononi proposes that consciousness is identical to integrated information (Phi, Φ) — a precise mathematical measure of how much information a system generates beyond its parts.',
    facts: [
      'High-Phi systems (like the human cortex) are highly conscious; low-Phi modular systems (like the cerebellum) are not — despite having more neurons.',
      'IIT predicts that a standard feedforward neural network has zero Phi because it has no feedback integration — AI isn\'t conscious by this measure.',
      'A system with Phi > 0 has some degree of consciousness — meaning even a simple logic gate may have a tiny, faint flicker of experience.'
    ],
    scientificConcept: 'Phi measures the information generated by the whole system above and beyond its independent parts. Consciousness = the intrinsic causal power of an integrated informational system.',
    connections: [
      { targetName: 'Panpsychism', relationship: 'IIT mathematically implies panpsychism — any system with Phi > 0 has some experience, including simple physical systems.' },
      { targetName: 'Computer Science', relationship: 'Standard feedforward AI has zero Phi because it has no feedback loops — IIT implies current AI is not conscious.' }
    ]
  }
};

