export const youtube = {
    baseUrl: 'https://www.youtube.com/',
    channel: '@gjriversideraceway',
    channelHandle: '@GJRiversideRaceway',
    channelName: 'GJ Riverside Raceway',
    getChannelLink: () => `${youtube.baseUrl}${youtube.channel}`,
    getVideoLink: (videoId: string) => `${youtube.baseUrl}watch?v=${videoId}`,
}