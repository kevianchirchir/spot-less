import { useState } from 'react'

export default function useNav() {
  const [stack, setStack] = useState([{ view: 'home' }])
  return {
    page: stack.at(-1),
    canBack: stack.length > 1,
    go: (p) => setStack((s) => [...s, p].slice(-30)),
    goRoot: (view) => setStack([{ view }]),
    back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
  }
}