export interface Anime {
  id: string;
  title: string;
  titleJapanese: string;
  titleRomaji: string;
  synopsis: string;
  posterUrl: string;
  bannerUrl: string;
  type: string;
  status: string;
  episodesCount: number;
  duration: number;
  rating: number;
  ratingCount: number;
  studio: string;
  season: string;
  year: number;
  genres: string;
  alternativeTitles: string;
  trailerUrl: string;
  jikanId?: number;
  featured: boolean;
  trending: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  episodes?: Episode[];
  _watchProgress?: number;
  _watchStatus?: string;
}

export interface Episode {
  id: string;
  animeId: string;
  episodeNumber: number;
  title: string;
  thumbnailUrl: string;
  duration: number;
  airedDate: string;
  createdAt: string;
  anime?: Anime;
  videoServers?: VideoServer[];
  _watched?: boolean;
  _progress?: number;
}

export interface VideoServer {
  id: string;
  episodeId: string;
  label: string;
  url: string;
  type: 'hls' | 'mp4' | 'embed';
  quality: string;
  language: string;
  isPrimary: boolean;
  order: number;
  isActive: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  avatar: string;
  bio: string;
  role: string;
  theme: string;
  language: string;
  autoplay: boolean;
  defaultQuality: string;
  notifications: boolean;
  totalWatched: number;
  totalHours: number;
  createdAt: string;
  updatedAt: string;
}

export interface WatchHistoryEntry {
  id: string;
  userId: string;
  episodeId: string;
  progress: number;
  completed: boolean;
  watchedAt: string;
  episode?: Episode & { anime?: Anime };
}

export interface WatchlistEntry {
  id: string;
  userId: string;
  animeId: string;
  status: string;
  rating?: number;
  createdAt: string;
  anime?: Anime;
}

export interface Comment {
  id: string;
  userId: string;
  animeId?: string;
  episodeId?: string;
  parentId?: string;
  content: string;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'username' | 'avatar'>;
  replies?: Comment[];
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  siteDescription: string;
  logoUrl: string;
  faviconUrl: string;
  contactEmail: string;
  twitterUrl: string;
  discordUrl: string;
  redditUrl: string;
  maintenanceMode: boolean;
  announcement: string;
  donationUrl: string;
}

export type RouteParams = {
  page: string;
  id?: string;
  episodeNumber?: string;
  tab?: string;
};

export const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror',
  'Mecha', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports',
  'Supernatural', 'Thriller', 'Isekai', 'Shounen', 'Shoujo', 'Seinen', 'Josei',
] as const;

export const SEASONS = ['Winter', 'Spring', 'Summer', 'Fall'] as const;
export const TYPES = ['TV', 'Movie', 'OVA', 'Special', 'ONA'] as const;
export const STATUSES = ['Airing', 'Completed', 'Upcoming', 'Not Yet Aired'] as const;
export const SORT_OPTIONS = [
  { label: 'Popularity', value: 'views' },
  { label: 'Rating', value: 'rating' },
  { label: 'Latest Updated', value: 'updatedAt' },
  { label: 'A-Z', value: 'title' },
  { label: 'Release Date', value: 'year' },
] as const;
export const QUALITIES = ['1080p', '720p', '480p', '360p'] as const;
export const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;