// app/marker/[id].tsx
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    Button,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useDatabase } from "../../contexts/DatabaseContext";
import type {
    MarkerImageRow,
    MarkerRow,
} from "../../database/operations";

type RouteParams = {
  id?: string;
};

export default function MarkerDetailScreen() {
  const { id } = useLocalSearchParams<RouteParams>();
  const router = useRouter();

  const {
    getMarkerById,
    getMarkerImages,
    addImage,
    deleteImage,
  } = useDatabase();

  const [marker, setMarker] = useState<MarkerRow | null>(null);
  const [images, setImages] = useState<MarkerImageRow[]>([]);
  const [loading, setLoading] = useState(true);

  const markerId = id ? Number(id) : NaN;

  useEffect(() => {
    if (!id || isNaN(markerId)) {
      Alert.alert("Ошибка", "Некорректный ID маркера");
      router.back();
      return;
    }

    const load = async () => {
      try {
        // грузим сам маркер (координаты)
        const m = await getMarkerById(markerId);
        if (!m) {
          Alert.alert("Ошибка", "Маркер не найден в базе данных");
          router.back();
          return;
        }
        setMarker(m);

        // грузим картинки
        const imgs = await getMarkerImages(markerId);
        setImages(imgs);
      } catch (e) {
        console.error("Ошибка загрузки данных маркера:", e);
        Alert.alert("Ошибка", "Не удалось загрузить данные маркера");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, markerId, getMarkerById, getMarkerImages, router]);

  const handleAddImage = async () => {
    if (!marker || isNaN(markerId)) return;

    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Нет доступа", "Разрешите доступ к галерее");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const uri = result.assets[0].uri;
      await addImage(markerId, uri);

      const imgs = await getMarkerImages(markerId);
      setImages(imgs);
    } catch (e) {
      console.error("Ошибка добавления изображения:", e);
      Alert.alert("Ошибка", "Не удалось добавить изображение");
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    try {
      await deleteImage(imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (e) {
      console.error("Ошибка удаления изображения:", e);
      Alert.alert("Ошибка", "Не удалось удалить изображение");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Загрузка...</Text>
      </View>
    );
  }

  if (!marker) {
    return (
      <View style={styles.center}>
        <Text>Маркер не найден</Text>
        <Button title="Назад" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Маркер #{marker.id}</Text>
      <Text style={styles.coords}>
        Координаты:{" "}
        {marker.latitude.toFixed(4)}, {marker.longitude.toFixed(4)}
      </Text>

      <View style={{ marginVertical: 12 }}>
        <Button title="Добавить изображение" onPress={handleAddImage} />
      </View>

      {images.length === 0 ? (
        <Text style={styles.empty}>Изображений пока нет</Text>
      ) : (
        images.map((img) => (
          <View key={img.id} style={styles.imageRow}>
            <Image source={{ uri: img.uri }} style={styles.image} />
            <View style={styles.deleteBtn}>
              <Button
                title="Удалить"
                onPress={() => handleDeleteImage(img.id)}
              />
            </View>
          </View>
        ))
      )}

      <View style={{ marginTop: 24 }}>
        <Button title="Назад к карте" onPress={() => router.back()} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 4,
  },
  coords: {
    fontSize: 16,
    marginBottom: 8,
  },
  empty: {
    fontStyle: "italic",
    marginTop: 8,
  },
  imageRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
    gap: 12,
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 8,
    backgroundColor: "#eee",
  },
  deleteBtn: {
    flex: 1,
  },
});
