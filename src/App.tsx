import { useState } from 'react'
import './App.css'

type CreditWindow = {
  id: string
  label: string
  usedPercentage: number
  remainingPercentage: number
  resetTime: string
}

const usageWindows: CreditWindow[] = [
  {
    id: 'five-hour',
    label: '5-hour window',
    usedPercentage: 62,
    remainingPercentage: 38,
    resetTime: 'May 1, 2026, 18:00',
  },
  {
    id: 'weekly',
    label: 'Weekly window',
    usedPercentage: 41,
    remainingPercentage: 59,
    resetTime: 'May 4, 2026, 09:00',
  },
]

const formatUpdatedAt = (date: Date) =>
  new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date)

function App() {
  const [updatedAt, setUpdatedAt] = useState(() => formatUpdatedAt(new Date()))

  const handleRefresh = () => {
    setUpdatedAt(formatUpdatedAt(new Date()))
  }

  return (
    <main className="app-shell">
      <section className="dashboard">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">Usage dashboard</p>
            <h1>Codex Credit Watcher</h1>
          </div>
          <button className="refresh-button" type="button" onClick={handleRefresh}>
            Manual refresh
          </button>
        </header>

        <div className="window-grid">
          {usageWindows.map((window) => (
            <article className="usage-card" key={window.id}>
              <div className="usage-card-header">
                <h2>{window.label}</h2>
                <span>{window.usedPercentage}% used</span>
              </div>

              <div
                className="usage-meter"
                aria-label={`${window.label}: ${window.usedPercentage}% used`}
              >
                <span style={{ width: `${window.usedPercentage}%` }} />
              </div>

              <dl className="usage-stats">
                <div>
                  <dt>Used percentage</dt>
                  <dd>{window.usedPercentage}%</dd>
                </div>
                <div>
                  <dt>Remaining percentage</dt>
                  <dd>{window.remainingPercentage}%</dd>
                </div>
                <div>
                  <dt>Reset time</dt>
                  <dd>{window.resetTime}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <footer className="dashboard-footer">
          <span>Updated at</span>
          <time>{updatedAt}</time>
        </footer>
      </section>
    </main>
  )
}

export default App
