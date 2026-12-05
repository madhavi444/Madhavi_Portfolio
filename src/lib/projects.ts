export interface ProjectStat {
  value: string;
  label: string;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  type: string;
  role: string;
  tech: string[];
  description: string;
  overview: string;
  architecture: string;
  implementation: string;
  stats: ProjectStat[];
  myRole: string[];
  images: string[];
  hoverImage: string;
  github: string;
  liveUrl: string;
}

const projects: Project[] = [
  {
    id: 1,
    slug: 'rental',
    title: 'Property Rental Management System',
    type: 'Full Stack Rental Platform',
    role: 'Full Stack Developer',
    tech: ['React Native', 'React', 'Spring Boot', 'MySQL', 'REST APIs'],
    description:
      'A rental platform that simplifies property listing, booking and management. Tenants and owners use a mobile app, and an admin panel gives full control behind the scenes.',
    overview:
      'A full-stack rental management system built to simplify how properties are listed, booked and managed. Tenants and owners use a React Native mobile app, while a React-based admin panel gives administrators oversight of the whole platform.',
    architecture:
      'The system has three parts: a React Native mobile app for tenants and owners, a React admin panel, and a Spring Boot backend backed by a MySQL database. Both front ends talk to the backend through secure REST APIs.',
    implementation:
      'The Spring Boot REST APIs cover user authentication, property listing, search and filtering, booking requests and an owner dashboard. MySQL stores the users, properties and bookings. The project was built over about six months.',
    stats: [
      { value: '3', label: 'Parts: mobile app, admin panel, API' },
      { value: 'REST', label: 'Secure Spring Boot APIs' },
      { value: '6 mo', label: 'Project duration' },
    ],
    myRole: [
      'Built a full-stack rental management system for property listing, booking and management.',
      'Developed the React Native mobile app for tenants and owners.',
      'Built the React-based admin panel.',
      'Implemented secure REST APIs with Spring Boot and MySQL.',
      'Covered user authentication, property listing, search and filtering, booking requests and the owner dashboard.',
    ],
    images: ['/Projects/rental/1.webp'],
    hoverImage: '/Projects/rental/1.webp',
    github: 'https://github.com/madhavi444',
    liveUrl: '',
  },
  {
    id: 2,
    slug: 'voice-to-text',
    title: 'Voice-to-Text Converter Using NLP',
    type: 'Desktop NLP Application',
    role: 'Developer',
    tech: ['Speech Recognition', 'NLP', 'Desktop Application'],
    description:
      'A desktop app that listens to spoken language and turns it into text, built to make transcription more accurate and speech easier to access as written text.',
    overview:
      'A desktop application that converts spoken language into text using speech recognition and NLP techniques. It was built to improve transcription accuracy and accessibility.',
    architecture:
      'The app captures audio on the desktop and processes it in real time. Speech recognition turns the audio into words, and NLP techniques are used to generate the final text.',
    implementation:
      'Real-time audio processing feeds the speech recognition step, and NLP techniques are applied to improve the accuracy of the text that is generated. The project was built over about six months.',
    stats: [
      { value: 'Real-time', label: 'Audio processing' },
      { value: 'NLP', label: 'Speech recognition techniques' },
      { value: '6 mo', label: 'Project duration' },
    ],
    myRole: [
      'Built a desktop application that converts spoken language into text.',
      'Used speech recognition and NLP techniques for transcription.',
      'Implemented real-time audio processing and text generation.',
      'Worked to improve transcription accuracy and accessibility.',
    ],
    images: ['/Projects/voice-to-text/1.webp'],
    hoverImage: '/Projects/voice-to-text/1.webp',
    github: '',
    liveUrl: '',
  },
  {
    id: 3,
    slug: 'hospital-web-page',
    title: 'Saideep Hospital Information Web Page',
    type: 'Healthcare Website',
    role: 'Web Developer',
    tech: ['HTML', 'CSS', 'JavaScript'],
    description:
      'A responsive website for a hospital where patients can quickly find services, specialties, doctor information and appointment details.',
    overview:
      'A responsive healthcare information website for Saideep Hospital. It helps patients find the hospital services, specialties, doctor information and appointment details they are looking for.',
    architecture:
      'A responsive front-end website built with HTML, CSS and JavaScript. The layout adapts so the content stays readable on phones, tablets and desktops.',
    implementation:
      'The pages are organised around what patients look for first: hospital services, specialties, doctor information and how to book an appointment. The project was built over about six months.',
    stats: [
      { value: '4', label: 'Areas: services, specialties, doctors, appointments' },
      { value: 'Responsive', label: 'Works on every screen size' },
      { value: '6 mo', label: 'Project duration' },
    ],
    myRole: [
      'Designed and developed a responsive healthcare information website.',
      'Covered hospital services, specialties, doctor information and appointment details.',
      'Built the site with HTML, CSS and JavaScript.',
    ],
    images: ['/Projects/hospital/1.webp'],
    hoverImage: '/Projects/hospital/1.webp',
    github: '',
    liveUrl: '',
  },
];
export function getAllProjects(): Project[] {
  return projects;
}
export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
export function getAdjacentProjects(slug: string): { prev?: Project; next?: Project } {
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) return {};
  return {
    prev: projects[(idx - 1 + projects.length) % projects.length],
    next: projects[(idx + 1) % projects.length],
  };
}
