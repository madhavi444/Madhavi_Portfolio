'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { useReducedMotion } from '@/lib/useReducedMotion';
import AnimatedHeading from '@/components/ui/AnimateHeading';
import ScrollWordReveal from '@/components/ui/ScrollWordReveal';

export interface TechItem {
  name: string;
  category: 'frontend' | 'backend' | 'database' | 'tools';
  /** Main logo URL (online by default, so nothing needs to be in /public) */
  icon: string;
  /** Optional second option, tried if `icon` fails. Can be a local file like '/Services/mylogo.svg' */
  fallback?: string;
  /** Set true for dark logos that disappear on the dark background (e.g. GitHub) */
  invert?: boolean;
  level?: string;
  description?: string;
}

export interface StackCategory {
  id: string;
  title: string;
  label?: string;
  description?: string;
  technologies: TechItem[];
}

/*
 * HOW TO ADD / CHANGE A LOGO
 * --------------------------
 * Option 1 (online, no files needed): use dev('folder/file-name') with a name from
 *           https://devicon.dev  e.g. dev('python/python-original')
 * Option 2 (your own file): put the file in  public/Services/  and set
 *           icon: '/Services/yourfile.svg'   (name must match exactly, case-sensitive)
 * You can use one as `icon` and the other as `fallback`.
 */
