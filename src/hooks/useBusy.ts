import { onBeforeUnmount, ref, watch, type WatchSource } from 'vue'

// "loading" that turns into "busy" only if it lasts longer than a moment,
// so a fast answer does not flash a progress line (never true on the server: watch does not run there)
export function useBusy(loading: WatchSource<boolean>, delay = 150) {
  const busy = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(loading, (isLoading) => {
    clearTimeout(timer)
    if (isLoading) timer = setTimeout(() => (busy.value = true), delay)
    else busy.value = false
  })
  onBeforeUnmount(() => clearTimeout(timer))
  return busy
}
