import {writeFileSync} from 'node:fs';

import XMLBuilder from 'fast-xml-builder';
import {schedule} from 'node-cron';

import {loadConfig} from './config.js';
import {plexToXmltv} from './sources/plex/source.js';
import {xmltvToXmltv} from './sources/xmltv/source.js';

const run = async () => {
  const config = loadConfig();

  console.error('[guidearr] guide generation starting');
  const start = Date.now();

  const endDate = new Date();
  endDate.setDate(endDate.getDate() + config.guide_length_days);

  const channels = [];
  const programs = [];

  for (const source of config.sources) {
    try {
      switch (source.type) {
        case 'plex': {
          const plexData = await plexToXmltv(source, endDate);

          channels.push(...(plexData.channel || []));
          programs.push(...(plexData.programme || []));

          break;
        }

        case 'xmltv': {
          const xmltvData = await xmltvToXmltv(source);
          if (!xmltvData) {
            continue;
          }

          channels.push(...(xmltvData.channel || []));
          programs.push(...(xmltvData.programme || []));
        }
      }
    } catch (err) {
      console.error(`[guidearr] ${source.type} failed. aborting.`, err);
      return;
    }
  }

  const builder = new XMLBuilder({
    ignoreAttributes: false,
    attributeNamePrefix: '@',
    textNodeName: '#text',
    suppressEmptyNode: true,
    format: true,
  });

  const xmltv = builder.build({
    '?xml': {
      '@version': '1.0',
      '@encoding': 'UTF-8',
    },
    tv: {
      '@generator-info-name': 'guidearr',
      '@source-info-name': 'Guidearr (various sources)',
      '@source-info-url': 'https://github.com/Benricheson101/guidearr',
      channel: channels,
      programme: programs,
    },
  });

  writeFileSync(config.output_path, xmltv, 'utf8');
  console.error(
    `[guidearr] done in ${((Date.now() - start) / 1_000).toPrecision(2)} seconds`
  );
};

const main = async () => {
  const config = loadConfig();

  run().catch(console.error);

  if (config.schedule) {
    schedule(config.schedule, async () => {
      run().catch(console.error);
    });
    console.error(`[cron] scheduled xmltv guide generation`);
  }
};

main().catch(console.error);
