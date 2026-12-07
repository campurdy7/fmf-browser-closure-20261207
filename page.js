const guideButton = document.getElementById('guide-button')
const guidePanel = document.getElementById('guide-panel')

const workerReady = (async () => {
  await navigator.serviceWorker.register('./sw.js')
  await navigator.serviceWorker.ready
  if (!navigator.serviceWorker.controller) {
    await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, {once: true}))
  }
})()

guideButton.addEventListener('click', async () => {
  guideButton.disabled = true
  try {
    await workerReady
    const first = await fetch('./guide')
    if (!first.ok) throw new Error('guide unavailable')
    await first.text()
    const replay = await fetch('./guide')
    if (!replay.ok) throw new Error('guide unavailable')
    guidePanel.innerHTML = await replay.text()
  } catch {
    guidePanel.textContent = 'Guide unavailable'
  } finally {
    guideButton.disabled = false
  }
})
