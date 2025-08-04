/// <reference types="vite/client" />

declare global {
  var window: Window & {
    microApp?: {
      getData(): any
    }
    unmount?: () => void
  }

  interface Window {
    microApp?: {
      getData(): any
    }
    unmount?: () => void
  }
}

export {}
