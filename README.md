<h1 align="center">Guidearr</h1>

Merge Plex's built-in EPG with external sources.

Plex doesn't let you use the built in TV guide and an external source. This means you can't use an HDHomeRun and something like Tunarr and have EPG guides for both. This uses Plex's internal EPG API to create an xmltv file, and merges it with external sources like Tunarr's or an iptv TV guide.

## Config Schema
The config goes in `./config.toml`
```ts
export type AppConfigSource =
  | {
      type: 'plex';
      /** Plex API token */
      token: string;
      /** Plex server URL */
      server: string;
    }
  | {
      type: 'xmltv';
      /** Either an http/https url or file path */
      source: string;
    };

export type AppConfig = {
  port: number;
  sources: AppConfigSource[];
};
```
