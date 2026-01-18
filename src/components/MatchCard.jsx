import { formatMatchTime, getMatchStatus, isLiveMatch } from '../services/api'

function MatchCard({ match }) {
  const { homeTeam, awayTeam, score, utcDate, status, odds } = match
  const isLive = isLiveMatch(status)
  const matchStatus = getMatchStatus(status)
  const isFinished = status === 'FINISHED'
  const isScheduled = status === 'SCHEDULED' || status === 'TIMED'

  const homeScore = score?.fullTime?.home ?? score?.halfTime?.home
  const awayScore = score?.fullTime?.away ?? score?.halfTime?.away
  const hasScore = homeScore !== null && homeScore !== undefined

  return (
    <div className={`match-card ${isLive ? 'live' : ''} ${isFinished ? 'finished' : ''}`}>
      {/* Time/Status Column */}
      <div className="match-time-col">
        {isScheduled ? (
          <span className="match-time">{formatMatchTime(utcDate)}</span>
        ) : (
          <span className={`match-status ${isLive ? 'live' : ''}`}>
            {isLive && <span className="live-dot"></span>}
            {matchStatus}
          </span>
        )}
      </div>

      {/* Home Team */}
      <div className="team home">
        <span className="team-name">{homeTeam.shortName || homeTeam.tla || homeTeam.name}</span>
        {homeTeam.crest && (
          <img
            src={homeTeam.crest}
            alt=""
            className="team-crest"
            onError={(e) => e.target.style.display = 'none'}
          />
        )}
      </div>

      {/* Score */}
      <div className="match-score-col">
        <span className={`score ${isLive ? 'live' : ''}`}>
          {hasScore ? `${homeScore} - ${awayScore}` : '- : -'}
        </span>
      </div>

      {/* Away Team */}
      <div className="team away">
        {awayTeam.crest && (
          <img
            src={awayTeam.crest}
            alt=""
            className="team-crest"
            onError={(e) => e.target.style.display = 'none'}
          />
        )}
        <span className="team-name">{awayTeam.shortName || awayTeam.tla || awayTeam.name}</span>
      </div>

      {/* Odds */}
      {odds && (
        <div className="match-odds">
          <button className="odd-btn" title={odds.bookmaker || 'Estimated'}>
            <span className="odd-label">1</span>
            <span className="odd-value">{odds.home.toFixed(2)}</span>
          </button>
          <button className="odd-btn" title={odds.bookmaker || 'Estimated'}>
            <span className="odd-label">X</span>
            <span className="odd-value">{odds.draw.toFixed(2)}</span>
          </button>
          <button className="odd-btn" title={odds.bookmaker || 'Estimated'}>
            <span className="odd-label">2</span>
            <span className="odd-value">{odds.away.toFixed(2)}</span>
          </button>
          {odds.bookmaker && <span className="bookmaker-badge">{odds.bookmaker}</span>}
        </div>
      )}
    </div>
  )
}

export default MatchCard
