export interface CaseStudy {
  id: string;
  code: string;
  pillar: string;
  title: string;
  problem: string;
  thinking: string;
  execution: string;
  outcome: string;
  stack: string[];
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  technology: string[];
  story: string;
  problem: string;
  solution: string;
  role: string;
  outcome: string;
  accentShape: "monolith" | "chain" | "prism" | "nexus";
  image?: string;
}

export interface CapabilityDimension {
  id: string;
  index: string;
  title: string;
  summary: string;
  items: string[];
}

export interface ValuePillar {
  id: string;
  index: string;
  title: string;
  statement: string;
  focus: string;
}

export interface TimelineNode {
  id: string;
  period: string;
  title: string;
  institution: string;
  domain: string;
  narrative: string;
}

export const PROFILE = {
  name: "Jeevan Ramesh Jadhav",
  displayName: "JEEVAN JADHAV",
  shortTitle: "AI Technical Product Manager",
  fullTitle: "AI Technical Product Manager | AI Product Builder | Technology Strategist",
  location: "Pune, Maharashtra, India",
  email: "jeevanj020604@gmail.com",
  linkedin: "https://www.linkedin.com/in/jeevanjadhav02/",
  github: "https://github.com/NOVA0206",
  positioning:
    "I turn complex business problems into intelligent, scalable products by connecting product thinking, artificial intelligence and engineering.",
  heroQuote: "I don't just build technology. I turn possibilities into products.",
  heroSupporting: "Product Strategy × Artificial Intelligence × Engineering",
};

export const CHAPTERS = [
  { id: "entry", number: "01", label: "The Entry", navLabel: "Home" },
  { id: "person", number: "02", label: "The Person", navLabel: "About" },
  { id: "dealzebra", number: "03", label: "DealZebra", navLabel: "Journey" },
  { id: "projects", number: "04", label: "Built", navLabel: "Work" },
  { id: "thinking", number: "05", label: "Thinking", navLabel: "Capabilities" },
  { id: "value", number: "06", label: "Value", navLabel: "Value" },
  { id: "contact", number: "07", label: "Next Chapter", navLabel: "Contact" },
] as const;

export const TIMELINE_NODES: TimelineNode[] = [
  {
    id: "cs-foundation",
    period: "2022 – 2025",
    title: "B.Sc. in Computer Science",
    institution: "Pillai College of Arts, Commerce & Science",
    domain: "Computer Science & Systems",
    narrative:
      "Built core foundations in algorithms, databases, software architecture and full-stack engineering — learning how systems behave under real constraints.",
  },
  {
    id: "ai-product-shift",
    period: "2024 – Present",
    title: "AI Systems & Product Execution",
    institution: "From Code to Product Ownership",
    domain: "Artificial Intelligence & Product Strategy",
    narrative:
      "Shifted from writing isolated scripts to defining PRDs, structuring LLM/RAG pipelines, and owning end-to-end product execution around business problems.",
  },
  {
    id: "blockchain-msc",
    period: "2025 – 2027 (Expected)",
    title: "M.Sc. in Blockchain Technology",
    institution: "Dr. Vishwanath Karad MIT World Peace University, Pune",
    domain: "Decentralized Trust & Architecture",
    narrative:
      "Deepening expertise in cryptographic verification, smart contracts and decentralized data integrity to bridge enterprise workflows with verifiable trust.",
  },
  {
    id: "dealzebra-tpm",
    period: "Current Role",
    title: "AI Technical Product Manager",
    institution: "DealZebra Global Intelligence LLP",
    domain: "Deal Intelligence & Matchmaking",
    narrative:
      "Operating at the intersection of business requirements, AI systems and product engineering on DealCollab — turning complex deal-making workflows into functional product experiences.",
  },
];

export const DEALZEBRA_CONTEXT = {
  company: "DealZebra Global Intelligence LLP",
  role: "AI Technical Product Manager",
  product: "DealCollab",
  description: "A deal intelligence and matchmaking platform.",
  story:
    "I work at the intersection of business requirements, AI systems and product engineering, helping translate complex deal-making workflows into functional product experiences.",
  platformMetrics: [
    {
      value: "4,000+",
      label: "Active Proposals",
      disclaimer: "Platform-wide figure",
    },
    {
      value: "1,000+",
      label: "Professional Deal-Makers",
      disclaimer: "Platform-wide figure",
    },
  ],
  ecosystemPillars: [
    "Business Requirements",
    "Product Architecture",
    "AI & Data Intelligence",
    "User Workflows",
    "Security & Reliability",
    "Deployment & Iteration",
  ],
};

