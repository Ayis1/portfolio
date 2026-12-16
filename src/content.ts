import depleteHome from './assets/deplete-home.webp'
import depletePlayer from './assets/deplete-player.webp'
import platformBrand from './assets/platform-brand.webp'
import platformBrands from './assets/platform-brands.webp'
import platformProducts from './assets/platform-products.webp'
import siteDirectory from './assets/site-directory.webp'
import siteHome from './assets/site-home.webp'
import sitePlans from './assets/site-plans.webp'

export const email = 'johannespedersendk@gmail.com'

/** Where the code for this site lives. */
export const repo = 'https://github.com/Ayis1/portfolio'

/** Every screenshot is 2040 by 1080. */
export type Shot = { src: string; caption: string }

export type Project = {
  slug: string
  title: string
  role: string
  /** One or two sentences for cards. */
  line: string
  intro: string
  link?: { href: string; label: string }
  facts: [term: string, detail: string][]
  shots: Shot[]
  /** Heading for the short points below. */
  pointsTitle: string
  points: { title: string; body: string }[]
  story: { heading: string; body: string }[]
}

export const projects: Project[] = [
  {
    slug: 'adtraction-platform',
    title: 'Adtraction platform',
    role: 'Full-stack developer',
    line: 'A large platform where partners find brands, pick products and follow their earnings. I helped build it, from the interface to the database.',
    intro:
      'Adtraction connects brands with the people who promote them, and this platform is where it all happens. For three and a half years I worked across the whole of it: the screens, the services behind them, the integrations and the tracking.',
    facts: [
      ['Role', 'Full-stack developer'],
      ['When', '2023 to 2026'],
      ['Team', 'Designers and developers, working in Scrum'],
      ['Areas', 'Frontend, backend, tracking, integrations'],
    ],
    shots: [
      { src: platformBrands, caption: 'Finding a brand to promote' },
      { src: platformProducts, caption: 'Searching more than 900,000 products' },
      { src: platformBrand, caption: 'One brand, with the numbers that matter to a partner' },
    ],
    pointsTitle: 'What I did',
    points: [
      {
        title: 'Interface',
        body: 'Built components and design tokens with the designers, and put them together into complete, consistent pages.',
      },
      {
        title: 'Backend',
        body: 'Developed and maintained the services that keep the platform running, and the data they depend on.',
      },
      {
        title: 'Integrations',
        body: "Connected clients' own systems to the platform, from the first conversation with the client to the first leads coming in.",
      },
      {
        title: 'Tracking',
        body: 'Developed and maintained the tracking that links a click to a sale, and a sale to the partner who earned it.',
      },
    ],
    story: [
      {
        heading: 'A lot of data, kept calm',
        body: 'The platform holds more than 2,000 brands and hundreds of thousands of products, each with its own price, stock and commission. All of it has to be easy to search, filter and compare. The goal is an interface that feels like browsing a shop, even with a small mountain of data behind every card.',
      },
      {
        heading: 'From the button to the database',
        body: 'I worked on both sides of the platform. When a page needed something new, I could add it to the database, expose it through the API and build the part that showed it. That meant fewer handovers, and fewer surprises when the pieces met.',
      },
      {
        heading: "Other people's systems",
        body: 'Every client has their own system, with its own rules and its own bad days. I helped build many integrations that take in a lead from a partner, handle it on our side and pass it on to the client. I talked to the clients, wrote the code and helped the partners get started. The hard part is rarely the happy path. It is what happens when the other end answers late, or not at all.',
      },
      {
        heading: 'Every click counts',
        body: 'Partners are paid for the sales they bring in, so tracking is the heart of the product. A mistake there means someone doesn\'t get paid. It taught me to test properly, and to read my own code as if someone else had written it.',
      },
    ],
  },
  {
    slug: 'adtraction-website',
    title: 'Adtraction website',
    role: 'Lead developer',
    line: 'The public face of a European marketing platform. I was the lead developer, from the first component to launch.',
    intro:
      'adtraction.com is where new brands and partners in 13 countries first meet Adtraction. As lead developer, I built it together with the designers, from the very first component to the day it went live.',
    link: { href: 'https://adtraction.com', label: 'Visit adtraction.com' },
    facts: [
      ['Role', 'Lead developer'],
      ['Team', "Adtraction's designers and developers"],
      ['Built with', 'Umbraco, on .NET'],
      ['Reach', '13 countries'],
    ],
    shots: [
      { src: siteHome, caption: 'The home page' },
      { src: sitePlans, caption: 'Plans and pricing' },
      { src: siteDirectory, caption: 'The public brand directory' },
    ],
    pointsTitle: 'What I did',
    points: [
      {
        title: 'Led the build',
        body: 'Planned the work, set the priorities and saw the site through to launch.',
      },
      {
        title: 'Design system',
        body: 'Turned the design into tokens and components that every page could share.',
      },
      {
        title: 'Pages',
        body: 'Combined those components into complete pages, such as the home page, pricing and the brand directory.',
      },
      {
        title: 'Content',
        body: 'Built it in Umbraco, so the content can change without a developer in the room.',
      },
    ],
    story: [
      {
        heading: 'Parts before pages',
        body: 'We started small: colours, spacing and type as design tokens, then buttons, cards and banners. Once those were right, the pages came together quickly. It is also why they still look like they belong to each other.',
      },
      {
        heading: 'Side by side with design',
        body: 'I worked closely with the designers the whole way. Some details were worth chasing to the last pixel and others were not. Talking early, with something real on the screen, made it easy to agree on which was which.',
      },
      {
        heading: 'Built for the next person',
        body: 'The site runs on Umbraco, a content management system built on .NET. A page there is not finished when I stop working on it. It has to hold up when someone swaps the picture, doubles the length of the headline or translates it into Finnish.',
      },
      {
        heading: 'Leading it',
        body: 'Being the lead meant more than writing code. It meant breaking the work into pieces, choosing what to do first, and saying so when an idea would cost more than it was worth.',
      },
    ],
  },
  {
    slug: 'deplete',
    title: 'Deplete',
    role: 'Hobby project',
    line: 'A tool for World of Warcraft that tells you who to invite before the dungeon starts. I built it for my friends and me.',
    intro:
      'In a timed dungeon, one bad invite can cost the group the whole run. Deplete looks players up, compares them and gives you a straight recommendation. I made it for evenings with my friends, so there is no public version.',
    facts: [
      ['Role', 'Design and development'],
      ['Made for', 'Playing with friends'],
      ['Data from', 'Raider.IO, Warcraft Logs and the Blizzard API'],
      ['Used for', 'Choosing who to invite'],
    ],
    shots: [
      { src: depleteHome, caption: 'Look up any player' },
      { src: depletePlayer, caption: 'One player, dungeon by dungeon' },
    ],
    pointsTitle: 'What it does',
    points: [
      {
        title: 'Look up',
        body: 'Find any player and see their record, their logs and a recommendation in one place.',
      },
      {
        title: 'Compare',
        body: 'Put applicants side by side, ranked by the things you care about most.',
      },
      {
        title: 'Import',
        body: 'Paste an export anywhere in the app, or drop in a screenshot and let it read the names.',
      },
      {
        title: 'Watch',
        body: 'Keep a watchlist of players you want to find again.',
      },
    ],
    story: [
      {
        heading: 'Three sources, one answer',
        body: 'The information already exists, but it is spread over several sites and takes time to read. Deplete collects it from three services, lets you decide what matters, and turns it into something you can act on in a few seconds.',
      },
      {
        heading: 'Fast, because the group is waiting',
        body: 'Nobody wants to type names while four people wait. That is why you can paste a list from anywhere in the app, and why a screenshot is enough to import the applicants.',
      },
    ],
  },
]

