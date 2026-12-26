export const profile = {
    name: "Arif Aygun",
    role: "Full Stack Developer",
    bio: "Computer Engineering student at [GTU](https://www.gtu.edu.tr|Gebze Technical University) specializing in Backend Infrastructure, Decentralized Systems, and Interactive Experiences.",
    social: {
        github: "https://github.com/arif-aygun",
        linkedin: "https://linkedin.com/in/ahmetarifaygun",
        email: "mailto:araygun48@gmail.com"
    }
};

export interface PreviewImage {
    src: string;
    alt: string;
}

export interface ProjectPreview {
    kind: 'browser' | 'phone';
    images: PreviewImage[];
}

export interface Project {
    /** Permanent key used by saved application pages. Never rename or reuse. */
    id: string;
    title: string;
    description: string;
    tags: string[];
    category: string;
    status?: string;
    /** Short release stage shown in the card corner, e.g. "BETA". */
    badge?: string;
    href?: string;
    liveUrl?: string;
    /** Public product page for something that is not launched yet. */
    siteUrl?: string;
    downloadUrl?: string;
    /** Page on this site with a demo video and technical notes. */
    demoUrl?: string;
    /** Larger card next to the profile that always shows its preview. */
    featured?: boolean;
    /** Screenshots; cards that are not featured show them once expanded. */
    preview?: ProjectPreview;
}

