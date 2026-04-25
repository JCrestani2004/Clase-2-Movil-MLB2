import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, ScrollView } from 'react-native';
import { theme } from '../constants/theme'; // Importamos el tema central
import { Player } from '../services/MLBService';

interface Props {
    player: Player;
    onBack: () => void;
}

export default function PlayerDetail({ player, onBack }: Props) {
    const isPitcher = player.primaryPosition?.abbreviation === 'P';

    const StatBox = ({ label, value, highlight = false }: { label: string, value: string | number | undefined, highlight?: boolean }) => (
        <View style={[styles.statBox, highlight && styles.highlightBox]}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={[styles.statValue, highlight && styles.highlightValue]}>{value}</Text>
        </View>
    );

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Encabezado con color primario del tema */}
            <View style={styles.topHeader}>
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <Text style={styles.backIcon}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>DETALLE DEL PELOTERO</Text>
                <View style={[styles.headerLine, { backgroundColor: theme.colors.primary }]} />
            </View>

            <View style={styles.mainCard}>
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: `https://img.mlbstatic.com/mlb-photos/image/upload/v1/people/${player.id}/headshot/67/current.png` }}
                        style={styles.playerImage}
                    />
                </View>

                <View style={styles.cardContent}>
                    <Text style={styles.playerName}>{player.fullName}</Text>
                    <Text style={styles.playerTeam}>{player.currentTeam?.name?.toUpperCase() || 'AGENTE LIBRE'}</Text>

                    {/* Badge con color del tema */}
                    <View style={[styles.seasonBadge, { backgroundColor: theme.colors.primary }]}>
                        <Text style={styles.seasonText}>TEMPORADA 2026</Text>
                    </View>

                    <View style={styles.statsGrid}>
                        {!isPitcher ? (
                            <>
                                <StatBox label="AVG" value={player.avg} />
                                <StatBox label="OPS" value={player.ops} />
                                <StatBox label="HR" value={player.hr} />
                                <StatBox label="RBI" value={player.rbi} />
                                <StatBox label="HITS" value={player.hits} />
                                <StatBox label="RUNS" value={player.runs} />
                                <StatBox label="SB" value={player.sb} highlight />
                                <StatBox label="OBP" value={player.obp} />
                                <StatBox label="SLG" value={player.slg} />
                                <StatBox label="SO" value={player.so} />
                                <StatBox label="BB" value={player.bb} />
                            </>
                        ) : (
                            <>
                                <StatBox label="ERA" value={player.avg} />
                                <StatBox label="WHIP" value={player.ops} />
                                <StatBox label="SO" value={player.hr} />
                                <StatBox label="W" value={player.w} />
                                <StatBox label="L" value={player.l} />
                                <StatBox label="SV" value={player.sv} />
                                <StatBox label="IP" value={player.dobles} highlight />
                            </>
                        )}
                    </View>
                </View>
            </View>

            <View style={styles.glossaryContainer}>
                <Text style={styles.glossaryTitle}>GLOSARIO DE ESTADÍSTICAS</Text>
                <View style={styles.glossaryGrid}>
                    <Text style={styles.glossaryItem}><Text style={styles.gBold}>AVG:</Text> Promedio de Bateo</Text>
                    <Text style={styles.glossaryItem}><Text style={styles.gBold}>OPS:</Text> Embasado + Slugging</Text>
                    <Text style={styles.glossaryItem}><Text style={styles.gBold}>HR:</Text> Jonrones</Text>
                    <Text style={styles.glossaryItem}><Text style={styles.gBold}>RBI:</Text> Carreras Impulsadas</Text>
                    <Text style={styles.glossaryItem}><Text style={styles.gBold}>SB:</Text> Bases Robadas</Text>
                </View>
            </View>
            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background // Usamos el negro del tema
    },
    topHeader: { alignItems: 'center', paddingTop: 20, paddingBottom: 10 },
    backButton: { position: 'absolute', left: 20, top: 20, zIndex: 10 },
    backIcon: { color: theme.colors.primary, fontSize: 24, fontWeight: 'bold' },
    headerTitle: { color: theme.colors.secondary, fontSize: 18, fontWeight: '900', letterSpacing: 1 },
    headerLine: { height: 3, width: 40, marginTop: 8, borderRadius: 2 },

    mainCard: {
        margin: 20,
        backgroundColor: theme.colors.surface, // Usamos el gris carbón
        borderRadius: theme.roundness.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.colors.accent,
    },
    imageContainer: {
        height: 250,
        backgroundColor: theme.colors.surfaceLight,
        justifyContent: 'flex-end',
        alignItems: 'center'
    },
    playerImage: { width: '100%', height: '100%', resizeMode: 'contain' },

    cardContent: { padding: 20, alignItems: 'center' },
    playerName: { color: theme.colors.secondary, fontSize: 28, fontWeight: '900', textAlign: 'center' },
    playerTeam: { color: theme.colors.textMuted, fontSize: 14, fontWeight: 'bold', marginTop: 4, letterSpacing: 1 },

    seasonBadge: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 20,
        marginBottom: 30
    },
    seasonText: { color: theme.colors.background, fontWeight: '900', fontSize: 12 },

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
    statBox: {
        width: '30%',
        backgroundColor: theme.colors.background,
        paddingVertical: 15,
        borderRadius: theme.roundness.md,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.accent
    },
    highlightBox: { borderColor: theme.colors.primary },
    statLabel: { color: theme.colors.textMuted, fontSize: 10, fontWeight: 'bold', marginBottom: 5 },
    statValue: { color: theme.colors.secondary, fontSize: 18, fontWeight: '900' },
    highlightValue: { color: theme.colors.primary },

    glossaryContainer: {
        margin: 20,
        padding: 20,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.roundness.md
    },
    glossaryTitle: { color: theme.colors.textMuted, fontSize: 12, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
    glossaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    glossaryItem: { color: theme.colors.textSecondary, fontSize: 11, width: '45%' },
    gBold: { color: theme.colors.primary, fontWeight: 'bold' }
});
