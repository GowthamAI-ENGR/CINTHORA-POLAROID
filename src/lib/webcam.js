export function isCameraSupported() {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
}

export async function startWebcam({ deviceId, facingMode = 'user' } = {}) {
  if (!isCameraSupported()) {
    throw new Error('Your browser does not support camera access.')
  }
  const constraints = {
    audio: false,
    video: deviceId
      ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 1280 } }
      : { facingMode, width: { ideal: 1280 }, height: { ideal: 1280 } },
  }
  try {
    return await navigator.mediaDevices.getUserMedia(constraints)
  } catch (err) {
    const map = {
      NotAllowedError: 'Camera permission was denied. Allow access in your browser settings and try again.',
      NotFoundError: 'No camera was found on this device.',
      NotReadableError: 'The camera is already in use by another application.',
      OverconstrainedError: 'The selected camera is not available.',
    }
    throw new Error(map[err?.name] || 'Could not start the camera.')
  }
}

export function stopStream(stream) {
  stream?.getTracks?.().forEach((track) => track.stop())
}

export async function listCameras() {
  if (!isCameraSupported() || !navigator.mediaDevices.enumerateDevices) return []
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    return devices.filter((d) => d.kind === 'videoinput')
  } catch {
    return []
  }
}

export function captureFrame(video, { mirror = true, size, format = 'image/jpeg', quality = 0.92 } = {}) {
  if (!video) throw new Error('Camera is not ready yet.')
  const vw = video.videoWidth || 1280
  const vh = video.videoHeight || 1280
  const maxEdge = size || 1400
  const ratio = Math.min(1, maxEdge / Math.max(vw, vh))
  const outW = Math.round(vw * ratio)
  const outH = Math.round(vh * ratio)
  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')
  if (mirror) {
    ctx.translate(outW, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(video, 0, 0, outW, outH)
  const dataURL = canvas.toDataURL(format, quality)
  return { dataURL, width: outW, height: outH, name: `Photo booth ${Date.now()}` }
}
