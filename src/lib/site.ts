export const site = {
  name: 'Madhavi Kshirsagar',
  firstName: 'Madhavi',
  lastName: 'Kshirsagar',
  handle: 'madhavi444',
  brand: 'madhavi.dev',
  email: 'madhavikshirsagar444@gmail.com',
  location: 'Maharashtra, India',
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  url: 'https://madhavikshirsagar.vercel.app',
  tagline: 'Full-stack developer building user-friendly web and mobile applications.',
  roles: [
    'Full Stack Developer',
    'Java Developer',
    'React & React Native Developer',
    'Open to Work',
  ],
} as const;

export type SocialKey = 'github' | 'linkedin' | 'source';

export const socials: Record<SocialKey, { label: string; href: string }> = {
  github: { label: 'GitHub', href: 'https://github.com/madhavi444' },
  linkedin: { label: 'LinkedIn', href: 'https://linkedin.com/in/madhavikshirsagar' },
  source: { label: 'Source Code', href: 'https://github.com/madhavi444' },
};

export const socialList: Array<{ label: string; href: string }> = [
  socials.linkedin,
  socials.github,
  socials.source,
];

export const navLinks = [
  { name: 'Home', href: '/#top', menuOnly: true },
  { name: 'About', href: '/#about' },
  { name: 'Services', href: '/#services' },
  { name: 'Work', href: '/#projects' },
  { name: 'Contact', href: '/#contact' },
] as const;
