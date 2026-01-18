const API_KEY = import.meta.env.VITE_FOOTBALL_API_KEY
const ODDS_API_KEY = import.meta.env.VITE_ODDS_API_KEY
const isDev = import.meta.env.DEV

// In production, use serverless function; in dev, use Vite proxy
const FOOTBALL_API_URL = isDev ? '/api/v4' : '/api/football'
const ODDS_API_URL = 'https://api.the-odds-api.com/v4'

// Only send auth header in development (production uses serverless function)
const getHeaders = () => isDev ? { 'X-Auth-Token': API_KEY } : {}

// Map Football-Data league codes to The Odds API sport keys
const leagueToOddsSport = {
  'PL': 'soccer_epl',
  'PD': 'soccer_spain_la_liga',
  'SA': 'soccer_italy_serie_a',
  'BL1': 'soccer_germany_bundesliga',
  'FL1': 'soccer_france_ligue_one',
  'CL': 'soccer_uefa_champs_league',
  'ELC': 'soccer_efl_champ'
}

// Get date range for last week and upcoming matches
function getDateRange() {
  const today = new Date()
  const lastWeek = new Date(today)
  lastWeek.setDate(today.getDate() - 7)
  const nextWeek = new Date(today)
  nextWeek.setDate(today.getDate() + 7)

  const formatDate = (date) => date.toISOString().split('T')[0]

  return {
    dateFrom: formatDate(lastWeek),
    dateTo: formatDate(nextWeek)
  }
}

// Fetch real odds from The Odds API
async function fetchOdds(leagueCode) {
  const sportKey = leagueToOddsSport[leagueCode]
  if (!sportKey || !ODDS_API_KEY) return {}

  try {
    const response = await fetch(
      `${ODDS_API_URL}/sports/${sportKey}/odds/?apiKey=${ODDS_API_KEY}&regions=eu&markets=h2h&oddsFormat=decimal`
    )

    if (!response.ok) {
      console.warn('Odds API error:', response.status)
      return {}
    }

    const data = await response.json()

    // Create a map of team names to odds
    const oddsMap = {}
    data.forEach(event => {
      const homeTeam = normalizeTeamName(event.home_team)
      const awayTeam = normalizeTeamName(event.away_team)
      const key = `${homeTeam}_${awayTeam}`

      // Prioritize bet365, then fallback to first available
      const bookmaker = event.bookmakers?.find(b =>
        b.key === 'bet365' || b.title?.toLowerCase().includes('bet365')
      ) || event.bookmakers?.[0]
      if (bookmaker) {
        const market = bookmaker.markets?.find(m => m.key === 'h2h')
        if (market) {
          const homeOdds = market.outcomes?.find(o => normalizeTeamName(o.name) === homeTeam)?.price
          const awayOdds = market.outcomes?.find(o => normalizeTeamName(o.name) === awayTeam)?.price
          const drawOdds = market.outcomes?.find(o => o.name === 'Draw')?.price

          if (homeOdds && awayOdds && drawOdds) {
            oddsMap[key] = {
              home: homeOdds,
              draw: drawOdds,
              away: awayOdds,
              bookmaker: bookmaker.title
            }
          }
        }
      }
    })

    return oddsMap
  } catch (error) {
    console.warn('Error fetching odds:', error)
    return {}
  }
}

// Normalize team names for matching
function normalizeTeamName(name) {
  if (!name) return ''
  return name
    .toLowerCase()
    .replace(/fc|cf|sc|afc|ssc/gi, '')
    .replace(/[^a-z0-9]/g, '')
    .trim()
}

// Match odds to a specific match
function findOddsForMatch(match, oddsMap) {
  const homeTeam = normalizeTeamName(match.homeTeam?.name || match.homeTeam?.shortName)
  const awayTeam = normalizeTeamName(match.awayTeam?.name || match.awayTeam?.shortName)

  // Try exact match
  const key = `${homeTeam}_${awayTeam}`
  if (oddsMap[key]) return oddsMap[key]

  // Try partial matching
  for (const [mapKey, odds] of Object.entries(oddsMap)) {
    const [mapHome, mapAway] = mapKey.split('_')
    if (
      (homeTeam.includes(mapHome) || mapHome.includes(homeTeam)) &&
      (awayTeam.includes(mapAway) || mapAway.includes(awayTeam))
    ) {
      return odds
    }
  }

  return null
}

