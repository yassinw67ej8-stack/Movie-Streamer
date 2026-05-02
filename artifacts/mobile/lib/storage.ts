import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  WATCHLIST: "watchlist_v2",
  SEARCH_HISTORY: "search_history_v2",
  CONTINUE_WATCHING: "continue_watching_v2",
  AUTH_VERIFIED: "auth_verified",
  PREFERRED_SERVER: "preferred_server",
};

export interface WatchlistItem {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  vote_average: number;
  addedAt: number;
  overview?: string;
}

export interface ContinueWatchingItem {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  lastWatchedAt: number;
  season?: number;
  episode?: number;
  serverId?: string;
}

export const storage = {
  watchlist: {
    async get(): Promise<WatchlistItem[]> {
      try {
        const data = await AsyncStorage.getItem(KEYS.WATCHLIST);
        return data ? JSON.parse(data) : [];
      } catch {
        return [];
      }
    },
    async add(item: WatchlistItem): Promise<void> {
      const list = await storage.watchlist.get();
      const filtered = list.filter((i) => !(i.id === item.id && i.type === item.type));
      await AsyncStorage.setItem(KEYS.WATCHLIST, JSON.stringify([item, ...filtered]));
    },
    async remove(id: number, type: "movie" | "tv"): Promise<void> {
      const list = await storage.watchlist.get();
      const filtered = list.filter((i) => !(i.id === id && i.type === type));
      await AsyncStorage.setItem(KEYS.WATCHLIST, JSON.stringify(filtered));
    },
    async has(id: number, type: "movie" | "tv"): Promise<boolean> {
      const list = await storage.watchlist.get();
      return list.some((i) => i.id === id && i.type === type);
    },
  },
  searchHistory: {
    async get(): Promise<string[]> {
      try {
        const data = await AsyncStorage.getItem(KEYS.SEARCH_HISTORY);
        return data ? JSON.parse(data) : [];
      } catch {
        return [];
      }
    },
    async add(query: string): Promise<void> {
      const history = await storage.searchHistory.get();
      const filtered = history.filter((q) => q !== query);
      const newHistory = [query, ...filtered].slice(0, 20);
      await AsyncStorage.setItem(KEYS.SEARCH_HISTORY, JSON.stringify(newHistory));
    },
    async clear(): Promise<void> {
      await AsyncStorage.setItem(KEYS.SEARCH_HISTORY, JSON.stringify([]));
    },
  },
  continueWatching: {
    async get(): Promise<ContinueWatchingItem[]> {
      try {
        const data = await AsyncStorage.getItem(KEYS.CONTINUE_WATCHING);
        return data ? JSON.parse(data) : [];
      } catch {
        return [];
      }
    },
    async add(item: ContinueWatchingItem): Promise<void> {
      const list = await storage.continueWatching.get();
      const filtered = list.filter((i) => !(i.id === item.id && i.type === item.type));
      const newList = [item, ...filtered].slice(0, 20);
      await AsyncStorage.setItem(KEYS.CONTINUE_WATCHING, JSON.stringify(newList));
    },
    async remove(id: number, type: "movie" | "tv"): Promise<void> {
      const list = await storage.continueWatching.get();
      const filtered = list.filter((i) => !(i.id === id && i.type === type));
      await AsyncStorage.setItem(KEYS.CONTINUE_WATCHING, JSON.stringify(filtered));
    },
  },
  auth: {
    async isVerified(): Promise<boolean> {
      try {
        const val = await AsyncStorage.getItem(KEYS.AUTH_VERIFIED);
        if (!val) return false;
        const { verified, expiresAt } = JSON.parse(val);
        if (Date.now() > expiresAt) {
          await AsyncStorage.removeItem(KEYS.AUTH_VERIFIED);
          return false;
        }
        return verified === true;
      } catch {
        return false;
      }
    },
    async setVerified(): Promise<void> {
      const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
      await AsyncStorage.setItem(KEYS.AUTH_VERIFIED, JSON.stringify({ verified: true, expiresAt }));
    },
    async clear(): Promise<void> {
      await AsyncStorage.removeItem(KEYS.AUTH_VERIFIED);
    },
  },
  preferredServer: {
    async get(): Promise<string> {
      try {
        return (await AsyncStorage.getItem(KEYS.PREFERRED_SERVER)) ?? "vidsrc";
      } catch {
        return "vidsrc";
      }
    },
    async set(serverId: string): Promise<void> {
      await AsyncStorage.setItem(KEYS.PREFERRED_SERVER, serverId);
    },
  },
};
