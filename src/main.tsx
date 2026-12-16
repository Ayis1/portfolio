import { StrictMode } from 'react'
import { MotionConfig } from 'motion/react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/lexend'
import './index.css'
import App from './App'

// The title in index.html is for link previews and search engines. From here on, each page sets its own.
document.querySelector('head > title')?.remove()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
