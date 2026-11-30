import type {AppConfigPlexSourceData} from '../../config.js';
import {_fetch, PlexAPI} from './api.js';
import {convertAiring, convertChannel} from './convert.js';
import type {GridData, LineupChannel} from './types.js';

const describeLineups = async (
  plex: PlexAPI,
  country: string,
  postalCode: string
) => {
  const {
    MediaContainer: {Lineup: lineups},
  } = await plex.getLineups(country, postalCode);
  return lineups
    .map(l => `  ${l.id}\t${l.type.padEnd(9)}\t${l.title}`)
    .join('\n');
};

const getTunerChannelNrs = async (hdhrURL: string) => {
  const res = await _fetch(new URL('/lineup.json', hdhrURL)).then(
    r => r.json() as Promise<{GuideNumber: string}[]>
  );
  return new Set(res.map(c => c.GuideNumber));
};

type LineupChannelEntry = LineupChannel['MediaContainer']['Channel'][number];

const pickChannel = (
  lineupChannels: LineupChannelEntry[],
  overrides: {[channelNr: string]: string} = {}
) =>
  [...Map.groupBy(lineupChannels, c => c.vcn)].map(
    ([channelNumber, candidates]) => {
      const overrideGridKey = overrides[channelNumber]!;
      const chosen =
        candidates.find(c => c.gridKey === overrideGridKey) ||
        candidates.find(c => !c.hidden) ||
        candidates[0];

      if (candidates.length > 1 && !overrideGridKey) {
        const others = candidates
          .filter(c => c !== chosen)
          .map(c => `${c.title} (${c.gridKey})`);
        console.warn(
          `[plex] channel ${channelNumber}: using ${chosen.title} (${chosen.gridKey}) but also matched ${others.join(', ')}`
        );
      }

      return {channelNumber, gridKey: chosen.gridKey, lineupChannel: chosen};
    }
  );

export const plexToXmltv = async (
  plexData: AppConfigPlexSourceData,
  endDate: Date
) => {
  const plex = new PlexAPI(plexData.token);

  if (!plexData.lineup) {
    const lineupList = await describeLineups(
      plex,
      plexData.country,
      plexData.postal_code
    );
    throw new Error(
      `plex source has no lineup set. available lineups for ${plexData.postal_code}:\n${lineupList}`
    );
  }

  const lineup = await plex.getLineupChannels(plexData.lineup);
  let lineupChannels = lineup.MediaContainer.Channel;

  if (plexData.hdhomerun_url) {
    const tunerNumbers = await getTunerChannelNrs(plexData.hdhomerun_url);
    lineupChannels = lineupChannels.filter(c => tunerNumbers.has(c.vcn));
  }

  const channels = pickChannel(lineupChannels, plexData.channel_overrides);

  const programme = [];
  for (const channel of channels) {
    let grid: GridData;
    try {
      grid = await plex.getGrid(channel.gridKey, endDate);
    } catch (err) {
      console.error(
        `[channel=${channel.channelNumber}]: failed to fetch grid:`,
        err
      );
      continue;
    }

    const {
      MediaContainer: {size, totalSize, Metadata: metadata},
    } = grid;

    if (size < totalSize) {
      console.error(
        `[channel=${channel.channelNumber}]: response is paginated. got ${size} of ${totalSize} airings`
      );
    }

    programme.push(
      ...metadata.flatMap(a =>
        a.Media.map(m => convertAiring(a, m, channel.channelNumber))
      )
    );
  }

  return {
    programme,
    channel: channels.map(convertChannel),
  };
};
