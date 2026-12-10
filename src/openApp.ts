// Open a native app (Google Maps, Google Translate) from the web app.
// iPhone apps register "URL schemes" such as comgooglemaps:// — opening one switches to the app.
// If the app isn't installed nothing happens, so after a short wait we fall back to the website.

export function openApp(appUrl: string, webUrl: string) {
  let left = false
  const onHide = () => {
    if (document.visibilityState === 'hidden') left = true
  }
  document.addEventListener('visibilitychange', onHide)
  window.location.href = appUrl
  window.setTimeout(() => {
    document.removeEventListener('visibilitychange', onHide)
    if (!left) window.open(webUrl, '_blank')
  }, 1500)
}

type Pos = { lat: number; lng: number }

// Directions to a point in the Google Maps app (works with offline maps downloaded in Google Maps).
export const openDirections = (p: Pos) =>
  openApp(
    `comgooglemaps://?daddr=${p.lat},${p.lng}&directionsmode=driving`,
    `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`,
  )

// Show a point (no directions) in the Google Maps app.
export const openMapAt = (p: Pos, zoom = 13) =>
  openApp(`comgooglemaps://?center=${p.lat},${p.lng}&q=${p.lat},${p.lng}&zoom=${zoom}`, `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`)

// Google Translate app, English → Vietnamese. The text is also copied to the clipboard,
// so if the app opens empty you can just paste it.
export async function openTranslate(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    /* clipboard not available; carry on */
  }
  const q = encodeURIComponent(text)
  openApp(`googletranslate://?sl=en&tl=vi&text=${q}`, `https://translate.google.com/?sl=en&tl=vi&op=translate&text=${q}`)
}
