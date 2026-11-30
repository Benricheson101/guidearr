import {readFileSync} from 'node:fs';

import toml from 'toml';

type Source<Type extends string, Options extends {}> = {type: Type} & Options;

export type AppConfigPlexSourceData = {
  /** Plex API token */
  token: string;
  /** Plex server URL */
  server: string;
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
  port: number;
  days: number;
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

  config.port ||= 8_000;
  config.days ||= 7;

  return config;
};
