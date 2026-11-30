<h1 align="center">Guidearr :scroll:</h1>

Merge various xmltv sources into one.


### Background

Plex doesn't let you use the built in TV guide and an external source. This means you can't use an HDHomeRun and something like Tunarr and have EPG guides for both. This uses Plex's internal EPG API to create an xmltv file, and merges it with external sources like Tunarr's or an iptv TV guide.

# Supported Sources
- Plex (requires Plex Pass)
- Local xmltv file
- Remote xmltv file

# Config Schema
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
      /** Additional headers to add to remote xmltv request */
      headers?: {[key: string]: string}
    };

export type AppConfig = {
  /** port to serve xmltv. reachable at http://localhost:port/xmltv.xml */
  port: number;
  sources: AppConfigSource[];
};
```

# Tips
- When using with Tunarr, set `Settings (icon) > XMLTV > EPG (Hours)` to be the same length of time as `config.days` so guide matches the length of your generated guide
