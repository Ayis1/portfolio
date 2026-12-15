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
        body: "Connected clients' own systems to the platform, from the first talk with the client to partners sending leads.",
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
        body: 'I worked on both sides of the platform. When a page needs something new, I can add it to the database, expose it through the API and build the part that shows it. That means fewer handovers, and fewer surprises when the pieces meet.',
      },
      {
        heading: "Other people's systems",
        body: 'Every client has their own system, with its own rules and its own bad days. I helped build numerous integrations that take in a lead from a partner, handle it on our side and pass it on to the client. I talked to the clients, wrote the code and helped partners get started. The hard part is rarely the happy path. It is what happens when the other end answers late, or not at all.',
      },
      {
        heading: 'Every click counts',
        body: 'Partners are paid for the sales they bring in, so tracking is the heart of the product. A mistake there means somebody is missing money. It taught me to test properly, and to read my own code as if someone else had written it.',
      },
    ],
  },
  {
    slug: 'adtraction-website',
    title: 'Adtraction website',
    role: 'Lead developer',
    line: 'The public face of a European marketing platform. I was the lead developer, from the first component to launch.',
    intro:
      'adtraction.com is the first thing new brands and partners see, across 13 countries. I was the lead developer on the project, and built it together with the designers, from the first component to launch.',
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
        body: 'Was the lead developer on the project, and saw it across the finish line.',
      },
      {
        title: 'Design system',
        body: 'Turned the design into tokens and components that every page could share.',
      },
      {
        title: 'Pages',
        body: 'Combined those components into complete pages, such as the home page, pricing and brand directory.',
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
    line: 'A tool for World of Warcraft that tells you who to invite before the dungeon starts. I made it to use with my friends.',
    intro:
      'In a timed dungeon, one bad invite can cost the group the whole run. Deplete looks players up, compares them and gives you a straight recommendation. I made it for evenings with my friends, so there is no public version.',
    facts: [
      ['Role', 'My own project'],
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
        body: 'Nobody wants to type names while four people are standing around. That is why you can paste a list from anywhere in the app, and why a screenshot is enough to import the applicants.',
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
    body: 'I test my work before it moves on, and speak up when something could be better. AI helps me every day, and I check what it writes.',
    main: ['Testing', 'Scrum'],
    more: ['Code review', 'System integration', 'Distributed systems', 'AI-assisted development', 'Technical support'],
  },
]

export const adtraction = {
  when: 'February 2023 to August 2026',
  where: 'Adtraction',
  what: 'Full-stack developer',
  intro:
    'This is where I became the developer I am. I joined when the company was still called Adservice, and stayed for three and a half years. I worked on every layer of a platform that brands and partners across Europe rely on, connected it to the systems our clients run on, and led the build of the website that represents it.',
  integrations: {
    title: 'Connecting clients with the people they want to reach',
    body: [
      "A loan provider wants more customers. On the Nodus platform, partners find those people, and an integration carries each lead straight into the client's own system.",
      'This was a big part of my work. I helped build numerous integrations, and I was there for the whole journey: from talking to the client, through the code, to partners sending leads through it.',
    ],
    steps: [
      {
        title: 'Talk to the client',
        body: 'I talked to the clients myself, to learn what their system needs and turn it into a plan we could build.',
      },
      {
        title: 'Build the integration',
        body: 'I connected their API to Nodus, and got every field, format and rule their system expects exactly right.',
      },
      {
        title: 'Get partners started',
        body: 'I helped partners get set up on the new integration, so their leads could start coming in.',
      },
    ],
  },
  parts: [
    {
      title: 'Lead developer on the website',
      body: 'I led the build of adtraction.com, from the first component to launch. I worked side by side with the designers, and saw it across the finish line.',
    },
    {
      title: 'The platform, front to back',
      body: 'I built components, design tokens and complete pages, and developed and maintained the backend that feeds them.',
    },
    {
      title: 'Tracking people get paid by',
      body: 'I developed and maintained the tracking that shows who earned what. There is no room for "almost right" in that code.',
    },
    {
      title: 'A better way to work',
      body: 'I spoke up when something could work better, in the product or in how we worked, and kept the solutions practical. AI became a natural part of my day.',
    },
  ],
}

export const earlierWork = [
  {
    when: 'April 2021 to November 2022',
    where: 'Dell',
    what: 'Technical support, Turku',
    body: 'I helped business customers with software and hardware by chat, email and phone, and turned technical problems into answers they could use. Explaining a confusing screen over the phone changes how you build the next one.',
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
    body: 'My first internship. I helped improve the dialog windows in Logia, a picking and warehouse system used in many Danish warehouses.',
  },
]

export const education = [
  {
    when: '2019 to 2021',
    where: "Bachelor's degree in software development",
    what: 'UCL University College, Vejle',
    body: 'Integration, architecture and large, data-heavy distributed systems, with microservices in .NET Core, testing, databases and machine learning.',
  },
  {
    when: '2017 to 2019',
    where: 'AP degree in computer science',
    what: 'University College of Northern Denmark',
    body: 'How software is built and designed, from architecture to distributed programming and networks. This is where it started.',
  },
]