// Generate fallback odds if real odds not available
function generateFallbackOdds(match) {
  const homeId = match.homeTeam?.id || 1
  const awayId = match.awayTeam?.id || 2
  const seed = (homeId * 7 + awayId * 13) % 100

  let home, draw, away

  if (seed < 30) {
    home = 1.40 + (seed % 10) * 0.08
    draw = 4.00 + (seed % 8) * 0.15
    away = 5.50 + (seed % 12) * 0.25
  } else if (seed < 50) {
    home = 1.80 + (seed % 10) * 0.10
    draw = 3.40 + (seed % 8) * 0.12
    away = 3.80 + (seed % 10) * 0.20
  } else if (seed < 70) {
    home = 2.20 + (seed % 8) * 0.12
    draw = 3.20 + (seed % 6) * 0.10
    away = 2.80 + (seed % 8) * 0.15
  } else if (seed < 85) {
    home = 2.80 + (seed % 10) * 0.15
    draw = 3.30 + (seed % 7) * 0.12
    away = 2.20 + (seed % 8) * 0.10
  } else {
    home = 4.50 + (seed % 12) * 0.20
    draw = 3.80 + (seed % 8) * 0.15
    away = 1.60 + (seed % 10) * 0.08
  }

  return {
    home: Math.round(home * 100) / 100,
    draw: Math.round(draw * 100) / 100,
    away: Math.round(away * 100) / 100,
    bookmaker: null
  }
}

export async function fetchMatches(leagueCode) {
  try {
    const { dateFrom, dateTo } = getDateRange()

    // Fetch matches and odds in parallel
    const [matchesResponse, oddsMap] = await Promise.all([
      fetch(
        `${FOOTBALL_API_URL}/competitions/${leagueCode}/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`,
        { headers: getHeaders() }
      ),
      fetchOdds(leagueCode)
    ])

    if (!matchesResponse.ok) {
      if (matchesResponse.status === 403) {
        throw new Error('API key is invalid or missing.')
      }
      throw new Error('Failed to fetch matches')
    }

    const data = await matchesResponse.json()
    const matches = data.matches || []

    // Add odds to each match
    return matches.map(match => {
      const realOdds = findOddsForMatch(match, oddsMap)
      return {
        ...match,
        odds: realOdds || generateFallbackOdds(match),
        hasRealOdds: !!realOdds
      }
    })
  } catch (error) {
    console.error('Error fetching matches:', error)
    throw error
  }
}

export async function fetchStandings(leagueCode) {
  try {
    const response = await fetch(`${FOOTBALL_API_URL}/competitions/${leagueCode}/standings`, {
      headers: getHeaders()
    })

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('API key is invalid or missing.')
      }
      throw new Error('Failed to fetch standings')
    }

    const data = await response.json()
    return data.standings?.[0]?.table || []
  } catch (error) {
    console.error('Error fetching standings:', error)
    throw error
  }
}

export function formatMatchDate(utcDate) {
  const date = new Date(utcDate)
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  })
}

export function formatMatchTime(utcDate) {
  const date = new Date(utcDate)
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function getMatchStatus(status) {
  const statusMap = {
    'SCHEDULED': 'Scheduled',
    'TIMED': 'Scheduled',
    'LIVE': 'Live',
    'IN_PLAY': 'Live',
    'PAUSED': 'HT',
    'FINISHED': 'FT',
    'POSTPONED': 'Post.',
    'CANCELLED': 'Canc.',
    'SUSPENDED': 'Susp.'
  }
  return statusMap[status] || status
}

export function isLiveMatch(status) {
  return ['LIVE', 'IN_PLAY', 'PAUSED'].includes(status)
}

export function isFinished(status) {
  return status === 'FINISHED'
}
