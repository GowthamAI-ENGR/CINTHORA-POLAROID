import QRCode from 'qrcode'

export async function generateQRDataURL(text, options = {}) {
  if (!text) throw new Error('No link to encode.')
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 512,
    color: { dark: '#292521', light: '#FFFDF9' },
    ...options,
  })
}

export function isLikelyURL(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function templateShareURL(templateId) {
  if (typeof window === 'undefined') return ''
  return `${window.location.origin}${window.location.pathname}#/templates?template=${encodeURIComponent(templateId)}`
}

export function appShareURL() {
  if (typeof window === 'undefined') return ''
  return window.location.href.split('#')[0]
}
