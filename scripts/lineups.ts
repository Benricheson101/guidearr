import {parseArgs} from 'node:util';

import {loadConfig} from '../src/config.js';
import {PlexAPI} from '../src/sources/plex/api.js';

const main = async () => {
  const config = loadConfig();

  const plexSource = config.sources.find(s => s.type === 'plex');

  const {values} = parseArgs({
    options: {
      'postal-code': {
        type: 'string',
        short: 'p',
        default: plexSource?.postal_code,
      },
      'api-token': {
        type: 'string',
        short: 't',
        default: plexSource?.token,
      },
      country: {
        type: 'string',
        short: 'c',
        default: plexSource?.country || 'US',
      },
    },
  });

  const postalCode = values['postal-code'];
  const token = values['api-token'];
  const country = values.country;

  if (!postalCode) {
    console.error('Missing `--postal-code <code>`');
    process.exit(1);
  }

  if (!token) {
    console.error('Missing `--api-token <token>');
    process.exit(1);
  }

  const plex = new PlexAPI(token);

  const lineups = await plex.getLineups(country, postalCode);

  const lineupInfo = lineups.MediaContainer.Lineup.map(({id, title, type}) => ({
    id,
    provider: title,
    type,
  }));
  console.table(lineupInfo, ['id', 'provider', 'type']);
  console.log(
    'info: use the value from the `id` column for `lineup` in config'
  );
};

main().catch(console.error);
