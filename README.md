<h1 align="center">Guidearr :scroll:</h1>

Merge various xmltv sources into one.


### Background

Plex doesn't let you use the built in TV guide and an external source at the same time, which means you can't use an HDHomeRun and something like Tunarr or IPTV and have EPG TV guides for both. guidearr is able to export Plex's internal EPG and merge it other external sources.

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
  /**
   * node-cron schedule to automatically regenerate the xmltv file. (optional, only runs immediately if omitted)
   * e.g. to run at 12AM and 12PM: "0 0,12 * * *"
   */
  schedule?: string;
  /** how many days the guide should be generated for (note: this only applies to some source, like plex. 'xmltv' uses the same length as the source) */
  guide_length_days: number;
  sources: AppConfigSource[];
};
```

## Plex Source Config

Using Plex's built-in EPG requires Plex Pass. A few additional config options are required to fetch the correct data from Plex.

**`lineup`**: the `lineup` is the ID of which Plex lineup source to use. Many areas are serviced by multiple providers, as well as satellite and OTA options and have different channel listings. To find the correct listing, run the `./scripts/lineups.ts` script. By default, the script uses the first configured Plex source, but this can be overridden with the CLI flags shown below.
```sh
$ pnpm tsc && pnpm lineups --api-token <token> --postal-code <code> --country <country>

# or with docker:

$ docker run --rm -v ./config.toml:/usr/src/app/config.toml benricheson101/guidearr:latest lineups
```

**`hdhomerun_url`**: when the URL for your HDHomeRun is provided, only guide data for the channels it receives will be fetched. this both speeds up the guide generation, and makes it significantly smaller

**`channel_overrides`**: it is sometimes possible for Plex's EPG to return two different channels on the same OTA frequency. guidearr uses the first to come in, but if you want the second, you must use `channel_overrides`
```toml
[[sources]]
type = "plex"
# ...
[sources.channel_overrides]
"8.1" = "xxxxxxxxxxxxxxxxxxxxxxxx"
"8.2" = "xxxxxxxxxxxxxxxxxxxxxxxx"
```

## Xmltv Source Config

The `xmltv` source takes an existing xmltv guide and merges it with other sources. These can either be local files or remote files fetched over http.

**`source`**: the location of the xmltv file. `http`/`https` links can be used here, as well as paths to local files

**`headers`**: when using a remote xmltv file, additional headers can be provided. this is useful if it's behind header-based auth
```toml
[[sources]]
type = "xmltv"
source = "https://localhost/xmltv.xml"
[sources.headers]
authorization = "my-api-key"
```

# Tips
- When using with Tunarr, set `Settings (icon) > XMLTV > EPG (Hours)` to be the same length of time as `config.days` so guide matches the length of your generated guide
