type DataCommonsEndpoint = 'observation' | 'node' | 'resolve';

const dataCommonsEndpoints = new Set<string>([
  'observation',
  'node',
  'resolve',
]);

function isDataCommonsEndpoint(value: string | null): value is DataCommonsEndpoint {
  return value !== null && dataCommonsEndpoints.has(value);
}

function getDataCommonsConfig() {
  const endpoint = process.env.endPoint;
  const apiKey = process.env.apiKey;

  if (!endpoint || !apiKey) {
    return null;
  }

  try {
    const baseUrl = new URL(endpoint);
    if (baseUrl.protocol !== 'https:' || baseUrl.username || baseUrl.password) {
      return null;
    }

    baseUrl.pathname = `${baseUrl.pathname.replace(/\/+$/, '')}/`;
    baseUrl.search = '';
    baseUrl.hash = '';

    return { baseUrl, apiKey };
  } catch {
    return null;
  }
}

async function consumeDataCommons(request: Request): Promise<Response> {
  const requestUrl = new URL(request.url);
  const endpoint = requestUrl.searchParams.get('endpoint');

  if (!isDataCommonsEndpoint(endpoint)) {
    return Response.json(
      { error: 'Use endpoint=observation, endpoint=node, or endpoint=resolve.' },
      { status: 400 },
    );
  }

  const config = getDataCommonsConfig();
  if (!config) {
    return Response.json(
      { error: 'Data Commons API configuration is missing or invalid.' },
      { status: 500 },
    );
  }

  const upstreamUrl = new URL(endpoint, config.baseUrl);
  const headers = new Headers({ Accept: 'application/json' });
  const init: RequestInit = {
    method: request.method,
    headers,
    cache: 'no-store',
  };

  if (request.method === 'GET') {
    const params = new URLSearchParams(requestUrl.searchParams);
    params.delete('endpoint');
    params.delete('key');
    params.set('key', config.apiKey);
    upstreamUrl.search = params.toString();
  } else {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return Response.json({ error: 'Request body must be a JSON object.' }, { status: 400 });
    }

    headers.set('Content-Type', 'application/json');
    headers.set('X-API-Key', config.apiKey);
    init.body = JSON.stringify(body);
  }

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(upstreamUrl, init);
  } catch {
    return Response.json({ error: 'Unable to reach the Data Commons API.' }, { status: 502 });
  }

  const responseHeaders = new Headers();
  const contentType = upstreamResponse.headers.get('content-type');
  if (contentType) {
    responseHeaders.set('Content-Type', contentType);
  }

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });
}

export async function GET(request: Request): Promise<Response> {
  return consumeDataCommons(request);
}

export async function POST(request: Request): Promise<Response> {
  return consumeDataCommons(request);
}
