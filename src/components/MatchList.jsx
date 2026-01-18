import MatchCard from './MatchCard'

function MatchList({ matches }) {
  if (!matches || matches.length === 0) {
    return (
      <div className="empty-state">
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M32 20V44M20 32H44" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <h3>No matches found</h3>
        <p>There are no scheduled matches for this competition at the moment.</p>
      </div>
    )
  }

  // Group matches by date
  const groupedMatches = matches.reduce((groups, match) => {
    const date = new Date(match.utcDate).toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    })
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(match)
    return groups
  }, {})

  return (
    <div className="match-list">
      {Object.entries(groupedMatches).map(([date, dateMatches]) => (
        <div key={date} className="match-group">
          <h3 className="match-group-date">{date}</h3>
          <div className="match-group-items">
            {dateMatches.map(match => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default MatchList
