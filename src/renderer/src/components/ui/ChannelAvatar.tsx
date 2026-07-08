import { useState } from 'react'

interface ChannelAvatarProps {
  name: string
  color: string
  size: number
  radius?: number
  fontSize?: number
  artworkUrl?: string | null
}

function ChannelAvatar({
  name,
  color,
  size,
  radius,
  fontSize,
  artworkUrl
}: ChannelAvatarProps): React.JSX.Element {
  const [imgFailed, setImgFailed] = useState(false)
  const resolvedRadius = radius ?? Math.round(size * 0.22)

  if (artworkUrl && !imgFailed) {
    return (
      <img
        src={artworkUrl}
        alt=""
        onError={() => setImgFailed(true)}
        style={{
          width: size,
          height: size,
          borderRadius: resolvedRadius,
          objectFit: 'cover',
          flexShrink: 0
        }}
      />
    )
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: resolvedRadius,
        background: color,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: fontSize ?? Math.round(size * 0.42),
        fontWeight: 700,
        flexShrink: 0
      }}
    >
      {name[0]?.toUpperCase() ?? '?'}
    </div>
  )
}

export default ChannelAvatar
