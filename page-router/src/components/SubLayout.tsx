




function SubLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <p className="bg-cyan-950 text-center text-xs py-2 rounded m-2">🌌 Lorem Picsum 🏞️</p>
      {children}
    </div>
  )
}

export default SubLayout;