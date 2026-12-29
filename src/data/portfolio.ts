import { PROJECT_MEDIA_PLACEHOLDERS } from '../config/assets';

export interface ProjectItem {
  id: 'krishisanjivani' | 'phishguard' | 'farmrent';
  order: string;
  name: string;
  roleType: string;
  eventTag?: string;
  summary: string;
  description: string;
  techStack: string[];
  techNote?: string;
  planet: {
    label: string;
    primaryColor: string;
    secondaryColor: string;
    atmosphereColor: string;
    ringColor: string;
    accentHex: string;
    accentClass: string;
    textureSeed: 'earth' | 'saturn' | 'mars';
    position: [number, number, number];
    radius: number;
    ringTilt: [number, number, number];
    hasRings: boolean;
    hasMoon: boolean;
    oblateness?: number;
  };
  screenshotUrl: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
}

export const PROFILE = {
  name: 'Shravani Rajendra Rathod',
  firstName: 'Shravani',
  title: 'IT Engineering Student',
  location: 'Akole, Maharashtra',
  about:
    "Hi, I'm Shravani, an IT engineering student from Akole, Maharashtra. I'm curious, always learning and like trying new tools and ideas. Beyond code, I enjoy anchoring events, designing posters and bringing teams together.",
  email: 'shravanirathod.dev@gmail.com',
  linkedin: 'https://linkedin.com/in/shravani-rathod',
  linkedinLabel: 'linkedin.com/in/shravani-rathod',
  github: 'https://github.com/shravanirr22',
  githubLabel: 'github.com/shravanirr22',
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'krishisanjivani',
    order: '01',
    name: 'KrishiSanjivani',
    roleType: 'Team Project',
    eventTag: 'SIH',
    summary: 'Direct farm marketplace.',
    description:
      'A direct farm marketplace built as a team project for Smart India Hackathon (SIH), listed under SIH 2026 (result awaited). Detailed case study, screenshots, and live links can be added here once published.',
    techStack: [],
    techNote: 'Tech stack placeholder — add exact frameworks & tools when ready.',
    planet: {
      label: 'EARTH // KRISHISANJIVANI',
      primaryColor: '#0b2d52',
      secondaryColor: '#2f6d43',
      atmosphereColor: '#6bb6ff',
      ringColor: '#cbd5e1',
      accentHex: '#6bb6ff',
      accentClass: 'from-sky-300 via-blue-200 to-emerald-200',
      textureSeed: 'earth',
      position: [3.1, -0.1, -13.6],
      radius: 2.3,
      ringTilt: [1.31, 0.24, -0.18],
      hasRings: false,
      hasMoon: true,
    },
    ...PROJECT_MEDIA_PLACEHOLDERS.krishisanjivani,
  },
  {
    id: 'phishguard',
    order: '02',
    name: 'PhishGuard',
    roleType: 'Individual Project',
    summary: 'ML phishing website detection.',
    description:
      'An individual machine learning project focused on detecting phishing websites. Detailed methodology, screenshots, and repository links are reserved as placeholders.',
    techStack: [],
    techNote: 'Tech stack placeholder — add exact ML libraries & tools when ready.',
    planet: {
      label: 'SATURN // PHISHGUARD',
      primaryColor: '#c9a97c',
      secondaryColor: '#8a6f4c',
      atmosphereColor: '#f0dfb8',
      ringColor: '#dfd0b4',
      accentHex: '#e6cfa0',
      accentClass: 'from-amber-200 via-stone-200 to-amber-100',
      textureSeed: 'saturn',
      position: [-3.4, 0.26, -28],
      radius: 1.95,
      // Authentic ~26.7° ring inclination viewed slightly from above
      ringTilt: [1.14, -0.18, 0.26],
      hasRings: true,
      hasMoon: false,
      oblateness: 0.91,
    },
    ...PROJECT_MEDIA_PLACEHOLDERS.phishguard,
  },
  {
    id: 'farmrent',
    order: '03',
    name: 'FarmRent',
    roleType: 'Individual Project',
    summary: 'Farm equipment rental.',
    description:
      'An individual farm equipment rental application built with React, TypeScript, and Supabase. Live deployment URL, repository link, and screenshots are reserved as placeholders.',
    techStack: ['React', 'TypeScript', 'Supabase'],
    planet: {
      label: 'MARS // FARMRENT',
      primaryColor: '#a44d30',
      secondaryColor: '#5e2c1e',
      atmosphereColor: '#e28b63',
      ringColor: '#94a3b8',
      accentHex: '#d97c54',
      accentClass: 'from-orange-300 via-amber-200 to-stone-300',
      textureSeed: 'mars',
      position: [3.0, 0.12, -42],
      radius: 2.1,
      ringTilt: [1.22, 0.38, -0.12],
      hasRings: false,
      hasMoon: false,
    },
    ...PROJECT_MEDIA_PLACEHOLDERS.farmrent,
  },
];

