import { Member, SkillOffer, SkillSwapState, TimeSlot } from '../types';

function makeSlots(offerId: string, durationMinutes: 30 | 60, dayOffsets: number[], hours: number[], nowMs: number): TimeSlot[] {
  const slots: TimeSlot[] = [];
  dayOffsets.forEach((dayOffset, idx) => {
    const start = new Date(nowMs);
    start.setDate(start.getDate() + dayOffset);
    start.setHours(hours[idx % hours.length], 0, 0, 0);
    const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
    slots.push({
      id: `${offerId}-slot-${idx + 1}`,
      startIso: start.toISOString(),
      endIso: end.toISOString(),
      isBooked: false,
      bookedByMemberId: null,
    });
  });
  return slots;
}

export function createSeedMembers(): Member[] {
  const joinedAt = '2026-09-01T10:00:00.000Z';
  return [
    {
      id: 'mem-ritik',
      name: 'Rifat Nazz',
      rollNumber: '2601030070',
      specialty: 'Web Development & Python',
      bio: 'Full-stack builder focused on React, TypeScript, and Python automation.',
      avatarColor: 'from-indigo-500 to-blue-600',
      initials: 'RN',
      joinedAt,
    },
    {
      id: 'mem-ananya',
      name: 'Ananya',
      rollNumber: 'CS-2026-102',
      specialty: 'Graphic Design',
      bio: 'Visual designer crafting brand systems, posters, and social media kits.',
      avatarColor: 'from-violet-500 to-purple-600',
      initials: 'AN',
      joinedAt,
    },
    {
      id: 'mem-arjun',
      name: 'Arjun',
      rollNumber: 'CS-2026-103',
      specialty: 'Java & DSA',
      bio: 'Competitive programmer mentoring data structures, algorithms, and Java.',
      avatarColor: 'from-blue-500 to-cyan-600',
      initials: 'AR',
      joinedAt,
    },
    {
      id: 'mem-priya',
      name: 'Priya',
      rollNumber: 'CS-2026-104',
      specialty: 'UI/UX Design',
      bio: 'Product designer specializing in Figma wireframes, design systems, and UX.',
      avatarColor: 'from-fuchsia-500 to-indigo-600',
      initials: 'PR',
      joinedAt,
    },
    {
      id: 'mem-rahul',
      name: 'Rahul',
      rollNumber: 'CS-2026-105',
      specialty: 'Video Editing',
      bio: 'Storyteller & editor teaching Premiere Pro, DaVinci Resolve, and pacing.',
      avatarColor: 'from-sky-500 to-indigo-600',
      initials: 'RH',
      joinedAt,
    },
  ];
}

