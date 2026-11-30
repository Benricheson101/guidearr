import type {GridData, LineupChannel, LineupData} from './types.ts';

type Endpoint = (...args: string[]) => string;

const ENDPOINTS = {
  lineupChannels: lineup => `/lineups/${lineup}/channels`,
  lineups: (country, postalCode) =>
    `/lineups?country=${encodeURIComponent(country)}&postalCode=${encodeURIComponent(postalCode)}`,
  guideBulk: (channelGridKey, startDate, endDate) => {
    const qs = Object.entries({channelGridKey, startDate, endDate})
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');

    return `/grid/bulk?${qs}`;
  },
} as const satisfies {[key: string]: Endpoint};

export const _fetch = async (...args: Parameters<typeof fetch>) => {
  const res = await fetch(...args);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`, {cause: res});
  }
  return res;
};

export class PlexAPI {
  /**
   * @param token Plex X-API-TOKEN
   */
  constructor(readonly token: string) {}

  async getLineupChannels(lineup: string): Promise<LineupChannel> {
    return _fetch(this.#epg(ENDPOINTS.lineupChannels(lineup)), {
      headers: {accept: 'application/json'},
    }).then(r => r.json() as Promise<LineupChannel>);
  }

  async getLineups(country: string, postalCode: string): Promise<LineupData> {
    return _fetch(
      this.#epg(ENDPOINTS.lineups(country.toUpperCase(), postalCode)),
      {
        headers: {accept: 'application/json'},
      }
    ).then(r => r.json() as Promise<LineupData>);
  }

  async getGrid(channelGridKey: string, endDate: Date): Promise<GridData> {
    const formatDate = (d: Date) =>
      `${d.getFullYear()}-${(`00${d.getMonth() + 1}`).slice(-2)}-${(`00${d.getDate()}`).slice(-2)}`;

    const start = formatDate(new Date());
    const end = formatDate(endDate);

    return _fetch(this.#epg(ENDPOINTS.guideBulk(channelGridKey, start, end)), {
      headers: {
        accept: 'application/json',
      },
    }).then(r => r.json() as Promise<GridData>);
  }

  #epg(path: string): URL {
    const u = new URL(path, 'https://epg.provider.plex.tv');
    u.searchParams.append('X-Plex-Token', this.token);
    return u;
  }
}
