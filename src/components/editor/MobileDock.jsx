import { Download, Image, LayoutTemplate, Settings2, SlidersHorizontal, Sparkles, Sticker, Type } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function MobileDock({ onOpenPanel, onOpenSettings, onAddText, onExport, activePanel, drawing }) {
  const items = [
    { id: 'photos', label: 'Photos', icon: Image },
    { id: 'layout', label: 'Layout', icon: LayoutTemplate },
    { id: 'filters', label: 'Filters', icon: SlidersHorizontal },
    { id: 'stickers', label: 'Stickers', icon: Sticker },
  ]

  return (
    <div className="fixed inset-x-0 bottom-0 z-[400] border-t border-beige bg-warmwhite/95 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-1 pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpenPanel?.(item.id)}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium transition',
              activePanel === item.id && !drawing ? 'text-dark' : 'text-brown/70',
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={onAddText}
          className="flex flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium text-brown/70"
        >
          <Type className="h-5 w-5" />
          Text
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium text-brown/70"
        >
          <Settings2 className="h-5 w-5" />
          Settings
        </button>
        <button
          type="button"
          onClick={onExport}
          className="flex flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-medium text-brown/70"
        >
          <Download className="h-5 w-5" />
          Export
        </button>
        <span className="hidden">
          <Sparkles />
        </span>
      </div>
    </div>
  )
}
