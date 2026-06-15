import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { contentApi } from '../api/content.api';
import { CommunityPost } from '../types';
import { AnnouncementPopup } from '../components/ui/AnnouncementPopup';

const SEEN_KEY = 'msb_seen_announcements';
const POLL_INTERVAL = 30_000;

interface AnnouncementContextValue {
  unseenCount: number;
}

const AnnouncementContext = createContext<AnnouncementContextValue>({ unseenCount: 0 });

export function useAnnouncements() {
  return useContext(AnnouncementContext);
}

function getSeenIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function markSeen(ids: string[]) {
  const seen = getSeenIds();
  ids.forEach((id) => seen.add(id));
  localStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
}

export function AnnouncementProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<CommunityPost[]>([]);
  const [unseenCount, setUnseenCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const poll = useCallback(async () => {
    try {
      const res = await contentApi.list({ type: 'ANNOUNCEMENT', status: 'PUBLISHED', limit: 50 });
      const posts: CommunityPost[] = res.data.data;
      const seen = getSeenIds();
      const unseen = posts.filter((p) => !seen.has(p.id));
      setUnseenCount(unseen.length);
      if (unseen.length > 0) {
        setPending(unseen);
      }
    } catch {
      // silently ignore network errors during background polling
    }
  }, []);

  useEffect(() => {
    poll();
    timerRef.current = setInterval(poll, POLL_INTERVAL);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [poll]);

  const handleClose = (ids: string[]) => {
    markSeen(ids);
    setPending([]);
    setUnseenCount(0);
  };

  return (
    <AnnouncementContext.Provider value={{ unseenCount }}>
      {children}
      <AnnouncementPopup announcements={pending} onClose={handleClose} />
    </AnnouncementContext.Provider>
  );
}
