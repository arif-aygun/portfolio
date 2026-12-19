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
    title: string;
    description: string;
    tags: string[];
    category: string;
    status?: string;
    href?: string;
    liveUrl?: string;
    /** Public product page for something that is not launched yet. */
    siteUrl?: string;
    downloadUrl?: string;
    /** Projects with a preview are featured on the landing page. */
    preview?: ProjectPreview;
}

export const projects: Project[] = [
    {
        title: "TSP Solver",
        description: "Interactive visualization of Traveling Salesman Problem using Graph Theory, Heuristics and Canvas API.",
        tags: ["Algorithms", "Canvas API", "Optimization"],
        href: "https://github.com/arif-aygun/Logistic-Route-Optimizer",
        liveUrl: "https://tsp.arifaygun.com",
        category: "Algorithms",
        preview: {
            kind: "browser",
            images: [
                { src: "/projects/tsp-solver.webp", alt: "Route Optimizer showing a solved route drawn in red across a graph of cities" }
            ]
        }
    },
    {
        title: "LetMeClick",
        description: "Clicker arcade platform on Sui blockchain with zkLogin authentication, XP progression, quests, and on-chain badge rewards.",
        tags: ["Backend", "TypeScript", "Docker", "Sui Move"],
        liveUrl: "https://letmeclick.io",
        category: "Backend"
    },
    {
        title: "Dengimi",
        description: "Turkish-language gaming mouse comparison site that overlays mouse shapes at millimeter scale, finds similar models, and compares size, weight, and sensor differences at a glance.",
        tags: ["Astro", "TypeScript", "Cloudflare Pages", "D1"],
        liveUrl: "https://dengimi.com",
        category: "Full Stack",
        preview: {
            kind: "browser",
            images: [
                { src: "/projects/dengimi-compare.webp", alt: "Two mouse outlines overlaid from the top and the side on a centimeter grid" },
                { src: "/projects/dengimi-similar.webp", alt: "Mice ranked by similarity to the Zowie EC2-C" },
                { src: "/projects/dengimi-list.webp", alt: "Filterable list of gaming mice with sizes and weights" }
            ]
        }
    },
    {
        title: "Rise App",
        description: "Private mobile social app in active development, focused on meaningful daily connection rituals and a calm, intentional user experience.",
        tags: ["React Native", "Expo", "TypeScript", "Fastify", "Supabase"],
        status: "In Active Development (Private)",
        category: "Mobile"
    },
    {
        title: "Crema App",
        description: "Mobile app that turns coffee reels into structured brew recipes with ingredients, ordered steps, and timers using a multi-provider AI extraction pipeline with source-language output and on-demand translation.",
        tags: ["React Native", "Expo", "Node.js", "Express", "Prisma"],
        status: "In Active Development (Pre-launch)",
        category: "Mobile",
        siteUrl: "https://moondayapps.com/crema/",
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
        title: "Enterprise Inventory System",
        description: "Designed with strict Object-Oriented Analysis (OOAD). Utilizes Inheritance for item categorization and Interfaces for database abstraction.",
        tags: ["Java (OOP)", "Design Patterns", "UML Architecture"],
        href: "https://github.com/arif-aygun/EYS",
        category: "Desktop"
    },
    {
        title: "Midnight Guardian",
        description: "Real-time productivity tool with Windows API integration for activity tracking and focused work sessions.",
        tags: ["Node.js", "Windows API"],
        href: "https://github.com/arif-aygun/midnight-guardian",
        downloadUrl: "https://github.com/arif-aygun/midnight-guardian/releases",
        category: "Desktop"
    },

    {
        title: "Base Genius Quiz",
        description: "Decentralized quiz application on Base L2. Led development and architected the backend, featuring smart contract rewards and Web3 authentication.",
        tags: ["Project Lead", "Backend", "dApp"],
        href: "https://github.com/arif-aygun/base-genius",
        liveUrl: "https://base-genius.vercel.app",
        category: "Web3",
        preview: {
            kind: "browser",
            images: [
                { src: "/projects/base-genius.webp", alt: "Base Genius weekly quiz start screen" }
            ]
        }
    },
    {
        title: "MES-Chatbot",
        description: "Telegram bot integration with Express server, Firebase Firestore, and automated notification scheduling using node-schedule.",
        tags: ["Node.js", "Express", "Firebase", "Telegraf"],
        href: "https://github.com/arif-aygun/MES-Chatbot-public",
        category: "Backend"
    },
    {
        title: "CharityZone",
        description: "Discord bot for searching and learning about charity organizations with slash commands, maintenance mode, and comprehensive logging.",
        tags: ["Node.js", "Discord.js", "JavaScript"],
        href: "https://github.com/arif-aygun/CharityZone",
        category: "Backend"
    },
    {
        title: "Autonomous Payload System",
        description: "Autonomous object detection & trajectory calculation system for competition UAVs using OpenCV.",
        tags: ["Computer Vision", "Python", "Embedded"],
        href: "https://github.com/GTU-Kuzgun/kuzgun_2025",
        category: "Systems"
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
