import { ButtonLink } from '../storybook/tokens/Button/Button'
import { Heading } from '../storybook/tokens/Heading/Heading'
import { titled } from './Pages'

export function NotFound() {
  return (
    <div className="page py-24 md:py-40">
      <title>{titled('Page not found')}</title>
      <Heading size="display" intro="The link may be old or mistyped.">
        That page isn't here
      </Heading>
      <ButtonLink to="/projects" className="mt-8">
        See my work
      </ButtonLink>
    </div>
  )
}
