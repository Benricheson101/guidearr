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
};

export type AppConfigSource =
  | Source<'plex', AppConfigPlexSourceData>
  | Source<'xmltv', AppConfigXmltvSourceData>;

export type AppConfig = {
  port: number;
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

  return config;
};
