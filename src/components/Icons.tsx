import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';

interface IconProps {
  color?: string;
  size?: number;
}

const SW = 2;
const stroke = (color: string) => ({
  stroke: color,
  strokeWidth: SW,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const MapPinIcon = ({ color = colors.navy, size = 24 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" {...stroke(color)} />
    <Circle cx={12} cy={9.5} r={2.5} {...stroke(color)} />
  </Svg>
);

export const BuildingIcon = ({ color = colors.navy, size = 24 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 21h18M5 21V9l7-5 7 5v12" {...stroke(color)} />
    <Path d="M9 21v-5h6v5M9 11h.01M15 11h.01" {...stroke(color)} />
  </Svg>
);

export const PhoneIcon = ({ color = colors.navy, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"
      {...stroke(color)}
    />
  </Svg>
);

export const MailIcon = ({ color = colors.navy, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={3} y={5} width={18} height={14} rx={2} {...stroke(color)} />
    <Path d="M3 7l9 6 9-6" {...stroke(color)} />
  </Svg>
);

export const GlobeIcon = ({ color = colors.navy, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={9} {...stroke(color)} />
    <Path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" {...stroke(color)} />
  </Svg>
);

export const InfoIcon = ({ color = colors.navy, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={9} {...stroke(color)} />
    <Path d="M12 11v5M12 8h.01" {...stroke(color)} />
  </Svg>
);

export const UsersIcon = ({ color = colors.navy, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={9} cy={8} r={3.5} {...stroke(color)} />
    <Path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.5a6.5 6.5 0 0 1 3.5 5.5" {...stroke(color)} />
  </Svg>
);

export const ChevronRightIcon = ({ color = colors.navy, size = 16 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 6l6 6-6 6" {...stroke(color)} />
  </Svg>
);

export const ShareIcon = ({ color = colors.textOnNavy, size = 22 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={18} cy={5} r={2.5} {...stroke(color)} />
    <Circle cx={6} cy={12} r={2.5} {...stroke(color)} />
    <Circle cx={18} cy={19} r={2.5} {...stroke(color)} />
    <Path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" {...stroke(color)} />
  </Svg>
);

export const SearchIcon = ({ color = colors.textMuted, size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={11} cy={11} r={7} {...stroke(color)} />
    <Path d="M20 20l-3.5-3.5" {...stroke(color)} />
  </Svg>
);

// --- Sosyal medya (dolgulu marka biçimleri, tek renk) ---

export const XIcon = ({ color = colors.textOnNavy, size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      fill={color}
      d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"
    />
  </Svg>
);

export const InstagramIcon = ({ color = colors.textOnNavy, size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={3} y={3} width={18} height={18} rx={5} {...stroke(color)} />
    <Circle cx={12} cy={12} r={4} {...stroke(color)} />
    <Circle cx={17.5} cy={6.5} r={0.6} fill={color} />
  </Svg>
);

export const FacebookIcon = ({ color = colors.textOnNavy, size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      fill={color}
      d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3z"
    />
  </Svg>
);

export const YouTubeIcon = ({ color = colors.textOnNavy, size = 20 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      fill={color}
      d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z"
    />
  </Svg>
);
