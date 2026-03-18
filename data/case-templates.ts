// data/case-templates.ts - Curated case scenarios for AI generation

export type CrimeCategory = 'murder' | 'heist' | 'espionage' | 'fraud' | 'sabotage' | 'disappearance';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface CaseTemplate {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: CrimeCategory;
  difficulty: Difficulty;
  setting: string;
  era: string;
  /** AI generation prompt enrichment */
  themePrompt: string;
  /** Accent color class for the card */
  accentColor: string;
  /** Gradient classes */
  gradient: string;
  /** Icon name for rendering */
  icon: 'skull' | 'gem' | 'eye' | 'banknote' | 'flame' | 'ghost' | 'mask' | 'dagger' | 'briefcase' | 'ship' | 'microscope' | 'clock';
}

export const CRIME_CATEGORIES: Record<CrimeCategory, { label: string; color: string }> = {
  murder: { label: 'Murder', color: 'text-red-400' },
  heist: { label: 'Heist', color: 'text-amber-400' },
  espionage: { label: 'Espionage', color: 'text-blue-400' },
  fraud: { label: 'Fraud', color: 'text-green-400' },
  sabotage: { label: 'Sabotage', color: 'text-orange-400' },
  disappearance: { label: 'Disappearance', color: 'text-purple-400' },
};

export const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; color: string; stars: number; description: string }> = {
  easy: { label: 'Rookie', color: 'text-green-400', stars: 1, description: 'Clear motives, obvious clues' },
  medium: { label: 'Detective', color: 'text-amber-400', stars: 2, description: 'Red herrings, complex alibis' },
  hard: { label: 'Mastermind', color: 'text-red-400', stars: 3, description: 'Deceptive suspects, buried evidence' },
};

