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
      /** the country the tv source is in */
      country: string;
      /** the postal code the tv source is in */
      postal_code: string;
      /** lineup id */
      lineup: string;
      /** hdhomerun url. set this so it only fetches the channels you need */
      hdhomerun_url?: string;
      /** overrides channel id. set this if two different tv guide entries conflict for your channel */
      channel_overrides?: {[channelNumber: string]: string};
    }
  | {
      type: 'xmltv';
      /** Either an http/https url or file path */
      source: string;
      /** Additional headers to add to remote xmltv request */
      headers?: {[key: string]: string}
    };

export type AppConfig = {
  /** where to write xmltv file to */
  output_path: string;
  /** node-cron schedule to automatically regenerate the xmltv file. (optional, only runs immediately if omitted) */
  schedule?: string;
  /** how many days the guide should be generated for (note: this only applies to some source, like plex. 'xmltv' uses the same length as the source) */
  guide_length_days: number;
  sources: AppConfigSource[];
};
```

# Tips
- When using with Tunarr, set `Settings (icon) > XMLTV > EPG (Hours)` to be the same length of time as `config.days` so guide matches the length of your generated guide
