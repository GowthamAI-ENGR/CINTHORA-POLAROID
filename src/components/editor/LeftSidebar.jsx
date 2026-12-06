import { Image, LayoutTemplate, Frame, SlidersHorizontal, Sticker, Type, Palette, PenLine } from 'lucide-react'
import Tabs from '../ui/Tabs'
import PhotosPanel from './panels/PhotosPanel'
import LayoutPanel from './panels/LayoutPanel'
import FramePanel from './panels/FramePanel'
import FiltersPanel from './panels/FiltersPanel'
import StickersPanel from './panels/StickersPanel'
import TextPanel from './panels/TextPanel'
import BackgroundPanel from './panels/BackgroundPanel'
import DrawPanel from './panels/DrawPanel'

const TABS = [
  { id: 'photos', label: 'Photos', icon: Image },
  { id: 'layout', label: 'Layout', icon: LayoutTemplate },
  { id: 'frames', label: 'Frames', icon: Frame },
  { id: 'filters', label: 'Filters', icon: SlidersHorizontal },
  { id: 'stickers', label: 'Stickers', icon: Sticker },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'background', label: 'Background', icon: Palette },
  { id: 'draw', label: 'Draw', icon: PenLine },
]

export default function LeftSidebar({ tab, onTabChange, photosProps, layoutProps, frameProps, filtersProps, stickersProps, textProps, backgroundProps, drawProps }) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-beige/70 p-2.5">
        <Tabs items={TABS} value={tab} onChange={onTabChange} size="sm" />
      </div>
      <div className="scroll-thin flex-1 overflow-y-auto p-3">
        {tab === 'photos' ? <PhotosPanel {...photosProps} /> : null}
        {tab === 'layout' ? <LayoutPanel {...layoutProps} /> : null}
        {tab === 'frames' ? <FramePanel {...frameProps} /> : null}
        {tab === 'filters' ? <FiltersPanel {...filtersProps} /> : null}
        {tab === 'stickers' ? <StickersPanel {...stickersProps} /> : null}
        {tab === 'text' ? <TextPanel {...textProps} /> : null}
        {tab === 'background' ? <BackgroundPanel {...backgroundProps} /> : null}
        {tab === 'draw' ? <DrawPanel {...drawProps} /> : null}
      </div>
    </div>
  )
}
