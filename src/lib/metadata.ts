import { Metadata } from 'next';

export const siteMetadata: Metadata = {
  title: {
    default: 'Madhavi Kshirsagar | Full Stack Developer',
    template: '%s | Madhavi Kshirsagar',
  },
  description:
    'Madhavi Kshirsagar is a full-stack developer from Maharashtra, India, building web and mobile apps with Java, Spring Boot, React, React Native and MySQL.',
  keywords: [
    'Madhavi Kshirsagar',
    'Full Stack Developer',
    'Java Developer',
    'Spring Boot',
    'React',
    'React Native',
    'MySQL',
    'Backend Developer',
    'Software Engineer',
    'Portfolio',
  ],
  authors: [
    {
      name: 'Madhavi Dinesh Kshirsagar',
    },
  ],
  creator: 'Madhavi Kshirsagar',
  metadataBase: new URL('https://madhavikshirsagar.vercel.app'),
  alternates: {
    canonical: './',
  },
  openGraph: {
    title: 'Madhavi Kshirsagar | Full Stack Developer',
    description:
      'Full-stack developer from Maharashtra, India. Java, Spring Boot, React and React Native apps, from the database to the mobile screen.',
    url: 'https://madhavikshirsagar.vercel.app',
    siteName: 'Madhavi Kshirsagar Portfolio',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Madhavi Kshirsagar | Full Stack Developer',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Madhavi Kshirsagar | Full Stack Developer',
    description:
      'Full-stack developer from Maharashtra, India. Java, Spring Boot, React and React Native apps, from the database to the mobile screen.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};
