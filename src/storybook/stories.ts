import { chipGroup } from './components/ChipGroup/ChipGroup.story'
import { fileUpload } from './components/FileUpload/FileUpload.story'
import { layerDiagram } from './components/LayerDiagram/LayerDiagram.story'
import { linkCard } from './components/LinkCard/LinkCard.story'
import { loginForm } from './components/LoginForm/LoginForm.story'
import { previewList } from './components/PreviewList/PreviewList.story'
import { searchMenu } from './components/SearchMenu/SearchMenu.story'
import { skill } from './components/Skill/Skill.story'
import { sortableList } from './components/SortableList/SortableList.story'
import { submenu } from './components/Submenu/Submenu.story'
import { toasts } from './components/Toasts/Toasts.story'
import { button } from './tokens/Button/Button.story'
import { card } from './tokens/Card/Card.story'
import { chip } from './tokens/Chip/Chip.story'
import { entry } from './tokens/Entry/Entry.story'
import { heading } from './tokens/Heading/Heading.story'
import { icon } from './tokens/Icon/Icon.story'
import { iconButton } from './tokens/IconButton/IconButton.story'
import { layerMark } from './tokens/LayerMark/LayerMark.story'
import { menuItem } from './tokens/MenuItem/MenuItem.story'
import { navItem } from './tokens/NavItem/NavItem.story'
import { point } from './tokens/Point/Point.story'
import { progressBar } from './tokens/ProgressBar/ProgressBar.story'
import { screenshot } from './tokens/Screenshot/Screenshot.story'
import { select } from './tokens/Select/Select.story'
import { shortcut } from './tokens/Shortcut/Shortcut.story'
import { slider } from './tokens/Slider/Slider.story'
import { statusBadge } from './tokens/StatusBadge/StatusBadge.story'
import { switchStory } from './tokens/Switch/Switch.story'
import { tooltip } from './tokens/Tooltip/Tooltip.story'
import { textField } from './tokens/TextField/TextField.story'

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
