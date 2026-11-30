import {readFileSync} from 'node:fs';

import toml from 'toml';

type Source<Type extends string, Options extends {}> = {type: Type} & Options;

export type AppConfigPlexSourceData = {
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
};

export type AppConfigXmltvSourceData = {
  /** Either an http/https url or file path */
  source: string;
  /** Additional headers to add to remote xmltv request */
  headers?: {[key: string]: string};
};

export type AppConfigSource =
  | Source<'plex', AppConfigPlexSourceData>
  | Source<'xmltv', AppConfigXmltvSourceData>;

export type AppConfig = {
  /** where to write xmltv file to */
  output_path: string;
  /** node-cron schedule to automatically regenerate the xmltv file. (optional, only runs immediately if omitted) */
  schedule?: string;
  /** how many days the guide should be generated for (note: this only applies to some source, like plex. 'xmltv' uses the same length as the source) */
  guide_length_days: number;
  sources: AppConfigSource[];
};

const CONFIG_PATH = './config.toml';

let config: AppConfig;

export const loadConfig = (): AppConfig => {
  if (config !== undefined) {
    return config;
  }

  const configText = readFileSync(CONFIG_PATH, 'utf8');

  // TODO: validate this?
  config = toml.parse(configText);

  config.output_path ||= 'xmltv.xml';
  config.guide_length_days ||= 7;

  return config;
};
