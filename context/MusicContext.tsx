import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode,
} from 'react';
import { Song, MusicContextType } from '../types';
import {
    getTrendingSongs,
    getAllPublicSongs,
    recordPlayback,
    getRecentlyPlayedSongs,
} from '../api/apiclient';
import {
    loginUser,
    registerUser,
    googleSignIn,
    logout,
    getCurrentUser,
    JwtResponse,
    LoginRequest,
    RegisterRequest,
} from '../api/authapi';

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const MusicProvider = ({ children }: { children: ReactNode }) => {
    // Dữ liệu bài hát sẽ được tải từ backend
    const [songs, setSongs] = useState<Song[]>([]);
    const [currentSong, setCurrentSong] = useState<Song | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [isShuffle, setIsShuffle] = useState(false);
    const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off');
    const [likedSongs, setLikedSongs] = useState<number[]>([]);
    const [user, setUser] = useState<JwtResponse | null>(null);
    const [loading, setLoading] = useState(true);

    // Tải danh sách bài hát khi ứng dụng khởi động
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                // Tải bài hát trending (hoặc all nếu muốn)
                const trending = await getTrendingSongs(20);
                setSongs(trending);

                // Tải thông tin người dùng nếu đã đăng nhập
                const currentUser = await getCurrentUser();
                if (currentUser) {
                    setUser(currentUser);
                    // Tùy chọn: tải lịch sử phát gần đây
                    const recent = await getRecentlyPlayedSongs();
                    // Có thể xử lý recent nếu bạn muốn hiển thị trong Library
                }
            } catch (error) {
                console.error('Lỗi khi tải dữ liệu ban đầu:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    // Phát bài hát và ghi lại lượt phát (nếu đã đăng nhập)
    const playSong = async (song: Song) => {
        setCurrentSong(song);
        setIsPlaying(true);
        setProgress(0);

        if (user) {
            try {
                await recordPlayback(song.id);
            } catch (error) {
                console.error('Lỗi ghi lượt phát:', error);
            }
        }
    };

    const nextSong = () => {
        if (songs.length === 0 || !currentSong) return;

        let nextIndex: number;

        if (isShuffle) {
            nextIndex = Math.floor(Math.random() * songs.length);
        } else {
            const currentIndex = songs.findIndex((s) => s.id === currentSong.id);
            nextIndex = (currentIndex + 1) % songs.length;
        }

        const next = songs[nextIndex];
        setCurrentSong(next);
        setProgress(0);
        setIsPlaying(true);

        // Ghi lượt phát nếu đã đăng nhập
        if (user) {
            recordPlayback(next.id).catch((err) =>
                console.error('Lỗi ghi lượt phát (next):', err)
            );
        }
    };

    const prevSong = () => {
        if (songs.length === 0 || !currentSong) return;

        let prevIndex: number;

        if (isShuffle) {
            prevIndex = Math.floor(Math.random() * songs.length);
        } else {
            const currentIndex = songs.findIndex((s) => s.id === currentSong.id);
            prevIndex = currentIndex === 0 ? songs.length - 1 : currentIndex - 1;
        }

        const prev = songs[prevIndex];
        setCurrentSong(prev);
        setProgress(0);
        setIsPlaying(true);

        if (user) {
            recordPlayback(prev.id).catch((err) =>
                console.error('Lỗi ghi lượt phát (prev):', err)
            );
        }
    };

    const toggleLike = (songId: number) => {
        setLikedSongs((prev) =>
            prev.includes(songId) ? prev.filter((id) => id !== songId) : [...prev, songId]
        );
    };

    const toggleShuffle = () => setIsShuffle((prev) => !prev);

    const toggleRepeat = () => {
        const modes: ('off' | 'all' | 'one')[] = ['off', 'all', 'one'];
        const currentIndex = modes.indexOf(repeatMode);
        const nextMode = modes[(currentIndex + 1) % modes.length];
        setRepeatMode(nextMode);
    };

    // Đăng nhập thủ công
    const login = async (data: LoginRequest) => {
        try {
            const response = await loginUser(data);
            setUser(response.data);
            return response.data;
        } catch (error) {
            throw error;
        }
    };

    // Đăng ký
    const register = async (data: RegisterRequest) => {
        try {
            await registerUser(data);
            // Sau khi đăng ký thành công, người dùng cần xác thực email
            // Không tự động đăng nhập
        } catch (error) {
            throw error;
        }
    };

    // Đăng nhập bằng Google
    const googleLogin = async () => {
        try {
            const userData = await googleSignIn();
            setUser(userData);
            return userData;
        } catch (error) {
            throw error;
        }
    };

    // Đăng xuất
    const handleLogout = async () => {
        try {
            await logout();
            setUser(null);
            setCurrentSong(null);
            setIsPlaying(false);
        } catch (error) {
            console.error('Lỗi đăng xuất:', error);
        }
    };

    const value: MusicContextType = {
        currentSong,
        isPlaying,
        progress,
        setProgress,
        setIsPlaying,
        isShuffle,
        repeatMode,
        toggleShuffle,
        toggleRepeat,
        likedSongs,
        toggleLike,
        songs,
        nextSong,
        prevSong,
        playSong,
        user,
        login,
        register,
        googleLogin,
        logout: handleLogout,
        loading,
    };

    return (
        <MusicContext.Provider value={value}>
            {children}
        </MusicContext.Provider>
    );
};

export const useMusic = () => {
    const context = useContext(MusicContext);
    if (context === undefined) {
        throw new Error('useMusic must be used within a MusicProvider');
    }
    return context;
};