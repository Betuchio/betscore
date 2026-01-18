import { useState, useEffect } from 'react'
import Header from './components/Header'
import MatchList from './components/MatchList'
import Standings from './components/Standings'
import { fetchMatches, fetchStandings } from './services/api'

function App() {
  const [activeTab, setActiveTab] = useState('matches')
  const [activeLeague, setActiveLeague] = useState('PL')
  const [matches, setMatches] = useState([])
  const [standings, setStandings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const leagues = [
    { code: 'PL', name: 'Premier League', short: 'ENG' },
    { code: 'PD', name: 'La Liga', short: 'ESP' },
    { code: 'SA', name: 'Serie A', short: 'ITA' },
    { code: 'BL1', name: 'Bundesliga', short: 'GER' },
    { code: 'FL1', name: 'Ligue 1', short: 'FRA' },
    { code: 'CL', name: 'Champions League', short: 'UCL' },
    { code: 'ELC', name: 'Championship', short: 'ENG2' }
  ]

  const currentLeague = leagues.find(l => l.code === activeLeague)

  useEffect(() => {
    loadData()
  }, [activeLeague, activeTab])

  const loadData = async () => {
    setLoading(true)
    setError(null)

    try {
      if (activeTab === 'matches') {
        const data = await fetchMatches(activeLeague)
        setMatches(data)
      } else {
        const data = await fetchStandings(activeLeague)
        setStandings(data)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <Header />

      <div className="main-layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-header">Leagues</div>
          <div className="league-list">
            {leagues.map(league => (
              <div
                key={league.code}
                className={`league-item ${activeLeague === league.code ? 'active' : ''}`}
                onClick={() => setActiveLeague(league.code)}
              >
                <span className="league-icon">{league.short.slice(0, 3)}</span>
                <span>{league.name}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {/* Mobile League Selector */}
          <div className="mobile-leagues">
            {leagues.map(league => (
              <button
                key={league.code}
                className={`mobile-league-btn ${activeLeague === league.code ? 'active' : ''}`}
                onClick={() => setActiveLeague(league.code)}
              >
                {league.short}
              </button>
            ))}
          </div>

          {/* Content Header */}
          <div className="content-header">
            <span className="content-title">{currentLeague?.name}</span>
            <div className="tabs">
              <button
                className={`tab ${activeTab === 'matches' ? 'active' : ''}`}
                onClick={() => setActiveTab('matches')}
              >
                Matches
              </button>
              <button
                className={`tab ${activeTab === 'standings' ? 'active' : ''}`}
                onClick={() => setActiveTab('standings')}
              >
                Table
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              <p>{error}</p>
              <button onClick={loadData}>Try Again</button>
            </div>
          )}

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading...</p>
            </div>
          ) : (
            <>
              {activeTab === 'matches' && <MatchList matches={matches} />}
              {activeTab === 'standings' && <Standings standings={standings} />}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
