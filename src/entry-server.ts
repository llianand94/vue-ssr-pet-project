import { createMemoryHistory } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import { createApp } from './app'

export async function render(url: string) {
  // fresh app, router and pinia for every request
  const { app, router, pinia } = createApp(createMemoryHistory())

  await router.push(url)
  await router.isReady()

  const html = await renderToString(app)
  return { html, state: pinia.state.value }
}
