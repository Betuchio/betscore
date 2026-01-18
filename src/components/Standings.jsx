function Standings({ standings }) {
  if (!standings || standings.length === 0) {
    return (
      <div className="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <line x1="3" y1="16" x2="21" y2="16" />
        </svg>
        <h3>No standings available</h3>
        <p>Standings data is not available for this competition.</p>
      </div>
    )
  }

  return (
    <>
      <div className="standings-table">
        <div className="standings-header">
          <span className="col-pos">#</span>
          <span className="col-team">Team</span>
          <span className="col-played">M</span>
          <span className="col-won">W</span>
          <span className="col-draw">D</span>
          <span className="col-lost">L</span>
          <span className="col-gd">+/-</span>
          <span className="col-points">P</span>
        </div>

        <div className="standings-body">
          {standings.map((team, index) => (
            <div
              key={team.team.id}
              className={`standings-row ${getPositionClass(index + 1, standings.length)}`}
            >
              <span className="col-pos">{team.position}</span>
              <div className="col-team">
                {team.team.crest && (
                  <img
                    src={team.team.crest}
                    alt=""
                    className="team-crest-small"
                    onError={(e) => e.target.style.display = 'none'}
                  />
                )}
                <span className="team-name">{team.team.tla || team.team.shortName || team.team.name}</span>
              </div>
              <span className="col-played">{team.playedGames}</span>
              <span className="col-won">{team.won}</span>
              <span className="col-draw">{team.draw}</span>
              <span className="col-lost">{team.lost}</span>
              <span className={`col-gd ${team.goalDifference > 0 ? 'positive' : team.goalDifference < 0 ? 'negative' : ''}`}>
                {team.goalDifference > 0 ? '+' : ''}{team.goalDifference}
              </span>
              <span className="col-points">{team.points}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="standings-legend">
        <div className="legend-item champions">
          <span className="legend-color"></span>
          <span>Champions League</span>
        </div>
        <div className="legend-item europa">
          <span className="legend-color"></span>
          <span>Europa League</span>
        </div>
        <div className="legend-item relegation">
          <span className="legend-color"></span>
          <span>Relegation</span>
        </div>
      </div>
    </>
  )
}

function getPositionClass(position, totalTeams) {
  if (position <= 4) return 'champions'
  if (position <= 6) return 'europa'
  if (position > totalTeams - 3) return 'relegation'
  return ''
}

export default Standings
