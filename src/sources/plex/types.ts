export type DvrData = {
  MediaContainer: {
    size: number;
    Dvr: {
      key: string;
      uuid: string;
      language: string;
      lineupTitle: string;
      lineup: string;
      country: string;
      postalCode: string;
      refreshedAt: number;
      epgIdentifier: string;
      Device: {
        parentID: number;
        key: string;
        uuid: string;
        uri: string;
        protocol: string;
        status: string;
        state: string;
        lastSeenAt: number;
        canTranscode: string;
        deviceAuth: string;
        deviceId: string;
        make: string;
        model: string;
        modelNumber: string;
        source: string;
        sources: string;
        thumb: string;
        title: string;
        tuners: string;
        ChannelMapping: {
          channelKey: string;
          deviceIdentifier: string;
          enabled: string;
          lineupIdentifier: string;
        }[];
        Setting: {
          id: string;
          label: string;
          summary: string;
          type: 'int' | 'bool' | 'text';
          default: string;
          value: string;
          hidden: boolean;
          advanced: boolean;
          group: string;
          enumValues?: string;
        }[];
      }[];
      Lineup: {
        id: string;
        title: string;
      }[];
      Setting: {
        id: string;
        label: string;
        summary: string;
        type: 'int' | 'bool' | 'text';
        default: string;
        value: string;
        hidden: boolean;
        advanced: boolean;
        group: string;
        enumValues?: string;
      }[];
    }[];
  };
};

export type DvrDevice =
  DvrData['MediaContainer']['Dvr'][number]['Device'][number];

export type GridData = {
  MediaContainer: {
    offset: number;
    totalSize: number;
    identifier: string;
    size: number;
    Metadata: {
      art?: string;
      guid: string;
      key: string;
      ratingKey: string;
      summary?: string;
      type: string;
      addedAt?: number;
      contentRating?: string;
      duration: number;
      grandparentArt: string;
      grandparentGuid: string;
      grandparentKey: string;
      grandparentRatingKey: string;
      grandparentThumb: string;
      grandparentTitle: string;
      grandparentType: string;
      index?: number;
      originallyAvailableAt: string;
      parentIndex: number;
      skipParent: boolean;
      thumb?: string;
      title: string;
      userState: boolean;
      year: number;
      Image: {
        alt: string;
        type:
          | 'background'
          | 'clearLogo'
          | 'coverArt'
          | 'coverPoster'
          | 'coverSquare'
          | 'snapshot';
        url: string;
      }[];
      Genre?: {
        filter: string;
        id: string;
        key: string;
        ratingKey: string;
        slug: string;
        tag: string;
        type: string;
        context: 'tag.genre';
      }[];
      Media: {
        beginsAt: number;
        premiere: boolean;
        duration: number;
        endsAt: number;
        id: string;
        live: boolean;
        onAir: boolean;
        videoResolution: string;
        origin: string;
      }[];
      Team?: {
        filter: string;
        ratingKey: string;
        tag: string;
        context: string;
      }[];
    }[];
  };
};

export type Airing = GridData['MediaContainer']['Metadata'][number];

export type LineupChannel = {
  MediaContainer: {
    title: string;
    identifier: string;
    size: number;
    Channel: {
      affiliateCallSign: string;
      callSign: string;
      gridKey: string;
      hidden: boolean;
      id: string;
      isHd: boolean;
      language: string;
      shortTitle?: string;
      thumb?: string;
      title: string;
      vcn: string;
    }[];
  };
};

export type LineupData = {
  MediaContainer: {
    identifier: string;
    size: number;
    Lineup: {
      followed: boolean;
      id: string;
      isNational: boolean;
      key: string;
      source: 'Gracenote';
      title: string;
      type: 'cable' | 'satellite' | 'ota';
    }[];
  };
};