const dev = (path: string) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${path}.svg`;

export const STACK_SECTIONS: StackCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend & mobile',
    technologies: [
      {
        name: 'HTML',
        category: 'frontend',
        icon: dev('html5/html5-original'),
        fallback: '/Services/html.svg',
      },
      {
        name: 'CSS',
        category: 'frontend',
        icon: dev('css3/css3-original'),
        fallback: '/Services/css.svg',
      },
      {
        name: 'JavaScript',
        category: 'frontend',
        icon: dev('javascript/javascript-original'),
        fallback: '/Services/js.png',
      },
      {
        name: 'React',
        category: 'frontend',
        icon: dev('react/react-original'),
        fallback: '/Services/react.png',
      },
      {
        name: 'React Native',
        category: 'frontend',
        icon: dev('react/react-original'),
        fallback: '/Services/reactnative.svg',
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    technologies: [
      {
        name: 'Java',
        category: 'backend',
        icon: dev('java/java-original'),
        fallback: '/Services/java.svg',
      },
      {
        name: 'Spring Boot',
        category: 'backend',
        icon: dev('spring/spring-original'),
        fallback: '/Services/springboot.svg',
      },
      {
        name: 'C#',
        category: 'backend',
        icon: dev('csharp/csharp-original'),
        fallback: '/Services/csharp.svg',
      },
      {
        name: 'ASP.NET',
        category: 'backend',
        icon: dev('dotnetcore/dotnetcore-original'),
        fallback: '/Services/dotnet.svg',
      },
      {
        name: '.NET',
        category: 'backend',
        icon: dev('dotnetcore/dotnetcore-original'),
        fallback: '/Services/dotnet.svg',
      },
    ],
  },
  {
    id: 'database',
    title: 'Database',
    technologies: [
      {
        name: 'MySQL',
        category: 'database',
        icon: dev('mysql/mysql-original'),
        fallback: '/Services/mysql.svg',
      },
      {
        name: 'SQL',
        category: 'database',
        icon: dev('microsoftsqlserver/microsoftsqlserver-original'),
        fallback: '/Services/sql.svg',
      },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    technologies: [
      {
        name: 'Git',
        category: 'tools',
        icon: dev('git/git-original'),
        fallback: '/Services/git.png',
      },
      {
        name: 'GitHub',
        category: 'tools',
        icon: dev('github/github-original'),
        fallback: '/Services/github.svg',
        invert: true,
      },
      {
        name: 'VS Code',
        category: 'tools',
        icon: dev('vscode/vscode-original'),
        fallback: '/Services/vscode.svg',
      },
      {
        name: 'Postman',
        category: 'tools',
        icon: dev('postman/postman-original'),
        fallback: '/Services/postman-icon.svg',
      },
      {
        name: 'Linux',
        category: 'tools',
        icon: dev('linux/linux-original'),
        fallback: '/Services/linux.svg',
      },
    ],
  },
];

const BENTO_SPAN: Record<string, string> = {
  frontend: 'md:col-span-12 lg:col-span-7',
  backend: 'md:col-span-6 lg:col-span-5',
  database: 'md:col-span-6 lg:col-span-5',
  tools: 'md:col-span-12 lg:col-span-7',
};

/**
 * Logo with 3 stages: main icon -> fallback -> letter badge.
 * Uses a plain <img> so it never depends on next/image config or SVG rules.
 */
function TechIcon({ tech }: { tech: TechItem }) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  const src = stage === 0 ? tech.icon : stage === 1 ? tech.fallback : undefined;

  if (stage === 2 || !src) {
    return (
      <span
        aria-hidden="true"
        className="w-full h-full flex items-center justify-center rounded-lg bg-white/10 text-cream text-sm font-semibold"
      >
        {tech.name.charAt(0)}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src}
      src={src}
      alt=""
      width={40}
      height={40}
      loading="eager"
      decoding="async"
      onError={() => setStage((s) => (s === 0 && tech.fallback ? 1 : 2))}
      className={`w-full h-full object-contain opacity-90 group-hover:opacity-100 transition duration-300 ${
        tech.invert ? 'invert' : 'grayscale-[0.55] group-hover:grayscale-0'
      }`}
    />
  );
}

const TechStack = () => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const reduced = useReducedMotion();

  const headingWords = [{ t: 'What' }, { t: 'I' }, { t: 'reach', serif: true }, { t: 'for' }];
  const descriptionText = 'These are the tools I use most often.';

  const filterOptions = [
    { id: 'all', label: 'All Categories' },
    { id: 'frontend', label: 'Frontend & Mobile' },
    { id: 'backend', label: 'Backend' },
    { id: 'database', label: 'Database' },
    { id: 'tools', label: 'Tools' },
  ];

  const visibleSections =
    activeFilter === 'all'
      ? STACK_SECTIONS
      : STACK_SECTIONS.filter((sec) => sec.id === activeFilter);

  useGSAP(
    () => {
      if (reduced) return;
      sectionRefs.current.forEach((section, index) => {
        if (!section) return;
        const items = section.querySelectorAll('.tech-item');
        const title = titleRefs.current[index];

        if (title) {
          gsap.fromTo(
            title,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 90%',
                end: 'top 70%',
                scrub: 0.5,
              },
            },
          );
        }

        if (items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.05,
              duration: 0.6,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 90%',
                end: 'top 70%',
                scrub: 0.5,
              },
            },
          );
        }
      });
    },
    { scope: containerRef, dependencies: [activeFilter, reduced] },
  );

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [activeFilter]);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        !window.matchMedia('(hover: hover)').matches)
    ) {
      return;
    }
    const img = e.currentTarget.querySelector('img');
    if (!img) return;
    gsap.to(img, { y: -3, scale: 1.12, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        !window.matchMedia('(hover: hover)').matches)
    ) {
      return;
    }
    const img = e.currentTarget.querySelector('img');
    if (!img) return;
    gsap.to(img, { y: 0, scale: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
  };

  return (
    <section
      ref={containerRef}
      id="tech-stack"
      className="bg-ink text-light pt-12 pb-16 md:pt-32 md:pb-20 rounded-b-4xl overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 md:px-12 lg:px-16">
        <div className="mb-10 md:mb-14">
          <AnimatedHeading words={headingWords} className="text-[clamp(2.5rem,7vw,6.5rem)] mb-4" />
          <ScrollWordReveal
            text={descriptionText}
            offset={['start 0.95', 'end 0.7']}
            className="text-base sm:text-lg md:text-xl text-gray-soft font-sans leading-relaxed"
          />
        </div>

        <div
          role="group"
          aria-label="Filter technologies by category"
          className="mb-12 flex flex-wrap gap-2 sm:gap-3 items-center"
        >
          {filterOptions.map((option) => {
            const isActive = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(option.id)}
                className={`text-xs sm:text-sm font-mono tracking-wider px-3.5 py-2.5 sm:py-2 rounded-full border transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-cream text-ink border-cream font-semibold shadow-md'
                    : 'bg-elevated-dark/60 text-gray-soft border-white/10 hover:border-accent/40 hover:text-cream'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5">
          {visibleSections.map((stack, index) => (
            <div
              key={stack.id}
              ref={(el) => {
                sectionRefs.current[index] = el;
              }}
              className={`relative overflow-hidden rounded-[1.75rem] md:rounded-[2rem] border border-surface-border bg-surface-card p-4 min-[400px]:p-5 sm:p-7 md:p-8 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)] ${
                activeFilter === 'all'
                  ? (BENTO_SPAN[stack.id] ?? 'md:col-span-6')
                  : 'md:col-span-12'
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-accent/10 blur-3xl"
              />
              <div className="relative mb-6 flex items-end justify-between gap-4">
                <h3
                  ref={(el) => {
                    titleRefs.current[index] = el;
                  }}
                  className="text-2xl sm:text-3xl font-semibold text-cream tracking-[-0.035em] font-display leading-none"
                >
                  {stack.title}
                </h3>
                <span className="font-mono text-[11px] text-warm-light tracking-widest whitespace-nowrap">
                  {String(stack.technologies.length).padStart(2, '0')} tools
                </span>
              </div>

              <div
                className={`relative grid grid-cols-2 gap-2.5 ${activeFilter === 'all' && stack.id !== 'frontend' && stack.id !== 'tools' ? 'min-[540px]:grid-cols-3 md:grid-cols-2' : 'min-[540px]:grid-cols-3 xl:grid-cols-4'}`}
              >
                {stack.technologies.map((tech) => (
                  <div
                    key={`${stack.id}-${tech.name}`}
                    className="tech-item group flex items-center gap-2.5 p-2.5 sm:p-3 rounded-2xl transition-all duration-300 hover:bg-surface-float border border-white/[0.05] hover:border-accent/40 bg-surface/60"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <div className="w-9 h-9 flex items-center justify-center relative flex-shrink-0">
                      <TechIcon tech={tech} />
                    </div>
                    <p className="text-[13px] font-medium text-cream break-words leading-tight">
                      {tech.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStack;
