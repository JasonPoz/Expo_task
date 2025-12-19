// contexts/DatabaseContext.tsx
import React, {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";

import {
    deleteImage as deleteImageOp,
    deleteMarker as deleteMarkerOp,
    getAllMarkers,
    getImagesForMarker,
    insertImage,
    insertMarker,
    MarkerImageRow,
    MarkerRow,
} from "../database/operations";
import { DB, initDatabase } from "../database/schema";

interface DatabaseContextType {
  // операции с БД
  addMarker: (latitude: number, longitude: number) => Promise<number>;
  deleteMarker: (id: number) => Promise<void>;
  getMarkers: () => Promise<MarkerRow[]>;
  getMarkerById: (id: number) => Promise<MarkerRow | null>;

  addImage: (markerId: number, uri: string) => Promise<void>;
  deleteImage: (id: number) => Promise<void>;
  getMarkerImages: (markerId: number) => Promise<MarkerImageRow[]>;

  // статусы
  isLoading: boolean;
  error: Error | null;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(
  undefined
);

export const DatabaseProvider = ({ children }: { children: ReactNode }) => {
  const [db, setDb] = useState<DB | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    initDatabase()
      .then((database) => {
        setDb(database);
      })
      .catch((err) => {
        console.error("Не удалось инициализировать БД:", err);
        setError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => setIsLoading(false));
  }, []);

  const ensureDb = (): DB => {
    if (!db) {
      throw new Error("База данных ещё не инициализирована");
    }
    return db;
  };

  const value: DatabaseContextType = {
    isLoading,
    error,

    // ====== МАРКЕРЫ ======
    addMarker: async (lat, lng) => {
      const database = ensureDb();
      return insertMarker(database, lat, lng);
    },

    deleteMarker: async (id) => {
      const database = ensureDb();
      await deleteMarkerOp(database, id);
    },

    getMarkers: async () => {
      const database = ensureDb();
      return getAllMarkers(database);
    },

    getMarkerById: async (id) => {
      const database = ensureDb();
      const all = await getAllMarkers(database);
      const found = all.find((m) => m.id === id) ?? null;
      return found;
    },

    // ====== КАРТИНКИ ======
    addImage: async (markerId, uri) => {
      const database = ensureDb();
      await insertImage(database, markerId, uri);
    },

    deleteImage: async (id) => {
      const database = ensureDb();
      await deleteImageOp(database, id);
    },

    getMarkerImages: async (markerId) => {
      const database = ensureDb();
      return getImagesForMarker(database, markerId);
    },
  };

  return (
    <DatabaseContext.Provider value={value}>
      {children}
    </DatabaseContext.Provider>
  );
};

export const useDatabase = (): DatabaseContextType => {
  const ctx = useContext(DatabaseContext);
  if (!ctx) {
    throw new Error("useDatabase нужно вызывать внутри <DatabaseProvider>");
  }
  return ctx;
};
