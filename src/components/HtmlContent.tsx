/**
 * Backend'in Quill editöründen gelen HTML içeriği için hafif render bileşeni.
 * Desteklenen: p, div, h1-h6, strong/b, em/i, u, s, a, br, ul/ol/li,
 * blockquote, img, iframe (link olarak). Diğer etiketler içerikleriyle
 * birlikte düz metin olarak gösterilir.
 */
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Linking,
  TextStyle,
  useWindowDimensions,
} from 'react-native';
import { colors, spacing, typography, WEBSITE_URL } from '../theme';
import { ImageViewer } from './ImageViewer';

// ---------- Ayrıştırma ----------

type HtmlNode =
  | { type: 'text'; text: string }
  | { type: 'el'; tag: string; attrs: Record<string, string>; children: HtmlNode[] };

const VOID_TAGS = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'source', 'wbr']);
const BLOCK_TAGS = new Set([
  'p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li',
  'blockquote', 'pre', 'figure', 'section', 'article', 'img', 'hr', 'iframe', 'table',
]);

const decodeEntities = (s: string) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&(apos|#39);/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/g, '&');

const parseAttrs = (raw: string) => {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    attrs[m[1].toLowerCase()] = decodeEntities(m[3] ?? m[4] ?? m[5] ?? '');
  }
  return attrs;
};

export const parseHtml = (html: string): HtmlNode[] => {
  const root: HtmlNode = { type: 'el', tag: 'root', attrs: {}, children: [] };
  const stack: Extract<HtmlNode, { type: 'el' }>[] = [root as any];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*?)(\/?)>|([^<]+)|</g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) {
      top.children.push({ type: 'text', text: decodeEntities(m[5]) });
    } else if (m[2]) {
      const tag = m[2].toLowerCase();
      if (m[1]) {
        // kapanış etiketi: eşleşen açılışa kadar yığından çıkar
        for (let i = stack.length - 1; i > 0; i--) {
          if (stack[i].tag === tag) {
            stack.length = i;
            break;
          }
        }
      } else {
        const node = { type: 'el' as const, tag, attrs: parseAttrs(m[3]), children: [] };
        top.children.push(node);
        if (!VOID_TAGS.has(tag) && !m[4]) {
          stack.push(node);
        }
      }
    } else if (m[0] === '<') {
      top.children.push({ type: 'text', text: '<' });
    }
  }
  return root.type === 'el' ? root.children : [];
};

// ---------- Render ----------

const resolveUrl = (url: string) => {
  if (!url) {
    return url;
  }
  if (url.startsWith('//')) {
    return `https:${url}`;
  }
  if (url.startsWith('/')) {
    return `${WEBSITE_URL}${url}`;
  }
  return url;
};

const openUrl = (url: string) => {
  Linking.openURL(resolveUrl(url)).catch(err => console.warn('Link açılamadı:', err));
};

const isBlock = (n: HtmlNode) => n.type === 'el' && BLOCK_TAGS.has(n.tag);

const hasVisibleContent = (nodes: HtmlNode[]): boolean =>
  nodes.some(n =>
    n.type === 'text'
      ? n.text.trim().length > 0
      : n.tag === 'img' || n.tag === 'iframe' || hasVisibleContent(n.children),
  );

const alignFromClass = (attrs: Record<string, string>): TextStyle | undefined => {
  const cls = attrs.class || '';
  if (cls.includes('ql-align-center')) {
    return { textAlign: 'center' };
  }
  if (cls.includes('ql-align-right')) {
    return { textAlign: 'right' };
  }
  if (cls.includes('ql-align-justify')) {
    return { textAlign: 'justify' };
  }
  return undefined;
};

const renderInline = (nodes: HtmlNode[], keyPrefix: string): React.ReactNode[] =>
  nodes.map((n, i) => {
    const key = `${keyPrefix}.${i}`;
    if (n.type === 'text') {
      return n.text.replace(/\s+/g, ' ');
    }
    const kids = renderInline(n.children, key);
    switch (n.tag) {
      case 'br':
        return '\n';
      case 'strong':
      case 'b':
        return <Text key={key} style={styles.bold}>{kids}</Text>;
      case 'em':
      case 'i':
        return <Text key={key} style={styles.italic}>{kids}</Text>;
      case 'u':
        return <Text key={key} style={styles.underline}>{kids}</Text>;
      case 's':
      case 'strike':
        return <Text key={key} style={styles.strike}>{kids}</Text>;
      case 'a':
        return (
          <Text
            key={key}
            style={styles.link}
            onPress={n.attrs.href ? () => openUrl(n.attrs.href) : undefined}
            accessibilityRole="link"
          >
            {kids}
          </Text>
        );
      default:
        return <Text key={key}>{kids}</Text>;
    }
  });

/** Gövdedeki bir görsele dokunulduğunda çağrılır (ör. tam ekran görüntüleyici). */
const ImagePressContext = createContext<((uri: string) => void) | undefined>(undefined);