export interface SkillNode {
  id: string;
  name: string;
  group: 'Languages' | 'Frontend' | 'Backend' | 'Data & Cloud';
  /** Percentage coordinates (0–100) on the SVG constellation canvas */
  x: number;
  y: number;
  size: number;
}

export interface SkillEdge {
  from: string;
  to: string;
}

export const SKILL_GROUPS: Array<{
  name: SkillNode['group'];
  color: string;
  glow: string;
}> = [
  { name: 'Languages', color: '#e8c499', glow: 'rgba(232, 196, 153, 0.45)' },
  { name: 'Frontend', color: '#8cd3f5', glow: 'rgba(140, 211, 245, 0.45)' },
  { name: 'Backend', color: '#cbd5e1', glow: 'rgba(203, 213, 225, 0.42)' },
  { name: 'Data & Cloud', color: '#a5b4fc', glow: 'rgba(165, 180, 252, 0.42)' },
];

export const SKILLS: SkillNode[] = [
  // Languages constellation (left-upper arc)
  { id: 'java', name: 'Java', group: 'Languages', x: 14, y: 24, size: 7.5 },
  { id: 'python', name: 'Python', group: 'Languages', x: 26, y: 15, size: 7.5 },
  { id: 'cpp', name: 'C++', group: 'Languages', x: 11, y: 50, size: 6.5 },
  { id: 'javascript', name: 'JavaScript', group: 'Languages', x: 31, y: 39, size: 8 },

  // Frontend constellation (center-upper arc)
  { id: 'html', name: 'HTML', group: 'Frontend', x: 47, y: 18, size: 6.5 },
  { id: 'css', name: 'CSS', group: 'Frontend', x: 60, y: 27, size: 6.5 },
  { id: 'react', name: 'React', group: 'Frontend', x: 50, y: 45, size: 8.5 },

  // Backend constellation (right arc)
  { id: 'node', name: 'Node.js', group: 'Backend', x: 75, y: 22, size: 7.5 },
  { id: 'express', name: 'Express', group: 'Backend', x: 88, y: 38, size: 7 },
  { id: 'flask', name: 'Flask', group: 'Backend', x: 73, y: 53, size: 7 },

  // Data & Cloud constellation (lower bridge)
  { id: 'mysql', name: 'MySQL', group: 'Data & Cloud', x: 25, y: 74, size: 7 },
  { id: 'mongodb', name: 'MongoDB', group: 'Data & Cloud', x: 43, y: 80, size: 7.5 },
  { id: 'firebase', name: 'Firebase', group: 'Data & Cloud', x: 62, y: 78, size: 7 },
  { id: 'supabase', name: 'Supabase', group: 'Data & Cloud', x: 81, y: 72, size: 7.5 },
];

