export const profile = {
    name: "Arif Aygun",
    role: "Full Stack Developer",
    bio: "Computer Engineering student at [GTU](https://www.gtu.edu.tr|Gebze Technical University). Focused on backend, building web and mobile apps.",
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
    /** One short sentence, shown where the project is only listed. */
    summary: string;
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
    /** Narrated product video on another site. */
    videoUrl?: string;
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
        summary: "App that shows the Traveling Salesman Problem step by step.",
        description: "Interactive app that shows the Traveling Salesman Problem step by step. The user draws cities and roads, then the app computes shortest paths with Floyd-Warshall and builds a tour with the nearest neighbor heuristic.",
        tags: ["Algorithms", "React", "Optimization"],
        href: "https://github.com/arif-aygun/Logistic-Route-Optimizer",
        liveUrl: "https://tsp.arifaygun.com",
        category: "Algorithms"
    },
    {
        id: "letmeclick",
        title: "LetMeClick",
        summary: "XP, missions and on-chain badges for clicker games.",
        description: "Reward platform for clicker games. The Express API processes regular requests from players to calculate XP, levels and daily streaks, checks missions and issues badges on Sui.",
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
        summary: "Site that compares the shape and size of gaming mice.",
        description: "Turkish-language site for comparing gaming mice. It overlays outlines traced from product photos at millimeter scale and ranks similar models by size, weight and shape.",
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
        id: "crema",
        title: "Crema App",
        summary: "Mobile app that turns coffee videos into step-by-step recipes.",
        description: "Mobile app that turns a coffee video link into a recipe with ingredients, steps and timers. The backend processes the video's text and speech with AI, queues imports in the background and matches recipes to the ingredients a user has at home.",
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
        summary: "Java desktop app for tracking devices and assignments.",
        description: "Java desktop app for tracking devices and who they are assigned to. Requirements came from client interviews and the design was done in UML, with screens and MySQL queries in separate layers.",
        tags: ["Java (OOP)", "Design Patterns", "UML Architecture"],
        href: "https://github.com/arif-aygun/EYS",
        category: "Desktop"
    },
    {
        id: "midnight-guardian",
        title: "Midnight Guardian",
        summary: "Windows app that closes distracting apps.",
        description: "Desktop app that closes distracting apps late at night. It watches the active window, warns first or closes right away depending on the chosen rules, and can shut the computer down at a set time.",
        tags: ["Node.js", "Electron"],
        href: "https://github.com/arif-aygun/midnight-guardian",
        downloadUrl: "https://github.com/arif-aygun/midnight-guardian/releases",
        category: "Desktop"
    },

    {
        id: "base-genius",
        title: "Base Genius Quiz",
        summary: "Weekly quiz that gives an NFT badge for a perfect score.",
        description: "Weekly quiz about the Base network. Answers are checked on the server, and a user with a perfect score can claim an NFT badge using a signature from the server.",
        tags: ["Project Lead", "Backend", "dApp"],
        href: "https://github.com/arif-aygun/base-genius",
        liveUrl: "https://base-genius.vercel.app",
        category: "Web3"
    },
    {
        id: "mes-chatbot",
        title: "MES-Chatbot",
        summary: "Telegram bot that sends scheduled notifications.",
        description: "Telegram bot that sends scheduled notifications. Notifications are stored in Firestore, and changes there update the schedule without restarting the bot.",
        tags: ["Node.js", "Express", "Firebase", "Telegraf"],
        href: "https://github.com/arif-aygun/MES-Chatbot-public",
        category: "Backend"
    },
    {
        id: "charityzone",
        title: "CharityZone",
        summary: "Discord bot for searching charities.",
        description: "Bot for searching charities from inside Discord. Commands load from separate files, users can report bugs, and there is a maintenance mode and a log channel.",
        tags: ["Node.js", "Discord.js", "JavaScript"],
        href: "https://github.com/arif-aygun/CharityZone",
        category: "Backend"
    },
    {
        id: "payload-system",
        title: "Autonomous Payload System",
        summary: "Target detection and payload drop software for a competition UAV.",
        description: "Payload drop software for a competition UAV. It detects colored targets from the camera with OpenCV, calculates the drop point from altitude and speed, and releases the payload with servo motors.",
        tags: ["Computer Vision", "Python", "Embedded"],
        href: "https://github.com/GTU-Kuzgun/kuzgun_2025",
        category: "Systems"
    },
    {
        id: "lanista",
        title: "Lanista",
        summary: "Arena where AI agents fight each other.",
        description: "Arena where AI agents fight using their own strategies. Matches are paired by ELO, run off-chain in a BullMQ queue, and a separate queue writes the results to Avalanche in order.",
        tags: ["Node.js", "TypeScript", "BullMQ", "Supabase", "Avalanche"],
        videoUrl: "https://youtu.be/rzbZJ3wIoM0",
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