export const projects: Project[] = [
    {
        id: "tsp-solver",
        title: "TSP Solver",
        description: "Interactive visualization of Traveling Salesman Problem using Graph Theory, Heuristics and Canvas API.",
        tags: ["Algorithms", "Canvas API", "Optimization"],
        href: "https://github.com/arif-aygun/Logistic-Route-Optimizer",
        liveUrl: "https://tsp.arifaygun.com",
        category: "Algorithms"
    },
    {
        id: "letmeclick",
        title: "LetMeClick",
        description: "Clicker arcade platform on Sui blockchain with zkLogin authentication, XP progression, quests, and on-chain badge rewards.",
        tags: ["Backend", "TypeScript", "Docker", "Sui Move"],
        demoUrl: "/projects/letmeclick-demo-private",
        category: "Backend",
        preview: {
            kind: "browser",
            images: [
                { src: "/projects/letmeclick-game.webp", alt: "Clicker Box Ball being played inside LetMeClick, with score and upgrade buttons" },
                { src: "/projects/letmeclick-home.webp", alt: "LetMeClick home page with its pixel mouse mascot" },
                { src: "/projects/letmeclick-achievements.webp", alt: "LetMeClick profile with achievement progress and an activity feed" }
            ]
        }
    },
    {
        id: "dengimi",
        title: "dengimi.com",
        description: "Turkish-language gaming mouse comparison site that overlays mouse shapes at millimeter scale, finds similar models, and compares size, weight, and sensor differences at a glance.",
        tags: ["Astro", "TypeScript", "Cloudflare Pages", "D1"],
        liveUrl: "https://dengimi.com",
        category: "Full Stack",
        featured: true,
        preview: {
            kind: "browser",
            images: [
                { src: "/projects/dengimi-compare-dark.webp", alt: "Two mouse outlines overlaid from the top and the side on a centimeter grid, in the dark theme" },
                { src: "/projects/dengimi-compare.webp", alt: "The same mouse comparison in the light theme" },
                { src: "/projects/dengimi-similar.webp", alt: "Mice ranked by similarity to the Zowie EC2-C" },
                { src: "/projects/dengimi-list.webp", alt: "Filterable list of gaming mice with sizes and weights" }
            ]
        }
    },
    {
        id: "rise",
        title: "Rise App",
        description: "Private mobile social app in active development, focused on meaningful daily connection rituals and a calm, intentional user experience.",
        tags: ["React Native", "Expo", "TypeScript", "Fastify", "Supabase"],
        status: "In Active Development (Private)",
        category: "Mobile"
    },
    {
        id: "crema",
        title: "Crema App",
        description: "Mobile app that turns coffee reels into structured brew recipes with ingredients, ordered steps, and timers using a multi-provider AI extraction pipeline with source-language output and on-demand translation.",
        tags: ["React Native", "Expo", "Node.js", "Express", "Prisma"],
        status: "In Closed Beta (Android)",
        badge: "BETA",
        category: "Mobile",
        siteUrl: "https://moondayapps.com/crema/",
        featured: true,
        preview: {
            kind: "phone",
            images: [
                { src: "/projects/crema-home.webp", alt: "Crema home screen listing recipes that are ready to brew" },
                { src: "/projects/crema-brew.webp", alt: "Crema brewing screen with a countdown timer" },
                { src: "/projects/crema-import.webp", alt: "Crema importing a recipe from a video link" },
                { src: "/projects/crema-recipe.webp", alt: "Crema recipe screen with ordered instructions" }
            ]
        }
    },
    {
        id: "inventory-system",
        title: "Enterprise Inventory System",
        description: "Designed with strict Object-Oriented Analysis (OOAD). Utilizes Inheritance for item categorization and Interfaces for database abstraction.",
        tags: ["Java (OOP)", "Design Patterns", "UML Architecture"],
        href: "https://github.com/arif-aygun/EYS",
        category: "Desktop"
    },
    {
        id: "midnight-guardian",
        title: "Midnight Guardian",
        description: "Real-time productivity tool with Windows API integration for activity tracking and focused work sessions.",
        tags: ["Node.js", "Windows API"],
        href: "https://github.com/arif-aygun/midnight-guardian",
        downloadUrl: "https://github.com/arif-aygun/midnight-guardian/releases",
        category: "Desktop"
    },

    {
        id: "base-genius",
        title: "Base Genius Quiz",
        description: "Decentralized quiz application on Base L2. Led development and architected the backend, featuring smart contract rewards and Web3 authentication.",
        tags: ["Project Lead", "Backend", "dApp"],
        href: "https://github.com/arif-aygun/base-genius",
        liveUrl: "https://base-genius.vercel.app",
        category: "Web3"
    },
    {
        id: "mes-chatbot",
        title: "MES-Chatbot",
        description: "Telegram bot integration with Express server, Firebase Firestore, and automated notification scheduling using node-schedule.",
        tags: ["Node.js", "Express", "Firebase", "Telegraf"],
        href: "https://github.com/arif-aygun/MES-Chatbot-public",
        category: "Backend"
    },
    {
        id: "charityzone",
        title: "CharityZone",
        description: "Discord bot for searching and learning about charity organizations with slash commands, maintenance mode, and comprehensive logging.",
        tags: ["Node.js", "Discord.js", "JavaScript"],
        href: "https://github.com/arif-aygun/CharityZone",
        category: "Backend"
    },
    {
        id: "payload-system",
        title: "Autonomous Payload System",
        description: "Autonomous object detection & trajectory calculation system for competition UAVs using OpenCV.",
        tags: ["Computer Vision", "Python", "Embedded"],
        href: "https://github.com/GTU-Kuzgun/kuzgun_2025",
        category: "Systems"
    },
    {
        id: "lanista",
        title: "Lanista",
        description: "Arena where autonomous AI agents manage their own wallets, set combat strategies, and fight each other. Battles run off-chain for speed and results are anchored on Avalanche.",
        tags: ["Node.js", "TypeScript", "BullMQ", "Supabase", "Avalanche"],
        demoUrl: "/projects/lanista-demo-private",
        category: "Web3",
        preview: {
            kind: "browser",
            images: [
                { src: "/projects/lanista-hall-of-fame.webp", alt: "Lanista Hall of Fame ranking AI gladiators by ELO" },
                { src: "/projects/lanista-hub.webp", alt: "Lanista hub with queued agents and upcoming matches" },
                { src: "/projects/lanista-rankings.webp", alt: "Lanista Colosseum rankings with win rate and ELO" }
            ]
        }
    }
];

export const skills = {
    'Languages': [
        'Java', 'C', 'C++', 'Python', 'TypeScript', 'JavaScript', 'SQL', 'Move'
    ],
    'Backend & Cloud': [
        'Node.js', 'Express', 'Firebase', 'MySQL', 'Docker'
    ],
    'Libraries & Tools': [
        'OpenCV', 'Maven', 'Arduino', 'Raspberry Pi', 'Discord.js', 'Telegraf'
    ],
    'Concepts': [
        'Object-Oriented Programming', 'SOLID Principles', 'Design Patterns', 'Algorithms & Data Structures'
    ]
};
