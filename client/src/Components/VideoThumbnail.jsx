import { useState } from "react"

const COVER_FRAME_SECONDS = 3

const VideoThumbnail = ({ src, poster, className }) => {
  const [frameReady, setFrameReady] = useState(Boolean(poster))

  const seekToCoverFrame = (event) => {
    if (poster) {
      setFrameReady(true)
      return
    }

    const video = event.currentTarget
    const duration = video.duration
    if (!Number.isFinite(duration) || duration <= 0) {
      setFrameReady(true)
      return
    }

    const frameTime = Math.min(
      COVER_FRAME_SECONDS,
      Math.max(0, duration - 0.05),
    )
    if (Math.abs(video.currentTime - frameTime) < 0.05) {
      setFrameReady(true)
      return
    }

    video.currentTime = frameTime
  }

  return (
    <video
      src={src}
      poster={poster || undefined}
      muted
      playsInline
      preload="metadata"
      aria-hidden="true"
      onLoadedMetadata={seekToCoverFrame}
      onSeeked={() => setFrameReady(true)}
      onError={() => setFrameReady(true)}
      className={className}
      style={!poster && !frameReady ? { visibility: "hidden" } : undefined}
    />
  )
}

export default VideoThumbnail
