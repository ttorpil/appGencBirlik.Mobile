import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Linking,
  TouchableOpacity,
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

const MailIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Rect x={3} y={5} width={18} height={14} rx={2} stroke="#0066cc" strokeWidth={2} />
    <Path d="M3 7l9 6 9-6" stroke="#0066cc" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const WebIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"
      stroke="#0066cc"
      strokeWidth={2}
    />
    <Path
      d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"
      stroke="#0066cc"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

export const ContactScreen = () => {
  const openLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error('Failed to open URL:', err));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Genç Birlik</Text>
        <Text style={styles.subtitle}>Bize ulaşın</Text>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => openLink('mailto:info@gencbirlik.org.tr')}
          >
            <MailIcon />
            <Text style={styles.rowText}>info@gencbirlik.org.tr</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.row}
            onPress={() => openLink('https://gencbirlik.org.tr')}
          >
            <WebIcon />
            <Text style={styles.rowText}>www.gencbirlik.org.tr</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © 2026 Genç Birlik Derneği. Tüm hakları saklıdır.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0066cc',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
  },
  rowText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  footer: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
