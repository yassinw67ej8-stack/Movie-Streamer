import React, { createContext, useContext, useEffect, useState } from "react";

import { storage, WatchlistItem, ContinueWatchingItem } from "@/lib/storage";

interface AppContextType {
  watchlist: WatchlistItem[];
  addToWatchlist: (item: WatchlistItem) => Promise<void>;
  removeFromWatchlist: (id: number, type: "movie" | "tv") => Promise<void>;
  isInWatchlist: (id: number, type: "movie" | "tv") => boolean;
  continueWatching: ContinueWatchingItem[];
  addToContinueWatching: (item: ContinueWatchingItem) => Promise<void>;
  searchHistory: string[];
  addSearchHistory: (q: string) => Promise<void>;
  clearSearchHistory: () => Promise<void>;
  preferredServer: string;
  setPreferredServer: (id: string) => Promise<void>;
  isAuthenticated: boolean;
  setAuthenticated: (val: boolean) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [continueWatching, setContinueWatching] = useState<ContinueWatchingItem[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [preferredServer, setPreferredServerState] = useState("vidsrc");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [wl, cw, sh, ps, auth] = await Promise.all([
        storage.watchlist.get(),
        storage.continueWatching.get(),
        storage.searchHistory.get(),
        storage.preferredServer.get(),
        storage.auth.isVerified(),
      ]);
      setWatchlist(wl);
      setContinueWatching(cw);
      setSearchHistory(sh);
      setPreferredServerState(ps);
      setIsAuthenticated(auth);
    };
    load();
  }, []);

  const addToWatchlist = async (item: WatchlistItem) => {
    await storage.watchlist.add(item);
    const updated = await storage.watchlist.get();
    setWatchlist(updated);
  };

  const removeFromWatchlist = async (id: number, type: "movie" | "tv") => {
    await storage.watchlist.remove(id, type);
    setWatchlist((prev) => prev.filter((i) => !(i.id === id && i.type === type)));
  };

  const isInWatchlist = (id: number, type: "movie" | "tv") =>
    watchlist.some((i) => i.id === id && i.type === type);

  const addToContinueWatching = async (item: ContinueWatchingItem) => {
    await storage.continueWatching.add(item);
    const updated = await storage.continueWatching.get();
    setContinueWatching(updated);
  };

  const addSearchHistory = async (q: string) => {
    await storage.searchHistory.add(q);
    const updated = await storage.searchHistory.get();
    setSearchHistory(updated);
  };

  const clearSearchHistory = async () => {
    await storage.searchHistory.clear();
    setSearchHistory([]);
  };

  const setPreferredServer = async (id: string) => {
    await storage.preferredServer.set(id);
    setPreferredServerState(id);
  };

  const setAuthenticated = (val: boolean) => {
    setIsAuthenticated(val);
    if (val) storage.auth.setVerified();
    else storage.auth.clear();
  };

  return (
    <AppContext.Provider
      value={{
        watchlist,
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
        continueWatching,
        addToContinueWatching,
        searchHistory,
        addSearchHistory,
        clearSearchHistory,
        preferredServer,
        setPreferredServer,
        isAuthenticated,
        setAuthenticated,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
