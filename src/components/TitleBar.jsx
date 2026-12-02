import Icon from './Icon'

const win = (m) => () => window.pywebview?.api?.[m]?.()

export default function TitleBar({ canBack, onBack, onSignOut }) {
  const btn = 'grid h-9 w-12 place-items-center text-neutral-300 hover:bg-white/10'
  return (
    <div className="flex h-9 shrink-0 select-none items-center bg-black">
      <button onClick={onBack} disabled={!canBack} aria-label="Back"
        className={`${btn} disabled:opacity-30 disabled:hover:bg-transparent`}>
        <Icon name="back" />
      </button>
      <div className="pywebview-drag-region h-full flex-1 px-3 text-xs leading-9 text-neutral-400"
        onDoubleClick={win('toggle_maximize')}>
        Re-Spotify
      </div>
      {onSignOut && (
        <button onClick={onSignOut} className="h-9 px-3 text-xs text-neutral-300 hover:bg-white/10 hover:text-white">
          Sign out
        </button>
      )}
      <button onClick={win('minimize')} aria-label="Minimize" className={btn}><Icon name="min" className="size-4" /></button>
      <button onClick={win('toggle_maximize')} aria-label="Maximize" className={btn}><Icon name="max" className="size-4" /></button>
      <button onClick={win('close')} aria-label="Close" className={`${btn} hover:!bg-red-600`}><Icon name="close" className="size-4" /></button>
    </div>
  )
}