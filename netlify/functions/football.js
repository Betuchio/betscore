exports.handler = async (event) => {
  const path = event.path.replace('/.netlify/functions/football', '');
  const queryString = event.rawQuery ? `?${event.rawQuery}` : '';
  const url = `https://api.football-data.org/v4${path}${queryString}`;

  try {
    const response = await fetch(url, {
      headers: {
        'X-Auth-Token': process.env.FOOTBALL_API_KEY,
      },
    });

    const data = await response.json();

    return {
      statusCode: response.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify(data),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch data' }),
    };
  }
};
