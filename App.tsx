import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { theme } from './src/constants/theme';
import Header from './src/components/Header';
import Footer from './src/components/Footer';
import PlayerItem from './src/components/PlayerItem';
import PlayerDetail from './src/components/PlayerDetail';
import MLBService, { Player } from './src/services/MLBService';

export default function App() {
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [filteredPlayers, setFilteredPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  // 1. ESTADOS DE FILTRADO Y ORDENAMIENTO
  const [posFilter, setPosFilter] = useState<'ALL' | 'HITTER' | 'PITCHER'>('ALL');
  const [sortBy, setSortBy] = useState<'NONE' | 'AVG' | 'HR' | 'H'>('NONE');

  // NAVEGACIÓN
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [view, setView] = useState<'list' | 'detail'>('list');

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await MLBService.getVenezuelanPlayers('2026');
      if (data.length === 0) throw new Error("No hay jugadores disponibles.");
      const dataWithStats = await MLBService.hydratePlayersStats(data, '2026');
      setAllPlayers(dataWithStats);
      setFilteredPlayers(dataWithStats);
      setLoading(false);
    } catch (err: any) {
      setError(err.message || "Error al conectar con la MLB.");
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // 2. FUNCIÓN MAESTRA DE FILTRADO Y ORDENAMIENTO
  const applyFilters = (text: string, position: string, sort: string) => {
    let result = [...allPlayers];

    // A. Filtrar por Nombre
    if (text) {
      result = result.filter(p => p.fullName.toLowerCase().includes(text.toLowerCase()));
    }

    // B. Filtrar por Posición
    if (position === 'HITTER') {
      result = result.filter(p => p.primaryPosition?.abbreviation !== 'P');
    } else if (position === 'PITCHER') {
      result = result.filter(p => p.primaryPosition?.abbreviation === 'P');
    }

    // C. Lógica de Ordenamiento
    if (sort === 'AVG') {
      result.sort((a, b) => {
        const valA = parseFloat(a.avg || '0');
        const valB = parseFloat(b.avg || '0');
        // Si es Picher, la mejor ERA es la más baja (ascendente)
        if (position === 'PITCHER') return valA - valB;
        // Si es Bateador, el mejor AVG es el más alto (descendente)
        return valB - valA;
      });
    } else if (sort === 'HR') {
      // Ordena por HR o Ponches (SO) de mayor a menor
      result.sort((a, b) => (b.hr || 0) - (a.hr || 0));
    } else if (sort === 'H') {
      // Ordena por Hits de mayor a menor
      if (position === 'PITCHER') {
        result.sort((a, b) => (b.w || 0) - (a.w || 0));
      }
      result.sort((a, b) => (b.hits || 0) - (a.hits || 0));
    }

    setFilteredPlayers(result);
  };

  // MANEJADORES DE EVENTOS
  const handleSearch = (text: string) => {
    setSearch(text);
    applyFilters(text, posFilter, sortBy);
  };

  const handlePosChange = (newPos: 'ALL' | 'HITTER' | 'PITCHER') => {
    setPosFilter(newPos);
    setSortBy('NONE'); // Reseteamos orden al cambiar categoría
    applyFilters(search, newPos, 'NONE');
  };

  const handleSortChange = (newSort: 'NONE' | 'AVG' | 'HR' | 'H') => {
    const nextSort = sortBy === newSort ? 'NONE' : newSort;
    setSortBy(nextSort);
    applyFilters(search, posFilter, nextSort);
  };

  const handlePlayerPress = (player: Player) => {
    setSelectedPlayer(player);
    setView('detail');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        {view === 'list' ? (
          <>
            <Header />

            {error ? (
              <View style={styles.centerContainer}>
                <Text style={styles.errorTitle}>¡Ups! Algo falló</Text>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={loadData}>
                  <Text style={styles.retryText}>REINTENTAR</Text>
                </TouchableOpacity>
              </View>
            ) : loading ? (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Conectando con la MLB...</Text>
              </View>
            ) : (
              <>
                {/* 3. FILTROS DE POSICIÓN */}
                <View style={styles.filterBar}>
                  <TouchableOpacity
                    style={[styles.filterTab, posFilter === 'ALL' && styles.filterTabActive]}
                    onPress={() => handlePosChange('ALL')}
                  >
                    <Text style={[styles.filterTabText, posFilter === 'ALL' && styles.filterTabTitleActive]}>TODOS</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.filterTab, posFilter === 'HITTER' && styles.filterTabActive]}
                    onPress={() => handlePosChange('HITTER')}
                  >
                    <Text style={[styles.filterTabText, posFilter === 'HITTER' && styles.filterTabTitleActive]}>BATEADORES</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.filterTab, posFilter === 'PITCHER' && styles.filterTabActive]}
                    onPress={() => handlePosChange('PITCHER')}
                  >
                    <Text style={[styles.filterTabText, posFilter === 'PITCHER' && styles.filterTabTitleActive]}>LANZADORES</Text>
                  </TouchableOpacity>
                </View>

                {/* 4. BARRA DE ORDENAMIENTO DINÁMICO */}
                {posFilter !== 'ALL' && (
                  <View style={styles.sortBar}>
                    <Text style={styles.sortLabel}>ORDENAR POR:</Text>

                    <TouchableOpacity
                      style={[styles.sortBtn, sortBy === 'AVG' && styles.sortBtnActive]}
                      onPress={() => handleSortChange('AVG')}
                    >
                      <Text style={[styles.sortBtnText, sortBy === 'AVG' && styles.sortBtnTextActive]}>
                        {posFilter === 'PITCHER' ? 'EFECTIVIDAD' : 'PROMEDIO'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.sortBtn, sortBy === 'HR' && styles.sortBtnActive]}
                      onPress={() => handleSortChange('HR')}
                    >
                      <Text style={[styles.sortBtnText, sortBy === 'HR' && styles.sortBtnTextActive]}>
                        {posFilter === 'PITCHER' ? 'PONCHES' : 'JONRONES'}
                      </Text>
                    </TouchableOpacity>
                  
                    <TouchableOpacity
                      style={[styles.sortBtn, sortBy === 'H' && styles.sortBtnActive]}
                      onPress={() => handleSortChange('H')}
                    >
                      <Text style={[styles.sortBtnText, sortBy === 'H' && styles.sortBtnTextActive]}>
                        {posFilter === 'PITCHER' ?'GANADOS' : 'HITS'}
                      </Text>
                    </TouchableOpacity>
                    
                  </View>
                )}

                <View style={styles.searchContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Buscar pelotero..."
                    placeholderTextColor={theme.colors.textMuted}
                    value={search}
                    onChangeText={handleSearch}
                  />
                  <Text style={styles.countText}>{filteredPlayers.length} encontrados</Text>
                </View>

                <FlatList
                  data={filteredPlayers}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <PlayerItem player={item} onPress={() => handlePlayerPress(item)} />
                  )}
                  contentContainerStyle={styles.listContent}
                  showsVerticalScrollIndicator={false}
                />
              </>
            )}
            <Footer />
          </>
        ) : (
          <PlayerDetail
            player={selectedPlayer!}
            onBack={() => setView('list')}
          />
        )}
        <StatusBar style="light" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },

  // ESTILOS DE LA BARRA DE FILTROS
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 15,
    gap: 8,
    justifyContent: 'center',
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: theme.colors.surfaceLight,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterTabActive: {
    backgroundColor: 'rgba(203, 251, 94, 0.1)',
    borderColor: theme.colors.primary,
  },
  filterTabText: { color: theme.colors.textMuted, fontSize: 10, fontWeight: '700' },
  filterTabTitleActive: { color: theme.colors.primary },

  // ESTILOS DE LA BARRA DE ORDENAMIENTO
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 15,
    gap: 10,
    justifyContent: 'center',
  },
  sortLabel: { color: theme.colors.textMuted, fontSize: 9, fontWeight: 'bold' },
  sortBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.accent,
  },
  sortBtnActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  sortBtnText: { color: theme.colors.textMuted, fontSize: 9, fontWeight: '900' },
  sortBtnTextActive: { color: theme.colors.background },

  searchContainer: { paddingHorizontal: 20, paddingVertical: 10 },
  input: {
    backgroundColor: theme.colors.surfaceLight,
    color: theme.colors.secondary,
    padding: 15,
    borderRadius: theme.roundness.md,
    fontSize: 16,
    borderWidth: 1,
    borderColor: theme.colors.accent,
  },
  countText: { color: theme.colors.primary, fontSize: 10, fontWeight: 'bold', marginTop: 8, textAlign: 'right' },
  listContent: { paddingHorizontal: 20, paddingBottom: 20 },
  loadingText: { color: theme.colors.textSecondary, marginTop: 15, fontSize: 14, fontWeight: 'bold' },
  errorTitle: { color: theme.colors.danger, fontSize: 20, fontWeight: '900', marginBottom: 10 },
  errorText: { color: theme.colors.textSecondary, fontSize: 14, textAlign: 'center', marginBottom: 30 },
  retryButton: { borderWidth: 2, borderColor: theme.colors.primary, paddingHorizontal: 30, paddingVertical: 12, borderRadius: theme.roundness.md },
  retryText: { color: theme.colors.primary, fontWeight: '900', fontSize: 12, letterSpacing: 2 }
});
