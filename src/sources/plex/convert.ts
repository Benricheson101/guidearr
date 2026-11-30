import type {Airing, LineupChannel} from './types.js';

const english = (text?: string) =>
  text ? {'@lang': 'en', '#text': text} : undefined;

const padZero = (s: number) => s.toString().padStart(2, '0');
const IMAGE_TYPE_MAP: {[key: string]: string} = {
  coverPoster: 'poster',
  background: 'backdrop',
  snapshot: 'still',
};

const formatTime = (unixSeconds: number) =>
  `${new Date(unixSeconds * 1000).toISOString().replace(/[-:T]/g, '').slice(0, 14)} +0000`;

export const convertChannel = (c: {
  channelNumber: string;
  gridKey: string;
  lineupChannel: LineupChannel['MediaContainer']['Channel'][number] | undefined;
}) => ({
  '@id': c.channelNumber,
  'display-name': [
    c.lineupChannel?.title,
    c.lineupChannel?.affiliateCallSign,
    c.channelNumber,
  ].filter(Boolean),
  icon: c.lineupChannel?.thumb ? {'@src': c.lineupChannel.thumb} : undefined,
});

export const convertAiring = (
  airing: Airing,
  media: Airing['Media'][number],
  channelID: string
) => {
  const isEpisode = airing.type === 'episode';
  const hasEpisodeNumber = airing.index !== undefined;
  const poster =
    airing.Image?.find(i => i.type === 'coverPoster')?.url ||
    airing.grandparentThumb ||
    airing.thumb;
  const categories = (airing.Genre || []).map(g => g.tag);

  const images = airing.Image?.flatMap(img => {
    return img.type in IMAGE_TYPE_MAP
      ? [{'@type': IMAGE_TYPE_MAP[img.type], '#text': img.url}]
      : [];
  });

  return {
    '@start': formatTime(media.beginsAt),
    '@stop': formatTime(media.endsAt),
    '@channel': channelID,
    title: english(isEpisode ? airing.grandparentTitle : airing.title),
    'sub-title': english(
      isEpisode && airing.title !== airing.grandparentTitle
        ? airing.title
        : undefined
    ),
    desc: english(airing.summary),
    date: airing.type === 'movie' ? airing.year : undefined,
    category: categories.length ? categories.map(english) : undefined,
    icon: poster ? {'@src': poster} : undefined,
    'episode-num': hasEpisodeNumber
      ? [
          // season 3 episode 1 -> 2.0
          {
            '@system': 'xmltv_ns',
            '#text': `${airing.parentIndex > 0 ? airing.parentIndex - 1 : ''}.${airing.index! - 1}.`,
          },
          // season 3 episode 1 -> S03E01
          {
            '@system': 'onscreen',
            '#text': `S${padZero(airing.parentIndex)}E${padZero(airing.index!)}`,
          },
        ]
      : undefined,
    video: {quality: Number(media.videoResolution) >= 720 ? 'HDTV' : 'SDTV'},
    'previously-shown': media.premiere
      ? undefined
      : {
          '@start': airing.originallyAvailableAt
            ?.slice(0, 10)
            .replaceAll('-', ''),
        },
    new: media.premiere ? '' : undefined,
    rating: airing.contentRating
      ? {'@system': 'VCHIP', value: airing.contentRating}
      : undefined,
    image: images?.length ? images : undefined,
  };
};
