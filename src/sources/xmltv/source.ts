import {readFileSync, statSync} from 'node:fs';

import {EntityDecoder} from '@nodable/entities';
import {XMLParser} from 'fast-xml-parser';

import type {AppConfigXmltvSourceData} from '../../config.js';

const ARRAY_ELEMENTS = new Set([
  'channel',
  'programme',
  'display-name',
  'category',
  'episode-num',
  'icon',
  'image',
]);

export const xmltvToXmltv = async (
  xmltvConfigData: AppConfigXmltvSourceData
) => {
  let data: any;

  if (
    xmltvConfigData.source.startsWith('http://') ||
    xmltvConfigData.source.startsWith('https://')
  ) {
    const res = await fetch(
      xmltvConfigData.source,
      xmltvConfigData.headers ? {headers: xmltvConfigData.headers} : undefined
    );

    if (!res.ok) {
      throw new Error('Failed to fetch xmltv', {cause: res});
    }

    data = await res.text();
  } else {
    if (!statSync(xmltvConfigData.source, {throwIfNoEntry: false})) {
      throw new Error('source file does not exist', {
        cause: xmltvConfigData.source,
      });
    }

    data = readFileSync(xmltvConfigData.source, 'utf8');
  }

  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@',
    parseTagValue: false,
    entityDecoder: new EntityDecoder(),
    isArray: name => ARRAY_ELEMENTS.has(name),
  });

  const {tv} = parser.parse(data);

  return tv as {channel: any; programme: any};
};