export const SKILL_EDGES: SkillEdge[] = [
  // Languages cluster
  { from: 'java', to: 'python' },
  { from: 'java', to: 'cpp' },
  { from: 'java', to: 'javascript' },
  { from: 'python', to: 'javascript' },
  { from: 'cpp', to: 'javascript' },

  // Frontend cluster
  { from: 'html', to: 'css' },
  { from: 'html', to: 'react' },
  { from: 'css', to: 'react' },

  // Backend cluster
  { from: 'node', to: 'express' },
  { from: 'node', to: 'flask' },
  { from: 'express', to: 'flask' },

  // Data & Cloud cluster
  { from: 'mysql', to: 'mongodb' },
  { from: 'mongodb', to: 'firebase' },
  { from: 'firebase', to: 'supabase' },

  // Cross-constellation bridges
  { from: 'javascript', to: 'react' },
  { from: 'javascript', to: 'html' },
  { from: 'react', to: 'node' },
  { from: 'python', to: 'flask' },
  { from: 'react', to: 'supabase' },
  { from: 'node', to: 'mongodb' },
  { from: 'flask', to: 'mysql' },
  { from: 'express', to: 'supabase' },
  { from: 'javascript', to: 'firebase' },
];

export const BEYOND_CODE = [
  'Anchoring events',
  'Designing posters',
  'Bringing teams together',
] as const;

export interface MissionLogEntry {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  status: string;
  accent: string;
  kind: 'education' | 'hackathon' | 'sprint';
}

export const MISSION_LOG: MissionLogEntry[] = [
  {
    id: 'be-it',
    tag: 'Education // Expected 2028',
    title: 'B.E. Information Technology',
    subtitle: 'Amrutvahini College of Engineering, Sangamner',
    status: 'Third Year • CGPA 9.45',
    accent: '#e8c499',
    kind: 'education',
  },
  {
    id: 'sih-2025',
    tag: 'SIH 2025',
    title: 'Dhartivani',
    subtitle: 'Smart India Hackathon 2025',
    status: 'College-level shortlist',
    accent: '#8cd3f5',
    kind: 'hackathon',
  },
  {
    id: 'sih-2026',
    tag: 'SIH 2026',
    title: 'KrishiSanjivani',
    subtitle: 'Smart India Hackathon 2026',
    status: 'Result awaited',
    accent: '#cbd5e1',
    kind: 'hackathon',
  },
  {
    id: 'aithon',
    tag: 'AIthon',
    title: 'Exam Cheating Detection',
    subtitle: 'AIthon Hackathon',
    status: 'Participant',
    accent: '#a5b4fc',
    kind: 'hackathon',
  },
  {
    id: 'innovation-sprint',
    tag: 'AI and Innovation Sprint',
    title: 'VisionSync',
    subtitle: 'AI and Innovation Sprint',
    status: 'Participant',
    accent: '#d6c1a3',
    kind: 'sprint',
  },
];

export interface TrainingItem {
  id: string;
  provider: string;
  title: string;
  category: string;
  accent: string;
  certificateUrl: string | null;
}

export const EDUSKILLS_INTERNSHIPS: TrainingItem[] = [
  {
    id: 'android',
    provider: 'EduSkills Virtual Internship',
    title: 'Android',
    category: 'Mobile Development',
    accent: '#e8c499',
    certificateUrl: null,
  },
  {
    id: 'cloud-genai',
    provider: 'EduSkills Virtual Internship',
    title: 'Cloud GenAI',
    category: 'Cloud & Generative AI',
    accent: '#8cd3f5',
    certificateUrl: null,
  },
  {
    id: 'cybersecurity',
    provider: 'EduSkills Virtual Internship',
    title: 'Cybersecurity',
    category: 'Security Foundations',
    accent: '#cbd5e1',
    certificateUrl: null,
  },
  {
    id: 'java-fullstack',
    provider: 'EduSkills Virtual Internship',
    title: 'Java Full Stack',
    category: 'Full Stack Development',
    accent: '#a5b4fc',
    certificateUrl: null,
  },
  {
    id: 'mern-fullstack',
    provider: 'EduSkills Virtual Internship',
    title: 'MERN Full Stack',
    category: 'Full Stack Development',
    accent: '#d6c1a3',
    certificateUrl: null,
  },
];

export const CERTIFICATIONS: TrainingItem[] = [
  {
    id: 'nptel-java',
    provider: 'NPTEL',
    title: 'Java',
    category: 'Certification Course',
    accent: '#f5f2eb',
    certificateUrl: null,
  },
];

export const PHASE1_PROJECT = PROJECTS[0];
