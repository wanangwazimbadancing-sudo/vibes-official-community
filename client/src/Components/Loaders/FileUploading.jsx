const outerDots = Array.from({ length: 18 }, (_, i) => {
  const angle = (i * 2 * Math.PI) / 18 - Math.PI / 2
  return [232 * Math.cos(angle), 232 * Math.sin(angle), 2 + i % 3]
})

const innerDots = [
  [322, 56, 3], [389, 64, 5],
  [446, 83, 3], [485, 113, 6], [487, 148, 3], [448, 175, 5], [391, 194, 3],
  [334, 203, 4], [269, 197, 5], [213, 182, 3], [169, 159, 5], [151, 129, 3],
  [178, 99, 6], [222, 77, 3], [275, 64, 4], [325, 87, 4], [382, 92, 6],
  [429, 115, 4], [436, 145, 6], [392, 166, 4], [344, 174, 5], [278, 174, 4],
  [231, 156, 6], [215, 128, 4], [249, 105, 5], [290, 91, 3], [359, 112, 3],
  [388, 133, 5], [355, 151, 3], [287, 150, 5], [260, 130, 3], [292, 110, 4],
].map(([x, y, r]) => [x - 320, (y - 129) * (232 / 104), r])

const dots = [...outerDots, ...innerDots].filter(([x, y]) => Math.abs(x) > 100 || Math.abs(y) > 48)

const styles = `
  .orbit-loader { position: relative; width: 100%; max-width: 280px; background: white; }
  .orbit-loader svg { display: block; width: 100%; }
  .orbit-loader-progress {
    position: absolute; inset: 0; display: grid; place-items: center;
    color: black; font: 600 24px/1 system-ui, sans-serif; font-variant-numeric: tabular-nums;
  }
  @keyframes orbit-loader-wave {
    0%, 100% { transform: scale(.8); opacity: .58; }
    42% { transform: scale(1.24); opacity: 1; }
    67% { transform: scale(.94); opacity: .78; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .orbit-loader circle {
      transform-origin: center; transform-box: fill-box;
      animation: orbit-loader-wave 2.8s ease-in-out infinite;
    }
  }
`

function LoadingPercentage({ progress }) {
  return (
    <div
      className="orbit-loader-progress"
      role="progressbar"
      aria-label="Uploading files"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
    >
      {progress}%
    </div>
  )
}

const FileUploading = ({ progress }) => {
  const percentage = Math.max(0, Math.min(100, Math.round(progress)))

  return (
    <div className="flex w-full justify-center">
      <div className="orbit-loader">
        <style>{styles}</style>
        <svg aria-hidden="true" viewBox="-255 -255 510 510" fill="black">
          {dots.map(([x, y, r], i) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r={r}
              style={{ animationDelay: `${-(x / 210 + y / 370 + i % 3 * 0.12)}s` }}
            />
          ))}
        </svg>
        <LoadingPercentage progress={percentage} />
      </div>
    </div>
  )
}

export default FileUploading
