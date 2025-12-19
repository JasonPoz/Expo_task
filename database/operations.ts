// database/operations.ts
import type { DB } from "./schema";

export interface MarkerRow {
  id: number;
  latitude: number;
  longitude: number;
  created_at: string | null;
}

export interface MarkerImageRow {
  id: number;
  marker_id: number;
  uri: string;
  created_at: string | null;
}

/**
 * Создать маркер, вернуть его id
 */
export const insertMarker = async (
  db: DB,
  latitude: number,
  longitude: number
): Promise<number> => {
  const result = await db.runAsync(
    "INSERT INTO markers (latitude, longitude) VALUES (?, ?);",
    [latitude, longitude]
  );

  // в новом API есть lastInsertRowId
  return result.lastInsertRowId ?? 0;
};

/**
 * Удалить маркер (картинки удалятся каскадно, т.к. FOREIGN KEY ... ON DELETE CASCADE)
 */
export const deleteMarker = async (db: DB, id: number): Promise<void> => {
  await db.runAsync("DELETE FROM markers WHERE id = ?;", [id]);
};

/**
 * Получить все маркеры
 */
export const getAllMarkers = async (db: DB): Promise<MarkerRow[]> => {
  const rows = await db.getAllAsync<MarkerRow>(
    "SELECT id, latitude, longitude, created_at FROM markers;",
    []
  );
  return rows;
};

/**
 * Добавить картинку к маркеру
 */
export const insertImage = async (
  db: DB,
  markerId: number,
  uri: string
): Promise<void> => {
  await db.runAsync(
    "INSERT INTO marker_images (marker_id, uri) VALUES (?, ?);",
    [markerId, uri]
  );
};

/**
 * Удалить картинку
 */
export const deleteImage = async (db: DB, id: number): Promise<void> => {
  await db.runAsync("DELETE FROM marker_images WHERE id = ?;", [id]);
};

/**
 * Получить картинки для маркера
 */
export const getImagesForMarker = async (
  db: DB,
  markerId: number
): Promise<MarkerImageRow[]> => {
  const rows = await db.getAllAsync<MarkerImageRow>(
    "SELECT id, marker_id, uri, created_at FROM marker_images WHERE marker_id = ?;",
    [markerId]
  );
  return rows;
};
