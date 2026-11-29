import React from 'react';
import { SvgXml } from 'react-native-svg';
import { SvgCss } from 'react-native-svg/css';
import { logoSvgXml } from '../asssets/logoSvgXml';
import { logoWhiteSvgXml } from '../asssets/logoWhiteSvgXml';

interface LogoProps {
  height?: number;
  /** "light": koyu (lacivert) zemin için beyaz yazılı logo */
  variant?: 'dark' | 'light';
}

const DARK_ASPECT = 1319 / 333;
const LIGHT_ASPECT = 202 / 50;

export const Logo = ({ height = 32, variant = 'dark' }: LogoProps) =>
  variant === 'light' ? (
    <SvgCss xml={logoWhiteSvgXml} height={height} width={height * LIGHT_ASPECT} />
  ) : (
    <SvgXml xml={logoSvgXml} height={height} width={height * DARK_ASPECT} />
  );
