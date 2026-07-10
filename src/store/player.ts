import { create } from 'zustand';

interface PlayerState {
  currentAnimeId: string | null;
  currentEpisodeNumber: number | null;
  currentServerId: string | null;
  isPlaying: boolean;
  isTheaterMode: boolean;
  isFullscreen: boolean;
  playbackSpeed: number;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  subtitleEnabled: boolean;
  subtitleSize: number;
  autoplayNext: boolean;
  autoNext: boolean;
  setCurrentAnime: (animeId: string, episodeNumber: number) => void;
  setServer: (serverId: string) => void;
  setIsPlaying: (playing: boolean) => void;
  setTheaterMode: (theater: boolean) => void;
  setFullscreen: (fs: boolean) => void;
  setPlaybackSpeed: (speed: number) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (vol: number) => void;
  setMuted: (muted: boolean) => void;
  setSubtitleEnabled: (enabled: boolean) => void;
  setSubtitleSize: (size: number) => void;
  setAutoplayNext: (autoplay: boolean) => void;
  setAutoNext: (v: boolean) => void;
}

export const usePlayer = create<PlayerState>((set) => ({
  currentAnimeId: null,
  currentEpisodeNumber: null,
  currentServerId: null,
  isPlaying: false,
  isTheaterMode: false,
  isFullscreen: false,
  playbackSpeed: 1,
  currentTime: 0,
  duration: 0,
  volume: 1,
  isMuted: false,
  subtitleEnabled: false,
  subtitleSize: 100,
  autoplayNext: true,
  autoNext: false,
  setCurrentAnime: (animeId, episodeNumber) =>
    set({ currentAnimeId: animeId, currentEpisodeNumber: episodeNumber, currentTime: 0, isPlaying: false }),
  setServer: (serverId) => set({ currentServerId: serverId }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setTheaterMode: (isTheaterMode) => set({ isTheaterMode }),
  setFullscreen: (isFullscreen) => set({ isFullscreen }),
  setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  setMuted: (isMuted) => set({ isMuted }),
  setSubtitleEnabled: (subtitleEnabled) => set({ subtitleEnabled }),
  setSubtitleSize: (subtitleSize) => set({ subtitleSize }),
  setAutoplayNext: (autoplayNext) => set({ autoplayNext }),
  setAutoNext: (autoNext) => set({ autoNext }),
}));