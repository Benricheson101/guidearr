import {writeFileSync} from 'node:fs';

import XMLBuilder from 'fast-xml-builder';

import {loadConfig} from './config.js';
import {plexToXmltv} from './sources/plex/source.js';
import {xmltvToXmltv} from './sources/xmltv/source.js';

const main = async () => {
  const config = loadConfig();

  const endDate = new Date();
  endDate.setDate(endDate.getDate() + config.days);

  const channels = [];
  const programs = [];

  for (const source of config.sources) {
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
  // console.log(xmltv);

  writeFileSync('xmltv.xml', xmltv, 'utf8');
};

main().catch(console.error);