export const DEALZEBRA_CASE_STUDIES: CaseStudy[] = [
  {
    id: "product-development",
    code: "A",
    pillar: "Product Development",
    title: "End-to-End Deal Workflow Delivery",
    problem:
      "Deal-making across Buy-Side, Sell-Side, Fundraising, Debt and Strategic Partnerships involves distinct rules, data structures and user expectations that cannot be served by a single rigid form.",
    thinking:
      "Decomposed each deal mandate into shared core primitives and workflow-specific requirements so frontend UX, API contracts and database schemas stayed aligned.",
    execution:
      "Delivered features across Buy-Side, Sell-Side, Fundraising, Debt and Strategic Partnership workflows, working across requirements, frontend, backend and APIs using Next.js, TypeScript, Python, FastAPI and Supabase.",
    outcome:
      "Unified multi-mandate deal workflows into cohesive, maintainable product experiences across the DealCollab platform.",
    stack: ["Next.js", "TypeScript", "Python", "FastAPI", "Supabase"],
  },
  {
    id: "ai-intelligence",
    code: "B",
    pillar: "AI & Data Intelligence",
    title: "Structured Extraction & RAG-Powered DealCards",
    problem:
      "Incoming deal proposals arrived as unstructured sheets, making semantic discovery, structured filtering and accurate matchmaking difficult.",
    thinking:
      "Designed an extraction and embedding pipeline that normalizes messy proposal narratives into a strict, queryable relational and vector representation.",
    execution:
      "Integrated LLM APIs and RAG, converted unstructured proposal sheets into structured, searchable deal data, developed embeddings and structured extraction feeding DealCards, and worked with a 33-column PostgreSQL schema.",
    outcome:
      "Transformed unstructured deal documents into structured, searchable DealCards ready for intelligent matchmaking.",
    stack: ["LLM APIs", "RAG", "Embeddings", "PostgreSQL (33-col)"],
  },
  {
    id: "product-reliability",
    code: "C",
    pillar: "Product Reliability",
    title: "Matchmaking Feedback Loops & Context Isolation",
    problem:
      "AI matchmaking and multi-party deal conversations risk relevance drift, cross-conversation context leakage and access-control gaps.",
    thinking:
      "Treated reliability as a product feature: pair explicit user feedback with strict conversation boundaries, database-level security and structured UAT.",
    execution:
      "Improved matchmaking reliability through accept/reject feedback loops, isolated chat context to prevent cross-conversation contamination, and worked on authentication, Row-Level Security and UAT.",
    outcome:
      "Strengthened trust, data isolation and release quality across sensitive deal-maker interactions.",
    stack: ["Row-Level Security", "Auth", "Feedback Loops", "UAT"],
  },
  {
    id: "product-strategy",
    code: "D",
    pillar: "Product Strategy",
    title: "PRDs, User Flows & Stakeholder Alignment",
    problem:
      "Ambitious capabilities like frictionless onboarding and verifiable trust require clear scope boundaries before engineering begins.",
    thinking:
      "Translated business goals into unambiguous PRDs, user flow diagrams and scoped milestones that engineering and leadership could align on.",
    execution:
      "Authored PRDs for Gmail OTP login, Blockchain Trust Layer and product direction; created user flows and diagrams; drove stakeholder alignment and scope definition.",
    outcome:
      "Established clear product direction and reduced ambiguity between business stakeholders and engineering execution.",
    stack: ["PRDs", "User Flows", "Scope Definition", "Stakeholder Alignment"],
  },
  {
    id: "blockchain",
    code: "E",
    pillar: "Blockchain",
    title: "Additive Deal-Verification & EOI Architecture",
    problem:
      "High-stakes deal introductions need tamper-evident verification without forcing existing PostgreSQL workflows to be rewritten.",
    thinking:
      "Architected an additive verification layer that anchors cryptographic proofs on-chain while preserving fast relational queries in PostgreSQL.",
    execution:
      "Designed an additive deal-verification architecture using Polygon and IPFS alongside PostgreSQL, and worked on an approval-based Expression of Interest (EOI) workflow.",
    outcome:
      "Provided a verifiable trust architecture and controlled EOI approval flow compatible with the core platform.",
    stack: ["Polygon", "IPFS", "PostgreSQL", "EOI Workflow"],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "company-data-consolidation",
    index: "01",
    title: "Company Data Consolidation System",
    subtitle: "Operational Data Architecture",
    technology: ["Next.js", "FastAPI", "Supabase", "Google Drive"],
    story:
      "Centralised business information from approximately 100 spreadsheets into one data-management system to reduce manual data handling.",
    problem:
      "Critical company records were fragmented across roughly 100 spreadsheets, creating manual reconciliation overhead and inconsistent data visibility.",
    solution:
      "Designed and built a centralized data-management pipeline ingesting Google Drive spreadsheets through FastAPI into a structured Supabase backend with a Next.js interface.",
    role: "Product Architecture, Data Modeling & Full-Stack Execution",
    outcome:
      "Consolidated fragmented spreadsheet workflows into a single source of truth, reducing manual data handling.",
    accentShape: "monolith",
  },
  {
    id: "dealsage-chain-ai",
    index: "02",
    title: "DealSage Chain AI",
    subtitle: "On-Chain Deal Registry",
    technology: ["Solidity", "Polygon Amoy", "Next.js", "Supabase", "Ethers.js"],
    story:
      "Built a tamper-proof deal-card registry using a Solidity smart contract integrated with a Next.js application.",
    problem:
      "Deal records and provenance claims in private deal-making lack immutable, independently verifiable proof of integrity.",
    solution:
      "Implemented a Solidity smart contract deployed on Polygon Amoy and connected it via Ethers.js to a Next.js and Supabase application for tamper-proof deal-card registration.",
    role: "Smart Contract Design, Product Flow & Web3 Integration",
    outcome:
      "Delivered an end-to-end verifiable deal-card registry bridging off-chain metadata with on-chain proof.",
    accentShape: "chain",
  },
  {
    id: "geo-auditor",
    index: "03",
    title: "GEO Auditor",
    subtitle: "AI Search Visibility Intelligence",
    technology: ["Next.js", "TypeScript", "Playwright", "Anthropic API"],
    story:
      "Built a website visibility auditing tool for AI search platforms, including crawler access checks and per-bot robots.txt parsing.",
    problem:
      "Traditional SEO tools do not evaluate how AI crawlers and generative search engines access, parse and interpret a website.",
    solution:
      "Built an auditing engine combining Playwright browser inspection, per-bot robots.txt parsing, and Anthropic API analysis inside a Next.js & TypeScript application.",
    role: "Product Concept, Auditing Logic & AI Integration",
    outcome:
      "Enabled structured visibility diagnostics for AI search platforms and crawler accessibility.",
    accentShape: "prism",
  },
  {
    id: "dealcollab",
    index: "04",
    title: "DealCollab",
    subtitle: "Deal Intelligence & Matchmaking",
    technology: ["Next.js", "TypeScript", "Python", "FastAPI", "Supabase", "LLM APIs", "RAG"],
    story:
      "Worked on AI-enabled deal intelligence, matchmaking workflows and product execution.",
    problem:
      "Matching capital, mandates and strategic partners across unstructured deal proposals requires deep domain structure and reliable AI workflows.",
    solution:
      "Drove product requirements, PRDs, structured LLM/RAG extraction feeding a 33-column PostgreSQL schema, context-isolated chat, RLS security, and multi-mandate deal workflows.",
    role: "AI Technical Product Manager",
    outcome:
      "Delivered core AI intelligence, matchmaking reliability loops, and product strategy on a platform serving 4,000+ active proposals and 1,000+ professional deal-makers (platform-wide figures).",
    accentShape: "nexus",
  },
];

