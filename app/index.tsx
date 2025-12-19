import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

import { useDatabase } from "../contexts/DatabaseContext";
import type { MarkerRow } from "../database/operations";

const INITIAL_REGION = {
  latitude: 58.010455,
  longitude: 56.229443,
  latitudeDelta: 0.015384,
  longitudeDelta: 0.093193,
};

type MapMarker = {
  id: string; // строка, чтобы всё осталось совместимо с остальным кодом
  coordinate: {
    latitude: number;
    longitude: number;
  };
};

export default function App() {
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const router = useRouter();

  const { getMarkers, addMarker, isLoading, error } = useDatabase();

  // грузим маркеры из БД и переводим их в формат для карты
  const loadMarkersFromDb = useCallback(async () => {
    try {
      const rows: MarkerRow[] = await getMarkers();
      const mapped: MapMarker[] = rows.map((row) => ({
        id: row.id.toString(),
        coordinate: {
          latitude: row.latitude,
          longitude: row.longitude,
        },
      }));
      setMarkers(mapped);
    } catch (e) {
      console.error("Ошибка загрузки маркеров:", e);
      Alert.alert("Ошибка", "Не удалось загрузить маркеры из базы данных");
    }
  }, [getMarkers]);

  // первый запуск
  useEffect(() => {
    loadMarkersFromDb();
  }, [loadMarkersFromDb]);

  // перезагрузка при возврате на экран
  useFocusEffect(
    useCallback(() => {
      loadMarkersFromDb();
    }, [loadMarkersFromDb])
  );

  // долгий тап по карте: создаём маркер в БД и добавляем в стейт
  const handleLongPress = async (event: any) => {
    const coordinate = event.nativeEvent.coordinate;

    try {
      const newId = await addMarker(
        coordinate.latitude,
        coordinate.longitude
      );

      const newMarker: MapMarker = {
        id: newId.toString(),
        coordinate,
      };

      setMarkers((prev) => [...prev, newMarker]);
    } catch (e) {
      console.error("Ошибка добавления маркера:", e);
      Alert.alert("Ошибка", "Не удалось сохранить маркер в базу");
    }
  };

  const handleMarkerPress = (marker: MapMarker) => {
    router.push({
      pathname: "/marker/[id]",
      params: { id: marker.id },
    });
  };

  // состояния загрузки/ошибки из контекста базы
  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text>Ошибка базы данных: {error.message}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_GOOGLE}
        initialRegion={INITIAL_REGION}
        onLongPress={handleLongPress}
      >
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            coordinate={marker.coordinate}
            subtitleVisibility="visible"
            title={`Маркер #${marker.id}`}
            onPress={() => handleMarkerPress(marker)}
            image={require("@/assets/images/birdpng.png")}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
