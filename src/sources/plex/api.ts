import type {DvrData, GridData, LineupChannel} from './types.ts';

type Endpoint = (...args: string[]) => string;

const ENDPOINTS = {
  lineupChannels: lineup => `/lineups/${lineup}/channels`,
  dvrs: () => `/livetv/dvrs`,
  guideBulk: (channelGridKey, startDate, endDate) => {
    const qs = Object.entries({channelGridKey, startDate, endDate})
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');

    return `/grid/bulk?${qs}`;
  },
} as const satisfies {[key: string]: Endpoint};

type PlexAPIConfig = {
  token: string;
  server: string;
};

export class PlexAPI {
  /**
   * @param token Plex X-API-TOKEN
   */
  constructor(readonly config: PlexAPIConfig) {}

  async getLineupChannels(lineup: string): Promise<LineupChannel> {
    return fetch(this.#epg(ENDPOINTS.lineupChannels(lineup)), {
      headers: {accept: 'application/json'},
    }).then(r => r.json() as Promise<LineupChannel>);
  }

  async getDvrs(): Promise<DvrData> {
    return fetch(this.#server(ENDPOINTS.dvrs()), {
      headers: {accept: 'application/json'},
    }).then(r => r.json() as Promise<DvrData>);
  }

  async getGrid(channelGridKey: string, endDate: Date): Promise<GridData> {
    const formatDate = (d: Date) =>
      `${d.getFullYear()}-${(`00${d.getMonth() + 1}`).slice(-2)}-${(`00${d.getDate()}`).slice(-2)}`;

    const start = formatDate(new Date());
    const end = formatDate(endDate);

    return fetch(this.#epg(ENDPOINTS.guideBulk(channelGridKey, start, end)), {
      headers: {
        accept: 'application/json',
      },
    }).then(r => r.json() as Promise<GridData>);
  }

  #server(path: string): URL {
    const u = new URL(path, this.config.server);
    u.searchParams.append('X-Plex-Token', this.config.token);
    return u;
  }

  #epg(path: string): URL {
    const u = new URL(path, 'https://epg.provider.plex.tv');
    u.searchParams.append('X-Plex-Token', this.config.token);
    return u;
  }
}