export const CAPABILITY_DIMENSIONS: CapabilityDimension[] = [
  {
    id: "product-strategy",
    index: "01",
    title: "Product Strategy",
    summary:
      "Translating ambiguous business problems into clear PRDs, prioritized roadmaps and aligned execution.",
    items: [
      "PRDs & Product Specifications",
      "Product Requirements & Scope Definition",
      "User Journeys & Flow Architecture",
      "Prioritisation & Feature Planning",
      "UAT Coordination",
      "Stakeholder Management",
    ],
  },
  {
    id: "ai-intelligence",
    index: "02",
    title: "AI & Intelligence",
    summary:
      "Designing practical, reliable AI systems grounded in structured data and real user workflows.",
    items: [
      "LLM Integration & Orchestration",
      "RAG Pipelines",
      "AI Agents & MCP",
      "Prompt Engineering",
      "Embeddings & Semantic Search",
      "AI Workflow Automation",
    ],
  },
  {
    id: "technical-execution",
    index: "03",
    title: "Technical Execution",
    summary:
      "Speaking the language of engineering — from APIs and database schemas to security and smart contracts.",
    items: [
      "Next.js, React & TypeScript",
      "Python & FastAPI",
      "REST APIs & System Architecture",
      "Supabase & PostgreSQL",
      "Row-Level Security & Auth",
      "Solidity & Cloud Deployment",
    ],
  },
  {
    id: "business-growth",
    index: "04",
    title: "Business & Growth",
    summary:
      "Connecting every technical decision back to operational efficiency, visibility and business outcomes.",
    items: [
      "Product & Web Analytics",
      "SEO & AEO / GEO",
      "Business Process Automation",
      "Data Consolidation",
      "Google Analytics",
      "Power BI (Working Knowledge)",
    ],
  },
];

export const VALUE_PILLARS: ValuePillar[] = [
  {
    id: "thinker",
    index: "01",
    title: "THE THINKER",
    statement:
      "I understand the business context, identify problems and define what should be built.",
    focus: "Problem framing, domain clarity & strategic prioritization",
  },
  {
    id: "translator",
    index: "02",
    title: "THE TRANSLATOR",
    statement:
      "I convert business needs into PRDs, product requirements, user flows and technical direction.",
    focus: "Bridging stakeholders, design and engineering without lost context",
  },
  {
    id: "builder",
    index: "03",
    title: "THE BUILDER",
    statement:
      "I understand the engineering and AI systems required to turn ideas into functional products.",
    focus: "LLMs, RAG, APIs, databases, security and full-stack execution",
  },
  {
    id: "owner",
    index: "04",
    title: "THE OWNER",
    statement:
      "I take responsibility for execution, iteration, reliability and delivering meaningful outcomes.",
    focus: "UAT, feedback loops, deployment & continuous product evolution",
  },
];
