import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useMusic } from '../context/MusicContext';

const { width } = Dimensions.get('window');

interface MiniPlayerProps {
    onPress: () => void;
}

export default function MiniPlayer({ onPress }: MiniPlayerProps) {
    const {
        currentSong,
        isPlaying,
        progress,
        setProgress,
        setIsPlaying,
        isShuffle,
        repeatMode,
        toggleShuffle,
        toggleRepeat,
        nextSong,
        prevSong,
        likedSongs,
        toggleLike,
    } = useMusic();

    // Simulate progress - giả lập thanh tiến độ phát nhạc
    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;
        
        if (isPlaying) {
            interval = setInterval(() => {
                setProgress((prev) => {
                    if (prev >= 100) {
                        nextSong();     // Chuyển sang bài tiếp theo
                        return 0;       // Reset progress về đầu
                    }
                    return prev + 0.4;  // Tăng chậm một chút để bài hát "dài" ~4 phút
                });
            }, 1000); // Cập nhật mỗi 1 giây → mượt và thực tế
        }

        // Cleanup interval khi component unmount hoặc isPlaying thay đổi
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isPlaying, nextSong, setProgress]);

    if (!currentSong) return null;

    // Tính thời gian hiện tại (phút:giây)
    const currentTimeSeconds = Math.floor((progress / 100) * 225); // 225 giây = 3:45 (độ dài giả lập)
    const minutes = Math.floor(currentTimeSeconds / 60);
    const seconds = Math.floor(currentTimeSeconds % 60);
    const currentTimeText = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    return (
        <View className="absolute bottom-16 left-0 right-0 bg-black/95 border-t border-white/10">
            <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
                <View className="px-4 pt-3 pb-3">
                    {/* Song Info + Like Button */}
                    <View className="flex-row items-center mb-3">
                        <Image
                            source={{ uri: currentSong.cover }}
                            className="w-12 h-12 rounded-lg"
                            resizeMode="cover"
                        />
                        <View className="flex-1 ml-3 mr-2">
                            <Text className="text-white font-semibold text-base" numberOfLines={1}>
                                {currentSong.title}
                            </Text>
                            <Text className="text-cyan-300 text-sm" numberOfLines={1}>
                                {currentSong.artist}
                            </Text>
                        </View>
                        <TouchableOpacity
                            onPress={(e) => {
                                e.stopPropagation(); // Ngăn touch lan ra onPress của toàn bộ MiniPlayer
                                toggleLike(currentSong.id);
                            }}
                            className="p-2"
                        >
                            <Ionicons
                                name={likedSongs.includes(currentSong.id) ? 'heart' : 'heart-outline'}
                                size={22}
                                color={likedSongs.includes(currentSong.id) ? '#ec4899' : '#67e8f9'}
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Controls */}
                    <View className="flex-row items-center justify-between">
                        <TouchableOpacity onPress={toggleShuffle} className="p-2">
                            <Ionicons
                                name="shuffle"
                                size={20}
                                color={isShuffle ? '#67e8f9' : '#9ca3af'}
                            />
                        </TouchableOpacity>

                        <View className="flex-row items-center space-x-5">
                            <TouchableOpacity onPress={prevSong}>
                                <Ionicons name="play-skip-back" size={28} color="white" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setIsPlaying(!isPlaying)}
                                className="bg-white rounded-full p-3 shadow-lg"
                            >
                                <Ionicons
                                    name={isPlaying ? 'pause' : 'play'}
                                    size={28}
                                    color="#1e3a8a"
                                />
                            </TouchableOpacity>

                            <TouchableOpacity onPress={nextSong}>
                                <Ionicons name="play-skip-forward" size={28} color="white" />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity onPress={toggleRepeat} className="p-2 relative">
                            <Ionicons
                                name="repeat"
                                size={20}
                                color={repeatMode !== 'off' ? '#67e8f9' : '#9ca3af'}
                            />
                            {repeatMode === 'one' && (
                                <View className="absolute -top-1 -right-1 bg-cyan-500 rounded-full w-4 h-4 items-center justify-center">
                                    <Text className="text-white text-[9px] font-bold">1</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Progress Bar + Time */}
                    <View className="mt-3">
                        <Slider
                            style={{ width: '100%', height: 40 }}
                            minimumValue={0}
                            maximumValue={100}
                            value={progress}
                            onValueChange={setProgress}
                            minimumTrackTintColor="#67e8f9"
                            maximumTrackTintColor="#374151"
                            thumbTintColor="#ffffff"
                        />
                        <View className="flex-row justify-between px-1 -mt-1">
                            <Text className="text-cyan-300 text-xs">{currentTimeText}</Text>
                            <Text className="text-cyan-300 text-xs">{currentSong.duration}</Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </View>
    );
}