export const skills = [
  {
    title: 'Frontend',
    body: 'Where I am most at home. I build with React and TypeScript, from a single component to a whole application.',
    main: ['React', 'TypeScript'],
    more: ['JavaScript', 'Angular', 'Design tokens', 'Umbraco', 'Xamarin'],
  },
  {
    title: 'Backend',
    body: 'I build services and APIs, and connect them to systems I have no control over.',
    main: ['Java', 'C#'],
    more: ['Spring Boot', '.NET', 'Node.js', 'API integration', 'Microservices'],
  },
  {
    title: 'Databases',
    body: 'I design tables, write queries and move data without losing any on the way.',
    main: ['PostgreSQL', 'MSSQL'],
    more: ['MySQL', 'MariaDB', 'SQLite', 'Couchbase', 'Stored procedures'],
  },
  {
    title: 'Ways of working',
    body: 'I test my work before I hand it on, and I speak up when something could be better. I use AI every day, and I check everything it writes.',
    main: ['Testing', 'Scrum'],
    more: ['Code review', 'System integration', 'Distributed systems', 'AI-assisted development', 'Technical support'],
  },
]

export const adtraction = {
  when: 'February 2023 to August 2026',
  where: 'Adtraction',
  what: 'Full-stack developer',
  intro:
    'This is where I grew the most as a developer. I joined while the company was still called Adservice, and stayed for three and a half years. In that time I worked on every layer of a platform that brands and partners across Europe rely on, connected it to our clients\' own systems, and led the development of the public website.',
  integrations: {
    title: 'Connecting clients with the people they want to reach',
    body: [
      "A loan provider wants more customers. On the Nodus platform, partners find those people, and an integration carries each lead straight into the client's own system.",
      'Integrations were a big part of my job. I helped build many of them, and followed each one the whole way: from the first conversation with the client, through the code, to the first leads coming in from partners.',
    ],
    steps: [
      {
        title: 'Talk to the client',
        body: 'I spoke with the clients directly to understand what their system needed, and turned that into a plan we could build.',
      },
      {
        title: 'Build the integration',
        body: 'I connected their API to Nodus and made sure every field, format and rule matched what their system expected.',
      },
      {
        title: 'Get partners started',
        body: 'I helped partners get set up on the new integration, so their leads could start flowing.',
      },
    ],
  },
  parts: [
    {
      title: 'Lead developer on the website',
      body: 'I led the development of adtraction.com, from the first component to launch, working side by side with the designers the whole way.',
    },
    {
      title: 'The platform, front to back',
      body: 'I built components, design tokens and complete pages, and developed and maintained the backend that feeds them.',
    },
    {
      title: 'Tracking that pays people',
      body: 'I developed and maintained the tracking that shows who earned what. There is no room for "almost right" in that code.',
    },
    {
      title: 'Making things better',
      body: 'When something could work better, in the product or in how we worked, I said so and came with a practical way to fix it. AI also became a natural part of my day.',
    },
  ],
}

