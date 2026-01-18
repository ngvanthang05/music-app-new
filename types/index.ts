import { JwtResponse, LoginRequest, RegisterRequest } from "../api/authapi";

export interface Song {
  id: number;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover: string;
  isLiked?: boolean;
  size: string;
  quality: string;
  lyrics?: { time: number; text: string }[];
}

export interface MusicContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number;
  setProgress: (progress: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  isShuffle: boolean;
  repeatMode: 'off' | 'all' | 'one';
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  likedSongs: number[];
  toggleLike: (songId: number) => void;
  songs: Song[];
  nextSong: () => void;
  prevSong: () => void;
  playSong: (song: Song) => void;
  user: JwtResponse | null;
  login: (data: LoginRequest) => Promise<JwtResponse>;
  register: (data: RegisterRequest) => Promise<void>;
  googleLogin: () => Promise<JwtResponse>;
  logout: () => Promise<void>;
  loading: boolean;
}
