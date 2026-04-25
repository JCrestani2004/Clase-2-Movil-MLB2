import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import { theme } from '../constants/theme';
import { Player } from '../services/MLBService';

// 1. Una sola interfaz con todo
interface Props {
    player: Player;
    onPress: () => void;
}

// 2. Recibimos AMBAS propiedades: player y onPress
export default function PlayerItem({ player, onPress }: Props) {
    const isPitcher = player.primaryPosition?.abbreviation === 'P';

    return (
        // 3. Asignamos el onPress al componente táctil
        <TouchableOpacity style={styles.card} onPress={onPress}>
            <Image
                source={{ uri: `https://img.mlbstatic.com/mlb-photos/image/upload/v1/people/${player.id}/headshot/67/current.png` }}
                style={styles.photo}
            />
            <View style={styles.info}>
                <Text style={styles.name}>{player.fullName}</Text>
                <Text style={styles.pos}>{player.primaryPosition?.abbreviation || 'N/A'}</Text>

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>{isPitcher ? 'ERA' : 'AVG'}</Text>
                        <Text style={styles.statValue}>{player.avg || (isPitcher ? '0.00' : '.000')}</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>{isPitcher ? 'SO' : 'HR'}</Text>
                        <Text style={styles.statValue}>{player.hr || 0}</Text>
                    </View>    
                                       
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>{isPitcher ? 'GANADOS' : 'HITS'}</Text>
                        <Text style={styles.statValue}>{player.hits || 0}</Text>                    
                    </View>                       
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.surface,
        flexDirection: 'row',
        padding: 15,
        borderRadius: theme.roundness.md,
        marginBottom: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.accent,
    },
    photo: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: theme.colors.surfaceLight,
    },
    info: {
        marginLeft: 20,
        flex: 1,
    },
    name: {
        color: theme.colors.secondary,
        fontSize: 18,
        fontWeight: 'bold',
    },
    pos: {
        color: theme.colors.textMuted,
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    statsRow: {
        flexDirection: 'row',
        marginTop: 10,
    },
    statBox: {
        marginRight: 10,
        backgroundColor: 'rgba(203, 251, 94, 0.05)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: 'rgba(203, 251, 94, 0.2)',
        minWidth: 50,
    },
    statLabel: {
        color: theme.colors.textMuted,
        fontSize: 8,
        fontWeight: 'bold',
    },
    statValue: {
        color: theme.colors.primary,
        fontSize: 14,
        fontWeight: '900',
    },
});