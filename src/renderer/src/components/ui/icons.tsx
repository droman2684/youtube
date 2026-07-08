interface IconProps {
  size?: number
  color?: string
}

export function PlayTriangleIcon({ size = 12, color = 'white' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size}>
      <polygon points="6,3 17,10 6,17" fill={color} />
    </svg>
  )
}

export function InboxIcon({ size = 14 }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none">
      <path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function QueueIcon({ size = 14 }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none">
      <rect x="2" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <polygon points="7,8 13,11 7,14" fill="currentColor" />
    </svg>
  )
}

export function CameraIcon({ size = 12, color = 'white' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none">
      <path
        d="M3 6.5C3 5.67 3.67 5 4.5 5h1.6l.7-1.2c.18-.3.5-.5.86-.5h4.68c.36 0 .68.2.86.5l.7 1.2h1.6c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5h-11C3.67 15 3 14.33 3 13.5v-7Z"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="9.8" r="2.6" stroke={color} strokeWidth="1.4" />
    </svg>
  )
}

export function GearIcon({ size = 14, color = '#8A8680' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none">
      <path
        d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
        stroke={color}
        strokeWidth="1.4"
      />
      <path
        d="M16.6 11.2c.05-.4.08-.79.08-1.2s-.03-.8-.08-1.2l1.5-1.17a.36.36 0 0 0 .08-.46l-1.42-2.46a.36.36 0 0 0-.44-.16l-1.77.71a7.6 7.6 0 0 0-2.06-1.2L12.15 2.3a.35.35 0 0 0-.35-.3H8.2a.35.35 0 0 0-.35.3l-.27 1.86c-.75.29-1.44.7-2.06 1.2l-1.77-.71a.36.36 0 0 0-.44.16L1.9 7.27a.36.36 0 0 0 .08.46l1.5 1.17c-.05.4-.08.79-.08 1.2s.03.8.08 1.2L1.98 12.5a.36.36 0 0 0-.08.46l1.42 2.46c.1.16.28.22.44.16l1.77-.71c.62.5 1.31.91 2.06 1.2l.27 1.86c.03.17.18.3.35.3h3.6c.17 0 .32-.13.35-.3l.27-1.86a7.6 7.6 0 0 0 2.06-1.2l1.77.71c.16.06.34 0 .44-.16l1.42-2.46a.36.36 0 0 0-.08-.46l-1.5-1.17Z"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function GripIcon({ size = 14, color = '#C0BDB8' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none">
      <circle cx="7" cy="4" r="1.4" fill={color} />
      <circle cx="7" cy="10" r="1.4" fill={color} />
      <circle cx="7" cy="16" r="1.4" fill={color} />
      <circle cx="13" cy="4" r="1.4" fill={color} />
      <circle cx="13" cy="10" r="1.4" fill={color} />
      <circle cx="13" cy="16" r="1.4" fill={color} />
    </svg>
  )
}

export function CopyIcon({ size = 12, color = '#8A8680' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none">
      <rect x="7" y="7" width="10" height="10" rx="1.5" stroke={color} strokeWidth="1.4" />
      <path d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 4 2.5h7.5A1.5 1.5 0 0 1 13 4v.5" stroke={color} strokeWidth="1.4" />
    </svg>
  )
}

export function CheckIcon({ size = 12, color = '#48B87A' }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none">
      <path d="M3 10.5 7.5 15 17 5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChannelsIcon({ size = 14 }: IconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none">
      <rect x="2" y="2" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="11" y="2" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="2" y="11" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="11" y="11" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}
