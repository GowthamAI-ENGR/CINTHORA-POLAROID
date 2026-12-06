import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, Download, Link2, QrCode, ShieldAlert } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { TEMPLATES } from '../../lib/templates'
import { appShareURL, generateQRDataURL, isLikelyURL, templateShareURL } from '../../lib/qr'
import { downloadDataURL, cn } from '../../lib/utils'
import { toast } from '../../store/toast'

const TABS = [
  { id: 'template', label: 'Template link' },
  { id: 'app', label: 'App link' },
  { id: 'custom', label: 'Custom URL' },
]

export default function ShareModal({ open, onClose, templateId }) {
  const [tab, setTab] = useState(templateId ? 'template' : 'app')
  const [template, setTemplate] = useState(templateId || TEMPLATES[0].id)
  const [customURL, setCustomURL] = useState('')
  const [qr, setQr] = useState(null)
  const [qrError, setQrError] = useState(null)
  const [copied, setCopied] = useState(false)

  const url = useMemo(() => {
    if (tab === 'template') return templateShareURL(template)
    if (tab === 'app') return appShareURL()
    return isLikelyURL(customURL) ? customURL : ''
  }, [tab, template, customURL])

  useEffect(() => {
    if (!open) return
    setTab(templateId ? 'template' : 'app')
    setTemplate(templateId || TEMPLATES[0].id)
  }, [open, templateId])

  useEffect(() => {
    let cancelled = false
    setQr(null)
    setQrError(null)
    if (!url) return undefined
    generateQRDataURL(url, { width: 420 })
      .then((data) => {
        if (!cancelled) setQr(data)
      })
      .catch((err) => {
        if (!cancelled) setQrError(err?.message || 'Could not generate a QR code.')
      })
    return () => {
      cancelled = true
    }
  }, [url])

  const copy = async () => {
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success('Link copied', 'Paste it anywhere to share.')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Could not copy link', 'Select the link and copy it manually.')
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Share"
      subtitle="QR codes only encode real links — no personal photos are included."
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button icon={Copy} onClick={copy} disabled={!url}>
            {copied ? 'Copied' : 'Copy link'}
          </Button>
        </div>
      }
    >
      <div className="scroll-thin flex gap-1.5 overflow-x-auto rounded-xl bg-beige/50 p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition',
              tab === item.id ? 'bg-warmwhite text-dark shadow-sm' : 'text-brown hover:text-dark',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        {tab === 'template' ? (
          <label className="block">
            <span className="label">Template</span>
            <select className="input-base mt-2" value={template} onChange={(e) => setTemplate(e.target.value)}>
              {TEMPLATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.category}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {tab === 'custom' ? (
          <label className="block">
            <span className="label">Your link</span>
            <input
              className="input-base mt-2"
              placeholder="https://example.com"
              value={customURL}
              onChange={(e) => setCustomURL(e.target.value)}
            />
            {customURL && !isLikelyURL(customURL) ? (
              <span className="mt-1 block text-[11px] text-[#B4554E]">
                Enter a full http(s) link to generate a QR code.
              </span>
            ) : null}
          </label>
        ) : null}

        {url ? (
          <div className="rounded-xl border border-beige bg-cream/40 p-3">
            <div className="flex items-center gap-2 text-[11px] text-brown">
              <Link2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{url}</span>
            </div>
            <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
              <div className="rounded-xl border border-beige bg-warmwhite p-2">
                {qr ? (
                  <img src={qr} alt="QR code for share link" className="h-36 w-36" />
                ) : (
                  <div className="flex h-36 w-36 items-center justify-center text-brown/50">
                    <QrCode className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="flex-1 text-xs leading-relaxed text-brown">
                <p className="flex items-center gap-1.5 font-medium text-dark">
                  <QrCode className="h-3.5 w-3.5" /> Scan to open
                </p>
                <p className="mt-1">
                  {tab === 'template'
                    ? 'This link opens the template picker so a friend can start their own version.'
                    : tab === 'app'
                      ? 'This opens the studio. It does not include your local photos.'
                      : 'This QR code encodes the link you entered.'}
                </p>
                <Button
                  size="xs"
                  variant="subtle"
                  icon={Download}
                  className="mt-3"
                  disabled={!qr}
                  onClick={() => qr && downloadDataURL(qr, 'cinthora-qr.png')}
                >
                  Download QR
                </Button>
              </div>
            </div>
          </div>
        ) : tab === 'custom' ? (
          <p className="rounded-lg bg-cream/60 px-3 py-2 text-xs text-brown">
            Valid link required to generate a QR code.
          </p>
        ) : null}

        {qrError ? <p className="text-xs text-[#B4554E]">{qrError}</p> : null}

        <div className="flex gap-2 rounded-lg border border-[#e7cfc9] bg-[#faf1ef] px-3 py-2 text-[11px] leading-relaxed text-brown">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B4554E]" />
          <span>
            Projects with your own photos are stored only in this browser and have no public link.
            Share the exported image or PDF instead. QR codes here encode links, not photo data.
          </span>
        </div>

        {copied ? (
          <p className="flex items-center gap-1.5 text-[11px] text-[#5f7a5a]">
            <Check className="h-3.5 w-3.5" /> Link copied to clipboard.
          </p>
        ) : null}
      </div>
    </Modal>
  )
}
