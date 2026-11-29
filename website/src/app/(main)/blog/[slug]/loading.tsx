const LINES: [string, number][] = [['100%', 8], ['90%', 8], ['95%', 8], ['60%', 24], ['100%', 8], ['85%', 8], ['70%', 0]]

export default function BlogLoading() {
  return (
    <div className="page active" style={{ position: 'relative', padding: '60px 24px 24px' }}>
      <div className="skeleton" style={{ width: 80, height: 12, marginBottom: 8, borderRadius: 4 }} />
      <div className="skeleton" style={{ height: 28, width: '70%', marginBottom: 16, borderRadius: 4 }} />
      {LINES.map(([width, marginBottom], i) => (
        <div key={i} className="skeleton" style={{ height: 14, width, marginBottom, borderRadius: 4 }} />
      ))}
    </div>
  )
}
