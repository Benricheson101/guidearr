import type {AppConfigPlexSourceData} from '../../config.js';
import {PlexAPI} from './api.js';
import {convertAiring, convertChannel} from './convert.js';
import type {GridData, LineupChannel} from './types.js';

export const plexToXmltv = async (
  plexData: AppConfigPlexSourceData,
  endDate: Date
) => {
  const plex = new PlexAPI({token: plexData.token, server: plexData.server});
  const dvrData = await plex.getDvrs();

  const channels: {
    channelNumber: string;
    gridKey: string;
    lineupChannel:
      | LineupChannel['MediaContainer']['Channel'][number]
      | undefined;
  }[] = [];
  for (const dvr of dvrData.MediaContainer.Dvr) {
    const lineupID = new URL(dvr.lineup).pathname.slice(1);
    const lineup = await plex.getLineupChannels(lineupID);
    const lineupChannelsByGridKey = new Map(
      lineup.MediaContainer.Channel.map(c => [c.gridKey, c])
    );

    const mappings = dvr.Device.filter(d =>
      d.model.toUpperCase().includes('HDHOMERUN')
    )
      .flatMap(d => d.ChannelMapping)
      .filter(d => d.enabled === '1');

    for (const mapping of mappings) {
      const gridKey = mapping.channelKey.split('-')[1];
      channels.push({
        channelNumber: mapping.deviceIdentifier,
        gridKey,
        lineupChannel: lineupChannelsByGridKey.get(gridKey),
      });
    }
  }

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