export function createSeedOffers(nowMs = Date.now()): SkillOffer[] {
  const members = createSeedMembers();
  const byId = Object.fromEntries(members.map((m) => [m.id, m]));

  const raw: Array<Omit<SkillOffer, 'mentorName' | 'mentorInitials' | 'mentorAvatarColor' | 'slots'> & { dayOffsets: number[]; hours: number[] }> = [
    {
      id: 'off-1',
      title: 'React & TypeScript Component Architecture',
      mentorId: 'mem-ritik',
      category: 'Web Development',
      difficulty: 'Intermediate',
      duration: 60,
      creditCost: 3,
      rating: 4.9,
      reviewCount: 18,
      description: 'Learn how to structure scalable React apps with strict TypeScript types and custom hooks.',
      dayOffsets: [1, 2, 4, 6],
      hours: [10, 15, 17, 11],
    },
    {
      id: 'off-2',
      title: 'Python Scripting & Automation Basics',
      mentorId: 'mem-ritik',
      category: 'Programming',
      difficulty: 'Beginner',
      duration: 30,
      creditCost: 2,
      rating: 4.7,
      reviewCount: 14,
      description: 'Automate repetitive file tasks, CSV parsing, and CLI utilities using clean Python.',
      dayOffsets: [1, 3, 5],
      hours: [14, 16, 18],
    },
    {
      id: 'off-3',
      title: 'Figma Design Systems & Auto-Layout',
      mentorId: 'mem-priya',
      category: 'Design',
      difficulty: 'Intermediate',
      duration: 60,
      creditCost: 4,
      rating: 4.95,
      reviewCount: 22,
      description: 'Build reusable component libraries, tokens, and responsive frames in Figma.',
      dayOffsets: [1, 2, 3, 5],
      hours: [11, 16, 14, 17],
    },
    {
      id: 'off-4',
      title: 'Brand Identity & Poster Typography',
      mentorId: 'mem-ananya',
      category: 'Design',
      difficulty: 'Beginner',
      duration: 60,
      creditCost: 2,
      rating: 4.8,
      reviewCount: 15,
      description: 'Master visual hierarchy, font pairing, and color contrast for college & club posters.',
      dayOffsets: [2, 4, 6],
      hours: [13, 15, 11],
    },
    {
      id: 'off-5',
      title: 'Dynamic Programming & Graph Patterns',
      mentorId: 'mem-arjun',
      category: 'Programming',
      difficulty: 'Advanced',
      duration: 60,
      creditCost: 5,
      rating: 4.9,
      reviewCount: 27,
      description: 'Break down memoization, BFS/DFS, and shortest-path problems for technical interviews.',
      dayOffsets: [1, 3, 5, 6],
      hours: [18, 19, 17, 16],
    },
    {
      id: 'off-6',
      title: 'Java OOP & Collections Deep Dive',
      mentorId: 'mem-arjun',
      category: 'Programming',
      difficulty: 'Intermediate',
      duration: 30,
      creditCost: 2,
      rating: 4.6,
      reviewCount: 11,
      description: 'Understand interfaces, generics, HashMap internals, and clean object-oriented design.',
      dayOffsets: [2, 4, 6],
      hours: [10, 12, 15],
    },
    {
      id: 'off-7',
      title: 'Cinematic Reels & Pacing in Premiere Pro',
      mentorId: 'mem-rahul',
      category: 'Video Editing',
      difficulty: 'Intermediate',
      duration: 60,
      creditCost: 3,
      rating: 4.85,
      reviewCount: 19,
      description: 'Cut rhythmic edits, sync audio beats, and apply clean color grades for short-form video.',
      dayOffsets: [1, 3, 4, 6],
      hours: [16, 14, 18, 12],
    },
    {
      id: 'off-8',
      title: 'DaVinci Resolve Color Correction 101',
      mentorId: 'mem-rahul',
      category: 'Video Editing',
      difficulty: 'Beginner',
      duration: 30,
      creditCost: 1,
      rating: 4.5,
      reviewCount: 9,
      description: 'Fix exposure, white balance, and skin tones quickly using node-based grading.',
      dayOffsets: [2, 5, 7],
      hours: [15, 11, 16],
    },
    {
      id: 'off-9',
      title: 'Technical Presentation & Pitch Delivery',
      mentorId: 'mem-priya',
      category: 'Communication',
      difficulty: 'Beginner',
      duration: 30,
      creditCost: 1,
      rating: 4.75,
      reviewCount: 12,
      description: 'Structure project demos, handle Q&A confidently, and design crisp slide decks.',
      dayOffsets: [1, 4, 6],
      hours: [12, 17, 14],
    },
    {
      id: 'off-10',
      title: 'DBMS Normalization & SQL Query Tuning',
      mentorId: 'mem-arjun',
      category: 'Academics',
      difficulty: 'Intermediate',
      duration: 60,
      creditCost: 3,
      rating: 4.7,
      reviewCount: 16,
      description: 'Prepare for semester exams with BCNF, indexing, joins, and query optimization.',
      dayOffsets: [2, 3, 5],
      hours: [11, 15, 13],
    },
    {
      id: 'off-11',
      title: 'Notion Second Brain & Exam Sprint Planning',
      mentorId: 'mem-ananya',
      category: 'Productivity',
      difficulty: 'Beginner',
      duration: 30,
      creditCost: 1,
      rating: 4.65,
      reviewCount: 10,
      description: 'Set up weekly study sprints, spaced repetition trackers, and assignment dashboards.',
      dayOffsets: [1, 3, 6],
      hours: [9, 13, 10],
    },
    {
      id: 'off-12',
      title: 'Tailwind CSS Responsive Layouts & Grids',
      mentorId: 'mem-ritik',
      category: 'Web Development',
      difficulty: 'Beginner',
      duration: 30,
      creditCost: 2,
      rating: 4.8,
      reviewCount: 13,
      description: 'Build mobile-first dashboards, cards, and navigation bars rapidly with Tailwind.',
      dayOffsets: [2, 4, 5, 7],
      hours: [16, 11, 15, 13],
    },
  ];

  return raw.map(({ dayOffsets, hours, ...rest }) => {
    const mentor = byId[rest.mentorId];
    return {
      ...rest,
      mentorName: mentor.name,
      mentorInitials: mentor.initials,
      mentorAvatarColor: mentor.avatarColor,
      slots: makeSlots(rest.id, rest.duration, dayOffsets, hours, nowMs),
    };
  });
}

export function createInitialState(nowMs = Date.now()): SkillSwapState {
  const members = createSeedMembers();
  return {
    members,
    activeMemberId: members[0].id,
    offers: createSeedOffers(nowMs),
    bookings: [],
    transactions: [],
    notifications: [
      {
        id: 'notif-welcome',
        title: 'Welcome to SkillSwap',
        message: 'Every member starts with 10 time-credits. Book a session or publish your own skill offer!',
        type: 'info',
        timestamp: new Date(nowMs).toISOString(),
        read: false,
      },
    ],
  };
}