export const earlierWork = [
  {
    when: 'April 2021 to November 2022',
    where: 'Dell',
    what: 'Technical support, Turku',
    body: 'I helped business customers with software and hardware by chat, email and phone, and turned technical problems into answers they could use. Talking someone through a confusing screen over the phone changes how you build the next one.',
  },
  {
    when: 'August 2020 to January 2021',
    where: 'Curit',
    what: 'Developer intern, Vejle',
    body: 'I built a barcode solution in C# and Xamarin, from the interface to the logic, connected through Curit\'s integration gateway. I also extended the IFS business system with new fields, events, menus and stored procedures.',
  },
  {
    when: 'February to May 2019',
    where: 'Logimatic',
    what: 'Developer intern, Aalborg',
    body: 'My first internship. I helped improve the dialog windows in Logia, a picking and warehouse management system used across Denmark.',
  },
]

export const education = [
  {
    when: '2019 to 2021',
    where: "Bachelor's degree in software development",
    what: 'UCL University College, Vejle',
    body: 'Integration, architecture and large, data-heavy distributed systems, along with microservices in .NET Core, testing, databases and machine learning.',
  },
  {
    when: '2017 to 2019',
    where: 'AP degree in computer science',
    what: 'University College of Northern Denmark',
    body: 'How software is designed and built, from architecture to distributed programming and networks. This is where it started.',
  },
]
