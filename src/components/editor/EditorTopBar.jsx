import { useState } from 'react'
import {
  ArrowLeft,
  Check,
  Columns2,
  Download,
  Eye,
  Images,
  Loader2,
  MoreVertical,
  Redo2,
  RotateCcw,
  Save,
  Share2,
  Trash2,
  Undo2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../layout/Logo'
import { cn } from '../../lib/utils'

export default function EditorTopBar({
  name,
  onNameChange,
  dirty,
  saving,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSave,
  onPreview,
  onExport,
  onShare,
  onCompare,
  onReset,
  layoutName,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="border-b border-beige/70 bg-warmwhite/95 backdrop-blur">
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            to="/creations"
            className="hidden items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-brown transition hover:bg-cream sm:inline-flex"
            title="Back to My Creations"
          >
            <ArrowLeft className="h-4 w-4" /> Creations
          </Link>
          <div className="hidden sm:block">
            <Logo compact />
          </div>
          <div className="min-w-0">
            <input
              value={name}
              onChange={(e) => onNameChange?.(e.target.value)}
              aria-label="Project name"
              maxLength={80}
              className="w-32 truncate rounded-md border border-transparent bg-transparent px-1.5 py-0.5 font-serif text-sm font-semibold text-dark outline-none transition hover:border-beige focus:border-brown/40 focus:bg-warmwhite sm:w-44 sm:text-base"
            />
            <p className="hidden px-1.5 text-[10px] text-brown/70 sm:block">
              <span
                className={cn(
                  'mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle',
                  dirty ? 'bg-[#C58A4B]' : 'bg-[#7a9a72]',
                )}
              />
              {saving ? 'Saving…' : dirty ? 'Unsaved changes' : 'All changes saved'} · {layoutName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <div className="mr-1 hidden items-center gap-0.5 rounded-lg border border-beige bg-cream/50 p-0.5 sm:flex">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="rounded-md p-1.5 text-brown transition hover:bg-warmwhite disabled:opacity-30"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
              className="rounded-md p-1.5 text-brown transition hover:bg-warmwhite disabled:opacity-30"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onPreview}
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-beige px-2.5 text-sm font-medium text-brown transition hover:bg-cream sm:inline-flex"
          >
            <Eye className="h-4 w-4" /> Preview
          </button>
          <button
            type="button"
            onClick={onCompare}
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-beige px-2.5 text-sm font-medium text-brown transition hover:bg-cream lg:inline-flex"
          >
            <Columns2 className="h-4 w-4" /> Compare
          </button>
          <button
            type="button"
            onClick={onShare}
            aria-label="Share"
            title="Share"
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-beige text-brown transition hover:bg-cream sm:inline-flex"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-beige px-2.5 text-sm font-medium text-dark transition hover:bg-cream disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span className="hidden sm:inline">Save</span>
          </button>
          <button
            type="button"
            onClick={onExport}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-dark px-3 text-sm font-medium text-warmwhite transition hover:bg-brown"
          >
            <Download className="h-4 w-4" /> Export
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More options"
              aria-expanded={menuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brown transition hover:bg-cream"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menuOpen ? (
              <>
                <button
                  type="button"
                  aria-label="Close menu"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-50 mt-1 w-56 overflow-hidden rounded-xl border border-beige bg-warmwhite py-1 shadow-soft">
                  <Link
                    to="/templates"
                    className="flex items-center gap-2 px-3 py-2 text-sm text-brown transition hover:bg-cream"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Images className="h-4 w-4" /> Browse templates
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      onPreview?.()
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-brown transition hover:bg-cream sm:hidden"
                  >
                    <Eye className="h-4 w-4" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      onShare?.()
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-brown transition hover:bg-cream sm:hidden"
                  >
                    <Share2 className="h-4 w-4" /> Share
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      onCompare?.()
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-brown transition hover:bg-cream lg:hidden"
                  >
                    <Columns2 className="h-4 w-4" /> Before / after
                  </button>
                  <div className="my-1 border-t border-beige/70" />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      onUndo?.()
                    }}
                    disabled={!canUndo}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-brown transition hover:bg-cream disabled:opacity-40 sm:hidden"
                  >
                    <Undo2 className="h-4 w-4" /> Undo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      onRedo?.()
                    }}
                    disabled={!canRedo}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-brown transition hover:bg-cream disabled:opacity-40 sm:hidden"
                  >
                    <Redo2 className="h-4 w-4" /> Redo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      onReset?.()
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#B4554E] transition hover:bg-[#f6e6e4]"
                  >
                    <RotateCcw className="h-4 w-4" /> Reset project
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      onReset?.('clear')
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#B4554E] transition hover:bg-[#f6e6e4]"
                  >
                    <Trash2 className="h-4 w-4" /> Start over
                  </button>
                  <div className="my-1 border-t border-beige/70" />
                  <p className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] text-brown/60">
                    <Check className="h-3 w-3" /> Ctrl+S save · Ctrl+Z undo
                  </p>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