export const caseTemplates: CaseTemplate[] = [
  // ─── MURDER ───
  {
    id: 'death-at-the-opera',
    title: 'Death at the Opera',
    tagline: 'The curtain falls... permanently.',
    description: 'A famous soprano is found dead in her dressing room during intermission of opening night. The show must go on — but first, the killer must be found among the cast and crew.',
    category: 'murder',
    difficulty: 'medium',
    setting: 'Grand Opera House',
    era: 'Present Day',
    themePrompt: 'A murder mystery set in a grand opera house during opening night. A famous soprano is found dead in her dressing room during intermission. Suspects should include people from the world of opera — a jealous understudy, a scorned conductor, a wealthy patron. The setting should drip with theatrical drama, backstage intrigue, and artistic rivalry. Include evidence like a poison vial, a threatening letter, and backstage access logs.',
    accentColor: 'text-red-400',
    gradient: 'from-red-950/40 to-gray-900/60',
    icon: 'mask',
  },
  {
    id: 'the-poisoned-feast',
    title: 'The Poisoned Feast',
    tagline: 'Someone at the table is a killer.',
    description: 'A billionaire tech founder collapses during an exclusive dinner party at his mountain estate. Every guest had a reason to want him dead — but only one slipped poison into his glass.',
    category: 'murder',
    difficulty: 'hard',
    setting: 'Mountain Estate',
    era: 'Present Day',
    themePrompt: 'A poisoning murder at an exclusive dinner party in a remote mountain estate. A billionaire tech founder dies after drinking poisoned wine. Suspects are the dinner guests — a disgruntled business partner, an estranged family member, and a personal chef with a dark past. Evidence should include toxicology reports, wine glass fingerprints, security footage gaps, a suspicious phone call log, and a modified will. Make the guilty party the least obvious person. All suspects should have strong motives involving money, betrayal, or revenge.',
    accentColor: 'text-red-400',
    gradient: 'from-red-950/40 to-gray-900/60',
    icon: 'skull',
  },
  // ─── HEIST ───
  {
    id: 'the-venetian-job',
    title: 'The Venetian Job',
    tagline: 'Priceless art. A perfect crime. Almost.',
    description: 'A Titian masterpiece vanishes from a Venetian palazzo during the Carnival. The thieves left no trace — except for the mistakes hidden in their alibis.',
    category: 'heist',
    difficulty: 'medium',
    setting: 'Venice, Italy',
    era: 'Present Day',
    themePrompt: 'An art heist set during Venice Carnival. A priceless Titian painting is stolen from a centuries-old palazzo during a masquerade ball. Suspects should include a charming art dealer, the palazzo\'s own curator, and a tech expert who designed the security system. The Venetian setting should be atmospheric — canal-side escapes, mask shops, and water taxi routes as alibis. Evidence should include a torn carnival mask fragment, CCTV from a nearby bridge, financial wire transfers, a forged insurance claim, and GPS data from a water taxi.',
    accentColor: 'text-amber-400',
    gradient: 'from-amber-950/40 to-gray-900/60',
    icon: 'gem',
  },
  {
    id: 'casino-after-dark',
    title: 'Casino After Dark',
    tagline: 'The house always wins. Until tonight.',
    description: '$10 million in bearer bonds vanish from a casino vault during a high-stakes poker tournament. The vault was sealed — so it had to be an inside job.',
    category: 'heist',
    difficulty: 'hard',
    setting: 'Las Vegas Casino',
    era: 'Present Day',
    themePrompt: 'A casino vault heist in Las Vegas. $10 million in bearer bonds disappear from a casino vault during a high-stakes poker tournament. The vault requires dual-key access. Suspects should include the casino floor manager, a professional poker player who was a distraction, and the head of casino security. Evidence: vault access logs, tournament CCTV, a burner phone found in a trash can, unusual chip exchange patterns, and an overridden alarm system log. The guilty party should be someone who used the tournament chaos as cover.',
    accentColor: 'text-amber-400',
    gradient: 'from-amber-950/40 to-gray-900/60',
    icon: 'banknote',
  },
  // ─── ESPIONAGE ───
  {
    id: 'the-double-agent',
    title: 'The Double Agent',
    tagline: 'Trust no one. Suspect everyone.',
    description: 'Classified defense blueprints are leaked from a government research facility. Three analysts had access — but one of them has been feeding secrets to a foreign power.',
    category: 'espionage',
    difficulty: 'hard',
    setting: 'Government Research Facility',
    era: 'Present Day',
    themePrompt: 'An espionage thriller in a classified government research facility. Top-secret defense blueprints have been leaked to a foreign intelligence service. Three analysts with high-level clearance are suspects — a brilliant but financially struggling cryptographer, a recently transferred analyst with suspicious overseas contacts, and a senior researcher approaching retirement with a bitter grudge. Evidence should include encrypted USB drive traces, after-hours access logs, offshore bank account records, intercepted coded messages, and a dead drop location photograph. Make the investigation feel like a cold war spy thriller.',
    accentColor: 'text-blue-400',
    gradient: 'from-blue-950/40 to-gray-900/60',
    icon: 'eye',
  },
  {
    id: 'code-name-serpent',
    title: 'Code Name: Serpent',
    tagline: 'The mole is inside the agency.',
    description: 'Three intelligence operatives return from a botched mission overseas. One of them sold out the team. Interrogate them before the mole disappears forever.',
    category: 'espionage',
    difficulty: 'medium',
    setting: 'CIA Black Site',
    era: 'Present Day',
    themePrompt: 'A mole hunt inside an intelligence agency. A covert operation overseas was compromised — agents were ambushed and a critical asset was killed. Three returning operatives are under suspicion. Suspects: a field agent known for going off-book, a communications officer who handled the encrypted channels, and the mission planner who designed the operation. Evidence: satellite imagery of the ambush, encrypted radio intercepts showing a leak, passport stamps that don\'t match cover stories, a hidden cryptocurrency wallet, and a burner phone with deleted messages. The tone should be tense, paranoid, and procedural.',
    accentColor: 'text-blue-400',
    gradient: 'from-blue-950/40 to-gray-900/60',
    icon: 'briefcase',
  },
  // ─── FRAUD ───
  {
    id: 'the-art-forgery-ring',
    title: 'The Art Forgery Ring',
    tagline: 'Not everything is what it appears.',
    description: 'A prestigious auction house discovers that three paintings sold this season are masterful forgeries. The scandal could destroy careers — and someone is getting very rich.',
    category: 'fraud',
    difficulty: 'medium',
    setting: 'London Auction House',
    era: 'Present Day',
    themePrompt: 'An art forgery fraud investigation at a prestigious London auction house. Three paintings sold this season have been exposed as expert forgeries worth millions. Suspects include the head authenticator who certified the works, a glamorous art dealer who consigned them, and a reclusive restorer with extraordinary painting skills. Evidence: X-ray analysis of the paintings, provenance documents with forged signatures, financial records showing unusual payments, a hidden studio discovered in an industrial estate, and email correspondence with a known art crime network. The case should explore themes of greed, talent, and deception in the art world.',
    accentColor: 'text-green-400',
    gradient: 'from-green-950/40 to-gray-900/60',
    icon: 'microscope',
  },
  {
    id: 'the-silicon-con',
    title: 'The Silicon Con',
    tagline: 'Fake it till you make it. Or get caught.',
    description: 'A hot tech startup collapses overnight when its revolutionary AI product is revealed to be a complete fraud. $200 million in investor money has vanished.',
    category: 'fraud',
    difficulty: 'easy',
    setting: 'Silicon Valley',
    era: 'Present Day',
    themePrompt: 'A tech startup fraud in Silicon Valley. A celebrated AI startup implodes when its flagship product is revealed to be smoke and mirrors — the "AI" was actually humans behind the scenes. $200 million in investor money is missing. Suspects: the charismatic CEO/founder, the CTO who built the fake demos, and the CFO who managed the money. Evidence: internal Slack messages exposing the fraud, doctored demo videos, offshore wire transfers, whistleblower testimony transcripts, and server logs showing no real AI processing. Make the motives clear and the alibis somewhat transparent since this is an easier difficulty.',
    accentColor: 'text-green-400',
    gradient: 'from-green-950/40 to-gray-900/60',
    icon: 'banknote',
  },
  // ─── SABOTAGE ───
  {
    id: 'blackout',
    title: 'Blackout',
    tagline: 'The city went dark. On purpose.',
    description: 'A catastrophic power grid failure plunges an entire city into darkness. It wasn\'t an accident — someone deliberately sabotaged the system. Millions are at risk.',
    category: 'sabotage',
    difficulty: 'hard',
    setting: 'Metropolitan Power Grid',
    era: 'Present Day',
    themePrompt: 'A sabotage investigation at a metropolitan power grid control center. A deliberate cyberattack combined with physical tampering causes a catastrophic blackout affecting millions. Suspects: a fired grid engineer with deep system knowledge, an environmental activist with ties to radical groups, and a corporate executive from a rival energy company. Evidence: malware analysis from the SCADA systems, keycard access logs to the server room, a manifesto draft found on a laptop, stock trading records showing suspicious short positions, and a modified circuit breaker. The tone should be urgent and high-stakes with technical detail.',
    accentColor: 'text-orange-400',
    gradient: 'from-orange-950/40 to-gray-900/60',
    icon: 'flame',
  },
  {
    id: 'derailed',
    title: 'Derailed',
    tagline: 'Someone wanted this train to never arrive.',
    description: 'A luxury overnight express nearly derails after critical track switches are tampered with. One hundred passengers almost died. This was no accident.',
    category: 'sabotage',
    difficulty: 'medium',
    setting: 'Overnight Express Train',
    era: 'Present Day',
    themePrompt: 'A sabotage mystery on a luxury overnight express train. Critical track switches were tampered with, nearly causing a catastrophic derailment of 100 passengers. Suspects: a disgruntled railway engineer who was recently demoted, the train company\'s safety inspector who has been covering up maintenance failures, and a passenger with a mysterious ticket booking and ties to a competitor rail company. Evidence: tampered switch mechanism photographs, CCTV from the railway platform, a threatening email sent to the rail company, tool markings matching a specific wrench set, and cell tower data showing a suspect near the switch point. The setting should evoke classic train mysteries with modern stakes.',
    accentColor: 'text-orange-400',
    gradient: 'from-orange-950/40 to-gray-900/60',
    icon: 'clock',
  },
  // ─── DISAPPEARANCE ───
  {
    id: 'the-vanishing-diplomat',
    title: 'The Vanishing Diplomat',
    tagline: 'She walked into the embassy. She never walked out.',
    description: 'A high-ranking diplomat disappears from a heavily guarded embassy during peace negotiations. Was it defection, kidnapping, or something darker?',
    category: 'disappearance',
    difficulty: 'hard',
    setting: 'Foreign Embassy',
    era: 'Present Day',
    themePrompt: 'A diplomat\'s disappearance from a heavily guarded embassy during sensitive peace negotiations. A high-ranking female diplomat enters the embassy and is never seen leaving, despite 24/7 surveillance. Suspects: her personal bodyguard who has undisclosed debts, a rival diplomat from the opposing negotiation team, and the embassy\'s head of security who controlled the camera systems. Evidence: embassy CCTV with a suspicious 4-minute gap, a diplomatic pouch that left the embassy unscanned, encrypted messages on a secure channel, a set of forged travel documents found in a safe house, and traces of sedative on a coffee cup. The mystery should keep players guessing whether this was voluntary disappearance, kidnapping, or assassination.',
    accentColor: 'text-purple-400',
    gradient: 'from-purple-950/40 to-gray-900/60',
    icon: 'ghost',
  },
  {
    id: 'the-lighthouse-keeper',
    title: 'The Lighthouse Keeper',
    tagline: 'The light went out. So did he.',
    description: 'The keeper of a remote coastal lighthouse vanishes without a trace during a storm. His logbook tells a terrifying story — but the last page is missing.',
    category: 'disappearance',
    difficulty: 'easy',
    setting: 'Remote Coastal Lighthouse',
    era: 'Present Day',
    themePrompt: 'A mysterious disappearance at a remote coastal lighthouse. The lighthouse keeper vanishes during a violent storm, leaving behind a half-eaten meal and a logbook with increasingly paranoid entries — the last page torn out. Suspects: a local fisherman who had a long-running feud with the keeper over territorial waters, the keeper\'s estranged adult child who recently visited and stands to inherit valuable coastal land, and a marine researcher who was using the lighthouse as a base and had secret reasons to want the keeper gone. Evidence: the torn logbook, GPS data from fishing boats that night, muddy boot prints on the lighthouse stairs, a life insurance policy changed two weeks ago, and rope fibers found on the railing. Atmospheric, isolated, and eerie — like a gothic mystery. Keep the motives relatively straightforward for easier difficulty.',
    accentColor: 'text-purple-400',
    gradient: 'from-purple-950/40 to-gray-900/60',
    icon: 'ghost',
  },
];

export function getTemplateById(id: string): CaseTemplate | undefined {
  return caseTemplates.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: CrimeCategory): CaseTemplate[] {
  return caseTemplates.filter((t) => t.category === category);
}

export function getRandomTemplate(): CaseTemplate {
  return caseTemplates[Math.floor(Math.random() * caseTemplates.length)];
}
