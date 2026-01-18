import axios from 'axios';
import { getAccessToken } from './authapi';

const PUBLIC_URL = 'https://backend-jfn4.onrender.com/api/public';
const HISTORY_URL = 'https://backend-jfn4.onrender.com/api/songs';

// Interface Song giống web
export interface Song {
    id: string;
    title: string;
    artistName: string;
    albumName: string;
    coverUrl: string;
    duration: number;
    streamUrl: string;
    status: 'PENDING' | 'PUBLISHED' | 'REJECTED';
    viewCount: number;
    isExplicit: boolean;
    genre: string[];
}

// Get trending
export const getTrendingSongs = async (limit: number = 10) => {
    const response = await axios.get<Song[]>(`${PUBLIC_URL}/songs/trending?limit=${limit}`, {
        headers: { 'ngrok-skip-browser-warning': 'true' },
    });
    return response.data;
};

// Search public songs
export const searchPublicSongs = async (query: string) => {
    const response = await axios.get<Song[]>(`${PUBLIC_URL}/search?q=${encodeURIComponent(query)}`, {
        headers: { 'ngrok-skip-browser-warning': 'true' },
    });
    return response.data;
};

// Get song info + increment view
export const getSongInfoAndIncrementView = async (songId: string) => {
    const response = await axios.get<Song>(`${PUBLIC_URL}/songs/${songId}/info`, {
        headers: { 'ngrok-skip-browser-warning': 'true' },
    });
    return response.data;
};

// Get all public songs
export const getAllPublicSongs = async () => {
    const response = await axios.get<Song[]>(`${PUBLIC_URL}/songs/all`, {
        headers: { 'ngrok-skip-browser-warning': 'true' },
    });
    return response.data;
};

// Recently played (cần auth)
export const getRecentlyPlayedSongs = async () => {
    const token = await getAccessToken();
    if (!token) throw new Error('No token');
    const response = await axios.get(`${HISTORY_URL}/history/recent`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
        },
    });
    return response.data;
};

// Record playback (cần auth)
export const recordPlayback = async (songId: string) => {
    const token = await getAccessToken();
    if (!token) throw new Error('No token');
    await axios.post(`${HISTORY_URL}/${songId}/playback`, {}, {
        headers: {
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
        },
    });
};