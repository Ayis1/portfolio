# Johannes' portfolio

My portfolio, and the storybook it is built from.

**See it live: [ayis1.github.io/portfolio](https://ayis1.github.io/portfolio/)**

I'm Johannes Pedersen, a full-stack developer in Aarhus. The site shows the work I'm most proud of, the skills I use to do it, and how I got here. It is also a small piece of work in itself: every page is put together from parts that live in a storybook on the site, which you can open and play with.

## What to look at

- **The storybook** on the Projects page. Every story has a real component behind it, with controls, states, light and dark, and the code to use it. Tokens are the small parts, like a button or a chip. Components are built from tokens, or do something too big for one.
- **Show the tokens**, the eye in the header. It outlines every part of the page that comes from the storybook, and links each one to its story.
- **The front page card.** Change the theme or the accent on it, and follow the change from the screen down through the components, the API and the database. Put it together to see it as one card again.
- **Moving between pages.** The pages sit side by side and slide past each other, and projects open as a sheet over the page you came from. Both use the View Transitions API.
- **Light and dark**, with five accents. The new look opens in a circle from the button you pressed.

## Built with

React 19, TypeScript, Tailwind CSS 4, Vite, React Router and Motion. The typeface is Lexend.

## Run it

You need Node 24.

```sh
npm install
npm run dev       # http://localhost:5173
npm run build     # type-checks, then builds into dist
npm run preview   # serves the build
```

## How it is put together

```
src/
  storybook/
    tokens/       the small parts, one folder each
      Button/
        Button.tsx        the token
        Button.story.tsx  its story: controls, states and code
    components/   parts built from tokens, one folder each, the same way
    stories.ts    the list of stories, in the order the menu shows them
    Storybook.tsx the storybook on the Projects page
  components/     parts that belong to this site only, like the header and footer
  pages/          the pages, and Pages.tsx, which slides between them
  content.ts      the words and pictures for the projects and the About page
  theme.ts        light and dark, and the accent
  transitions.ts  page slides and project sheets, each with a switch to turn it off
```

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages, through `.github/workflows/pages.yml`. GitHub Pages serves the site from `/portfolio/`, so the workflow builds with `BASE_PATH=/portfolio/`. The build also writes a copy of the page for every route, so a link straight to a project or to About works, and `404.html` catches the rest.
