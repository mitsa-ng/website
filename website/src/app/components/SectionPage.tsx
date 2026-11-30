export default function SectionPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-view">
      <div className="page active page-entering">{children}</div>
    </div>
  )
}
