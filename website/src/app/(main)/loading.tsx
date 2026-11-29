const LINES = ['100%', '85%', '70%', '95%', '60%', '80%', '100%', '75%']

export default function MainLoading() {
  return (
    <div className="page active">
      <div className="page-header">
        <div className="skeleton" style={{ height: 32, width: 160, borderRadius: 8 }} />
      </div>
      <div style={{ padding: '0 20px' }}>
        {LINES.map((width, i) => (
          <div key={i} className="skeleton" style={{ height: 18, width, marginBottom: i === LINES.length - 1 ? 0 : i % 3 === 2 ? 28 : 14, borderRadius: 6 }} />
        ))}
      </div>
      <div style={{ padding: '0 20px', marginTop: 32 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          {[0, 1, 2].map(i => <div key={i} className="skeleton" style={{ width: '33%', height: 100, borderRadius: 12 }} />)}
        </div>
      </div>
    </div>
  )
}
