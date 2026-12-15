import { Link, Outlet, ScrollRestoration } from 'react-router'
import { useWhere } from '../transitions'
import { repo } from '../content'
import { IconButton } from '../storybook/tokens/IconButton/IconButton'
import portrait from '../assets/portrait.webp'
import { useScrolledPast } from '../scroll'
import { NavItem } from '../storybook/tokens/NavItem/NavItem'
import { useAccent } from '../theme'
import { Footer } from './Footer'
import { Glass } from './Glass'
import { ScrollToTop } from './ScrollToTop'
import { ThemeToggle } from './ThemeToggle'
import { ToastHost } from './ToastHost'
import { TokenSwitch, TokenView } from './TokenView'

const EASE = 'duration-500 ease-[cubic-bezier(0.3,0.9,0.3,1)]'

/** At the top of the page it is the name. When the header lifts off, the picture takes its place. */
function Home({ lifted }: { lifted: boolean }) {
  return (
    <Link
      to="/"
      viewTransition
      aria-label="Johannes Pedersen, front page"
      className="group relative flex h-12 min-w-12 items-center rounded-full text-lg font-semibold tracking-tight whitespace-nowrap select-none"
    >
      <span
        className={`lift transition-[opacity,translate] max-sm:hidden ${EASE} ${lifted ? 'translate-x-10 opacity-0' : ''}`}
      >
        Johannes Pedersen
      </span>
      <span
        className={`lift absolute left-0 size-12 transition-[opacity,scale,rotate] ${EASE} ${lifted ? '' : 'sm:scale-40 sm:-rotate-90 sm:opacity-0'}`}
      >
        <Portrait />
      </span>
    </Link>
  )
}

/** The ring is the accent colour the visitor picked. It turns slowly, and beats once when the colour changes. */
function Portrait() {
  const accent = useAccent()
  return (
    <span className="relative grid size-full place-items-center transition-[scale] duration-300 ease-bounce group-hover:scale-108 group-active:scale-95">
      <span key={accent} className="beat absolute inset-0 rounded-full border-2 border-accent" />
      <span className="portrait-ring absolute inset-0 rounded-full" />
      <img
        src={portrait}
        alt=""
        width={42}
        height={42}
        draggable={false}
        className="relative size-10.5 rounded-full border-2 border-surface object-cover"
      />
    </span>
  )
}

const pages = [
  { to: '/projects', name: 'Projects & skills', icon: 'code' },
  { to: '/about', name: 'About', icon: 'person' },
] as const

export function Layout() {
  const lifted = useScrolledPast(8)
  const { behind } = useWhere()
  return (
    <>
      {/* Part of the page at the top, where it takes up 4.5rem. It lifts off when the page is scrolled. */}
      <header data-header className="pointer-events-none sticky top-3 z-40 mt-3">
        <div
          className="pointer-events-auto relative isolate mx-auto flex h-15 w-[min(100%-2.5rem,83rem)] items-center justify-between gap-1 md:w-[min(100%-5rem,83rem)]"
        >
          {/* Reaches a little outside, so nothing in the header moves when the glass appears */}
          <span className="absolute inset-y-0 -inset-x-2 -z-10 rounded-full">
            <Glass
              className={`lift transition-[opacity,scale] duration-300 ease-out ${lifted ? '' : 'scale-x-[0.985] opacity-0'}`}
            />
          </span>
          <Home lifted={lifted} />
          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <nav aria-label="Main" className="flex sm:gap-1">
              {pages.map(({ to, name, icon }) => (
                <NavItem key={to} to={to} icon={icon} current={behind === to || behind.startsWith(`${to}/`)}>
                  {name}
                </NavItem>
              ))}
            </nav>
            {/* Phones have no room for these up here. Both are in the footer, and the tokens further down every page. */}
            <span className="flex items-center gap-1.5 max-sm:hidden">
              <IconButton
                href={repo}
                variant="glass"
                round
                icon="github"
                label="See the code on GitHub"
                tooltip={{ text: 'See the code for this site on GitHub', side: 'bottom', align: 'end', delay: 0 }}
              />
              <TokenSwitch />
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <Footer />
      <ScrollToTop />
      <TokenView />
      <ToastHost />
      {/* Every directly opened page has the key "default", so tell those apart by path. */}
      <ScrollRestoration getKey={({ key, pathname }) => (key === 'default' ? pathname : key)} />
    </>
  )
}
