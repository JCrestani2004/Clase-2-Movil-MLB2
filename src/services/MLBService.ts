/**
     * MÉTODO: Hidratación Masiva de Estadísticas
     * ----------------------------------------
     * Este método resuelve el problema de "datos insuficientes" en la lista inicial.
     * 
     * ¿Cómo funciona?
     * 1. Toma una lista de jugadores básicos (solo nombre e ID).
     * 2. Realiza una petición por lote (Batch Request) usando personIds separados por comas.
     * 3. Usa el parámetro 'hydrate=stats' para pedir estadísticas de bateo y picheo.
     * 4. LÓGICA INTELIGENTE: Identifica si el jugador es un lanzador (P) o un bateador 
     *    para extraer el grupo de estadísticas correcto (pitching vs hitting).
     * 5. Transforma los datos complejos de la API en propiedades simples (avg, hr) 
     *    que el componente puede renderizar fácilmente.
     * 
     * @param players Array de jugadores a enriquecer.
     * @param season Año de la temporada para las estadísticas.
     * @returns Una nueva lista de jugadores con estadísticas reales inyectadas.
     */



const BASE_URL = 'https://statsapi.mlb.com/api/v1';
export interface Player {
    id: number;
    fullName: string;
    primaryPosition?: { abbreviation: string };
    currentTeam?: { id: number, name: string };
    // --- ESTADÍSTICAS BATEO (Hitting) ---
    avg?: string;
    ops?: string;
    hr?: number;
    rbi?: number;
    hits?: number;
    runs?: number;
    sb?: number;
    obp?: string;
    slg?: string;
    so?: number;
    bb?: number;
    dobles?: number;
    // --- ESTADÍSTICAS PICHEO (Pitching) ---
    era?: string;
    ip?: string;
    w?: number;
    l?: number;
    sv?: number;
}
class MLBService {
    async getVenezuelanPlayers(season: string = '2026'): Promise<Player[]> {
        try {
            const response = await fetch(`${BASE_URL}/sports/1/players?season=${season}`);
            const data = await response.json();
            return data.people.filter((p: any) => p.birthCountry === 'Venezuela');
        } catch (error) {
            console.error("Error en MLBService:", error);
            return [];
        }
    }
    async hydratePlayersStats(players: Player[], season: string): Promise<Player[]> {
        const ids = players.map(p => p.id).join(',');

        // 1. IMPORTANTE: Agregamos ",team" para forzar que el nombre del equipo baje en la hidratación
        const url = `${BASE_URL}/people?personIds=${ids}&hydrate=stats(group=[hitting,pitching],type=[season],season=${season}),team`;
        try {
            const response = await fetch(url);
            const data = await response.json();
            return players.map(p => {
                const personData = data.people.find((person: any) => person.id === p.id);
                const isPitcher = p.primaryPosition?.abbreviation === 'P';

                // 1. Buscamos todas las estadísticas y sus "splits"
                const statsGroup = isPitcher ? 'pitching' : 'hitting';
                const statsArray = personData?.stats?.find((s: any) => s.group.displayName === statsGroup);
                const splits = statsArray?.splits || [];

                // 2. Aquí está la clave: El "Mejor Split"
                // Prioridad: El split TOTAL (sin equipo) o el último split (donde tú viste el nombre)
                const bestSplit = splits.find((s: any) => !s.team) || splits[splits.length - 1];
                const stats = bestSplit?.stat;

                // 3. RECUPERAMOS EL NOMBRE del equipo desde el split si no está en la raíz
                const teamName = personData?.currentTeam?.name || bestSplit?.team?.name;
                const teamId = personData?.currentTeam?.id || bestSplit?.team?.id;

                // Si encontramos un nombre, creamos el objeto. Si no, mantenemos el anterior.
                const finalTeam = teamName ? {id: teamId, name: teamName } : p.currentTeam;

                if (isPitcher) {
                    return {
                        ...p,
                        currentTeam: finalTeam,
                        avg: stats?.era || '0.00',
                        hr: stats?.strikeOuts || 0,
                        dobles: stats?.inningsPitched || '0.0',
                        w: stats?.wins || 0,
                        l: stats?.losses || 0,
                        sv: stats?.saves || 0,
                        ops: stats?.whip || '0.00',
                    };
                } else {
                    return {
                        ...p,
                        currentTeam: finalTeam,
                        avg: stats?.avg || '.000',
                        ops: stats?.ops || '.000',
                        hr: stats?.homeRuns || 0,
                        rbi: stats?.rbi || 0,
                        hits: stats?.hits || 0,
                        runs: stats?.runs || 0,
                        sb: stats?.stolenBases || 0,
                        obp: stats?.obp || '.000',
                        slg: stats?.slg || '.000',
                        so: stats?.strikeOuts || 0,
                        bb: stats?.baseOnBalls || 0,
                        dobles: stats?.doubles || 0
                    };
                }
            });

        } catch (error) {
            console.error("Error hidratando:", error);
            return players;
        }
    }
}
export default new MLBService();

/*
🧗‍♂️ RETO: Expansión del Dashboard de Estadísticas
Tu misión es agregar los campos H (Hits), 2B (Dobles) y OPS a la aplicación. Sigue estos pasos para lograr una integración limpia:

Paso 1: Actualizar el Contrato (Interface)
Ve a MLBService.ts y añade las nuevas propiedades a la interfaz Player. Esto hará que TypeScript te ayude con el autocompletado más adelante.

Pista: hits, doubles y ops suelen ser los nombres comunes.
Paso 2: Mapear la información en el Servicio
Dentro del método hydratePlayersStats, localiza dónde se crea el objeto de retorno del .map().

Debes asignar los nuevos valores extrayéndolos de statObj.
Nota: Asegúrate de que los datos solo se asignen si el jugador no es un lanzador (Pitcher), o busca sus equivalentes para lanzadores (como inningsPitched).
Paso 3: Actualizar la Interfaz de Usuario (UI)
Ve a PlayerItem.tsx y crea nuevos bloques <View style={styles.statBox}> para estos datos.

Recuerda que el espacio en pantalla es limitado.
Diseño: Intenta que los datos más importantes (AVG, HR) resalten más que los secundarios (H, 2B).
Paso 4: Verificación Final
Reinicia tu bundler (npm run web).
Busca a un bateador conocido (ej: Luis Arráez o Jose Altuve).
Comprueba que los números de Hits y OPS coincidan con la realidad de la temporada 2026.
*/