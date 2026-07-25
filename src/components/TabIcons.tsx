import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

interface IconProps {
  color: string;
  size?: number;
  focused?: boolean;
}

const STROKE_WIDTH = 2;

export const HomeIcon = ({ color, size = 24 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 11.5L12 4l8 7.5"
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9"
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const NewsIcon = ({ color, size = 24 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x={3}
      y={5}
      width={14}
      height={15}
      rx={1.5}
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinejoin="round"
    />
    <Path
      d="M17 8.5h2.5A1.5 1.5 0 0 1 21 10v8.5a1.5 1.5 0 0 1-1.5 1.5H8"
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M6 8.5h8M6 11.5h8M6 14.5h5"
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
    />
  </Svg>
);

export const AnnouncementIcon = ({ color, size = 24 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 11v2a2 2 0 0 0 2 2h1l1 4h2l-1-4h2l8 4V7l-8 4H6a2 2 0 0 0-2 2z"
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M20 10.5v3"
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
    />
  </Svg>
);

export const ContactIcon = ({ color, size = 24 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4.5 4h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.63 1.5A16 16 0 0 1 3 6.63 1.5 1.5 0 0 1 4.5 4z"
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
