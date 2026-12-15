import { chipGroup } from './components/ChipGroup.story'
import { fileUpload } from './components/FileUpload.story'
import { layerDiagram } from './components/LayerDiagram.story'
import { linkCard } from './components/LinkCard.story'
import { loginForm } from './components/LoginForm.story'
import { previewList } from './components/PreviewList.story'
import { searchMenu } from './components/SearchMenu.story'
import { skill } from './components/Skill.story'
import { sortableList } from './components/SortableList.story'
import { submenu } from './components/Submenu.story'
import { toasts } from './components/Toasts.story'
import { button } from './tokens/Button.story'
import { card } from './tokens/Card.story'
import { chip } from './tokens/Chip.story'
import { entry } from './tokens/Entry.story'
import { heading } from './tokens/Heading.story'
import { icon } from './tokens/Icon.story'
import { iconButton } from './tokens/IconButton.story'
import { layerMark } from './tokens/LayerMark.story'
import { menuItem } from './tokens/MenuItem.story'
import { navItem } from './tokens/NavItem.story'
import { point } from './tokens/Point.story'
import { progressBar } from './tokens/ProgressBar.story'
import { rating } from './tokens/Rating.story'
import { screenshot } from './tokens/Screenshot.story'
import { select } from './tokens/Select.story'
import { shortcut } from './tokens/Shortcut.story'
import { slider } from './tokens/Slider.story'
import { statusBadge } from './tokens/StatusBadge.story'
import { switchStory } from './tokens/Switch.story'
import { tooltip } from './tokens/Tooltip.story'
import { textField } from './tokens/TextField.story'

export const storyGroups = [
  {
    title: 'Components',
    stories: [
      loginForm,
      linkCard,
      previewList,
      skill,
      layerDiagram,
      submenu,
      searchMenu,
      chipGroup,
      sortableList,
      fileUpload,
      toasts,
    ],
  },
  {
    title: 'Tokens',
    stories: [
      button,
      iconButton,
      icon,
      heading,
      card,
      chip,
      point,
      entry,
      screenshot,
      textField,
      select,
      switchStory,
      slider,
      rating,
      navItem,
      menuItem,
      layerMark,
      shortcut,
      progressBar,
      statusBadge,
      tooltip,
    ],
  },
]
export const stories = storyGroups.flatMap((group) => group.stories)
