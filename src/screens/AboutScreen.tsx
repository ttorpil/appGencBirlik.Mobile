import React from 'react';
import {
    View,
    ScrollView,
    StyleSheet,
    Text,
    Linking,
    TouchableOpacity,
} from 'react-native';

export const AboutScreen = () => {
    const openLink = (url: string) => {
        Linking.openURL(url).catch(err =>
            console.error('Failed to open URL:', err),
        );
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Genç Birlik Derneği</Text>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Hakkımızda</Text>
                    <Text style={styles.text}>
                        Genç Birlik Derneği, gençlerin kişisel gelişimini ve toplumsal
                        katılımını teşvik etmek amacıyla kurulmuş bir sivil toplum
                        kuruluşudur.
                    </Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Vizyonumuz</Text>
                    <Text style={styles.text}>
                        Türkiye'nin dinamik ve bilinçli gençliğinin geleceğe değerli
                        katkılar sunmasını sağlamak.
                    </Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Misyonumuz</Text>
                    <Text style={styles.text}>
                        Gençlerin eğitimi, kültürel gelişimi ve sosyal sorumluluk
                        bilincinin arttırılması için projeler ve programlar yürütmek.
                    </Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>İletişim</Text>
                    <TouchableOpacity
                        style={styles.link}
                        onPress={() => openLink('mailto:info@gencbirlik.org.tr')}
                    >
                        <Text style={styles.linkText}>📧 info@gencbirlik.org.tr</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.link}
                        onPress={() => openLink('https://www.gencbirlik.org.tr')}
                    >
                        <Text style={styles.linkText}>🌐 www.gencbirlik.org.tr</Text>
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
        marginBottom: 24,
        textAlign: 'center',
    },
    section: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    text: {
        fontSize: 14,
        color: '#666',
        lineHeight: 22,
    },
    link: {
        paddingVertical: 8,
        paddingHorizontal: 0,
    },
    linkText: {
        fontSize: 14,
        color: '#0066cc',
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
