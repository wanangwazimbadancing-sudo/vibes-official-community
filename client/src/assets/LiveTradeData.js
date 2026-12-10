import clothesVideo from './Lives/Clothes.mp4'
import gameVideo from './Lives/Game.mp4'
import studioVideo from './Lives/Studio.mp4'

const liveVideos = [clothesVideo, gameVideo, studioVideo]

const liveTradeHosts = [
  { host: 'Alex Morgan', viewers: 248 },
  { host: 'Jamie Lee', viewers: 132 },
  { host: 'Taylor Kim', viewers: 876 },
  { host: 'Jordan Blake', viewers: 94 },
  { host: 'Morgan Reed', viewers: 521 },
  { host: 'Casey Rivera', viewers: 307 },
  { host: 'Riley Chen', viewers: 116 },
  { host: 'Avery Brooks', viewers: 403 },
]

export const liveTrades = liveTradeHosts.map((trade, index) => {
  return {
    id: index + 1,
    ...trade,
    video: liveVideos[index % liveVideos.length],
  }
})

export const initialMessages = [
  { id: 1, author: 'lexfinds', text: 'Love this! 😍', color: 'bg-violet-800' },
  { id: 2, author: 'mikecollects', text: 'Is it oversized?', color: 'bg-rose-500' },
  { id: 3, author: 'sarahh.lee', text: 'Those details are beautiful!', color: 'bg-amber-500' },
]