// PostgREST-compatible Amplify Gen 3 data API; publishable key only.
export function createDirectoryApi({ backend, key }, fetcher = fetch) {
  const api = new URL(backend);
  const base = api.href.replace(/\/+$/, '');
  if (!key) throw Error('Missing publishable key.');
  async function request(path, params = {}) {
    const target = new URL(base + '/rest/' + path);
    for (const [name, value] of Object.entries(params)) target.searchParams.set(name, value);
    const r = await fetcher(target.href, { headers: { apikey: key, Accept: 'application/json' } });
    if (!r.ok) throw Error('Amplify API returned HTTP ' + r.status);
    const result = await r.json();
    if (!Array.isArray(result)) throw Error('Unexpected response from database.');
    return result;
  }
  return {
    async stateCounts() {
      return request('rpc/get_state_counts', { order: 'state.asc.nullslast' });
    },
    async providers({ state = '', offset = 0, limit = 25 } = {}) {
      if (!Number.isInteger(offset) || offset < 0 || !Number.isInteger(limit) || limit < 1 || limit > 100) throw Error('Invalid page.');
      const params = {
        select: 'id,business_name,City,State,rating,reviews,verification_status',
        order: 'business_name.asc,id.asc',
        limit: String(limit),
        offset: String(offset)
      };
      if (state) params.State = 'eq.' + state;
      return request('providers', params);
    }
  };
}
