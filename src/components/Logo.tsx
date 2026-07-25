import React from 'react';
import { SvgXml } from 'react-native-svg';
import { logoSvgXml } from '../asssets/logoSvgXml';

interface LogoProps {
  height?: number;
}

const ASPECT_RATIO = 1319 / 333;

export const Logo = ({ height = 32 }: LogoProps) => (
  <SvgXml xml={logoSvgXml} height={height} width={height * ASPECT_RATIO} />
);
