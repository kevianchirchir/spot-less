export default function Page({ children }) {
  return (
    <main className="min-w-0 flex-1 overflow-y-auto rounded-xl bg-gradient-to-b from-[#2a3d33] to-[#121212] to-[260px] p-7">
      {children}
    </main>
  )
}