const AutoImage = ({ uri }: { uri: string }) => {
  const onImagePress = useContext(ImagePressContext);
  const { width: screenWidth } = useWindowDimensions();
  const [ratio, setRatio] = useState(16 / 9);
  useEffect(() => {
    let cancelled = false;
    Image.getSize(
      uri,
      (w, h) => {
        if (!cancelled && w > 0 && h > 0) {
          setRatio(w / h);
        }
      },
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [uri]);
  const image = (
    <Image
      source={{ uri }}
      style={[styles.image, { maxWidth: screenWidth, aspectRatio: ratio }]}
      resizeMode="contain"
    />
  );
  if (!onImagePress) {
    return image;
  }
  return (
    <Pressable
      onPress={() => onImagePress(uri)}
      accessibilityRole="imagebutton"
      accessibilityLabel="Görseli büyüt"
    >
      {image}
    </Pressable>
  );
};

const HEADING_STYLES: Record<string, TextStyle> = {
  h1: { fontSize: 24, lineHeight: 30 },
  h2: { fontSize: 21, lineHeight: 27 },
  h3: { fontSize: 18, lineHeight: 24 },
  h4: { fontSize: 16, lineHeight: 22 },
  h5: { fontSize: 15, lineHeight: 21 },
  h6: { fontSize: 14, lineHeight: 20 },
};

const renderBlocks = (nodes: HtmlNode[], keyPrefix: string): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  let inlineRun: HtmlNode[] = [];

  const flushInline = () => {
    if (inlineRun.length && hasVisibleContent(inlineRun)) {
      const key = `${keyPrefix}.t${out.length}`;
      out.push(
        <Text key={key} style={styles.paragraph}>
          {renderInline(inlineRun, key)}
        </Text>,
      );
    }
    inlineRun = [];
  };

  nodes.forEach((n, i) => {
    if (!isBlock(n)) {
      inlineRun.push(n);
      return;
    }
    flushInline();
    const el = n as Extract<HtmlNode, { type: 'el' }>;
    const key = `${keyPrefix}.${i}`;
    const align = alignFromClass(el.attrs);

    switch (el.tag) {
      case 'img':
        if (el.attrs.src) {
          out.push(<AutoImage key={key} uri={resolveUrl(el.attrs.src)} />);
        }
        return;
      case 'iframe':
        if (el.attrs.src) {
          out.push(
            <Text key={key} style={[styles.paragraph, styles.link]} onPress={() => openUrl(el.attrs.src)}>
              ▶ Videoyu izle
            </Text>,
          );
        }
        return;
      case 'hr':
        out.push(<View key={key} style={styles.hr} />);
        return;
      case 'ul':
      case 'ol': {
        let counter = 0;
        out.push(
          <View key={key} style={styles.list}>
            {el.children
              .filter(c => c.type === 'el' && c.tag === 'li')
              .map((li, j) => {
                counter += 1;
                const liKey = `${key}.${j}`;
                const marker = el.tag === 'ol' ? `${counter}.` : '•';
                return (
                  <View key={liKey} style={styles.listItem}>
                    <Text style={styles.listMarker}>{marker}</Text>
                    <View style={styles.listBody}>
                      {renderBlocks((li as any).children, liKey)}
                    </View>
                  </View>
                );
              })}
          </View>,
        );
        return;
      }
      case 'blockquote':
        out.push(
          <View key={key} style={styles.blockquote}>
            {renderBlocks(el.children, key)}
          </View>,
        );
        return;
      default:
        break;
    }

    if (!hasVisibleContent(el.children)) {
      // Quill'in boş satırı: <p><br></p>
      out.push(<View key={key} style={styles.spacer} />);
      return;
    }

    if (HEADING_STYLES[el.tag]) {
      out.push(
        <Text key={key} style={[styles.heading, HEADING_STYLES[el.tag], align]}>
          {renderInline(el.children, key)}
        </Text>,
      );
      return;
    }

    // p / div / li içinde blok çocuk varsa (ör. görsel) View olarak sar
    if (el.children.some(isBlock)) {
      out.push(<View key={key}>{renderBlocks(el.children, key)}</View>);
      return;
    }

    out.push(
      <Text key={key} style={[styles.paragraph, align]}>
        {renderInline(el.children, key)}
      </Text>,
    );
  });

  flushInline();
  return out;
};

export const HtmlContent = ({
  html,
  onImagePress,
}: {
  html: string;
  onImagePress?: (uri: string) => void;
}) => {
  const nodes = React.useMemo(() => parseHtml(html || ''), [html]);
  // Dışarıdan bir işleyici verilmezse görselleri kendi görüntüleyicisinde açar.
  const [viewerUri, setViewerUri] = useState<string | null>(null);
  return (
    <ImagePressContext.Provider value={onImagePress ?? setViewerUri}>
      <View>{renderBlocks(nodes, 'h')}</View>
      {onImagePress ? null : (
        <ImageViewer uri={viewerUri} onClose={() => setViewerUri(null)} />
      )}
    </ImagePressContext.Provider>
  );
};

const styles = StyleSheet.create({
  paragraph: {
    ...typography.body,
    marginBottom: spacing.sm,
  },
  heading: {
    fontWeight: '800',
    color: colors.navy,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  underline: { textDecorationLine: 'underline' },
  strike: { textDecorationLine: 'line-through' },
  link: {
    color: colors.navy,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  image: {
    width: '100%',
    marginVertical: spacing.sm,
    borderRadius: 6,
    backgroundColor: colors.border,
  },
  hr: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  spacer: {
    height: spacing.sm,
  },
  list: {
    marginBottom: spacing.sm,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  listMarker: {
    ...typography.body,
    width: 22,
    color: colors.navy,
    fontWeight: '700',
  },
  listBody: {
    flex: 1,
  },
  blockquote: {
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
    paddingLeft: spacing.md,
    marginVertical: spacing.sm,
  },
});
