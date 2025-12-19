// database/schema.ts
import { openDatabaseSync, type SQLiteDatabase } from "expo-sqlite";

// Тип для удобства
export type DB = SQLiteDatabase;

/**
 * Открываем (или создаём) файл markers.db
 */
export const getDatabase = (): DB => {
  // В новой версии expo-sqlite удобнее использовать openDatabaseSync
  return openDatabaseSync("markers.db");
};

/**
 * Инициализация схемы БД:
 * - включаем foreign keys
 * - создаём таблицы markers и marker_images
 */
export const initDatabase = async (): Promise<DB> => {
  const db = getDatabase();

  try {
    // execAsync умеет выполнять несколько SQL-выражений за один раз
    await db.execAsync(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS markers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS marker_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        marker_id INTEGER NOT NULL,
        uri TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (marker_id) REFERENCES markers (id) ON DELETE CASCADE
      );
    `);

    return db;
  } catch (error) {
    console.error("Ошибка инициализации БД:", error);
    throw error;
  }
};
