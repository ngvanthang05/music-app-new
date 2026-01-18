import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    Modal,
    Dimensions,
    ScrollView,
    Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useMusic } from '../context/MusicContext';

const { width, height } = Dimensions.get('window');

interface NowPlayingScreenProps {
    visible: boolean;
    onClose: () => void;
}

export default function NowPlayingScreen({ visible, onClose }: NowPlayingScreenProps) {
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

    const [showLyrics, setShowLyrics] = useState(false);
    const scrollViewRef = useRef<ScrollView>(null);
    const slideAnim = useRef(new Animated.Value(height)).current;

    useEffect(() => {
        if (visible) {
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: height,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    // Auto-scroll lyrics
    useEffect(() => {
        if (showLyrics && currentSong?.lyrics && scrollViewRef.current) {
            const currentTime = (progress / 100) * 225;
            const currentLineIndex = currentSong.lyrics.findIndex((line, index) => {
                const nextLine = currentSong.lyrics![index + 1];
                return currentTime >= line.time && (!nextLine || currentTime < nextLine.time);
            });

            if (currentLineIndex !== -1) {
                scrollViewRef.current.scrollTo({
                    y: currentLineIndex * 60,
                    animated: true,
                });
            }
        }
    }, [progress, showLyrics, currentSong]);

    if (!currentSong) return null;

    const hasLyrics = currentSong.lyrics && currentSong.lyrics.length > 0;

    return (
        <Modal
            visible={visible}
            animationType="none"
            transparent={true}
            onRequestClose={onClose}
        >
            <Animated.View
                style={{
                    flex: 1,
                    transform: [{ translateY: slideAnim }],
                }}
            >
                <LinearGradient
                    colors={['#1e3a8a', '#0e7490', '#000000']}
                    className="flex-1"
                >
                    <View className="flex-1 pt-12 px-6">
                        {/* Header */}
                        <View className="flex-row items-center justify-between mb-6">
                            <TouchableOpacity onPress={onClose} className="p-2">
                                <Ionicons name="chevron-down" size={32} color="white" />
                            </TouchableOpacity>
                            <Text className="text-white text-lg font-semibold">Now Playing</Text>
                            {hasLyrics ? (
                                <TouchableOpacity
                                    onPress={() => setShowLyrics(!showLyrics)}
                                    className="px-3 py-2"
                                >
                                    <Text className="text-cyan-300 font-medium">
                                        {showLyrics ? 'Cover' : 'Lyrics'}
                                    </Text>
                                </TouchableOpacity>
                            ) : (
                                <View className="w-16" />
                            )}
                        </View>

                        {/* Album Art or Lyrics */}
                        <View className="flex-1 items-center justify-center mb-6">
                            {!showLyrics ? (
                                <Image
                                    source={{ uri: currentSong.cover }}
                                    style={{ width: width - 80, height: width - 80 }}
                                    className="rounded-2xl shadow-2xl"
                                    resizeMode="cover"
                                />
                            ) : (
                                <ScrollView
                                    ref={scrollViewRef}
                                    className="w-full"
                                    showsVerticalScrollIndicator={false}
                                    contentContainerStyle={{ paddingVertical: 40 }}
                                >
                                    {hasLyrics ? (
                                        currentSong.lyrics!.map((line, index) => {
                                            const currentTime = (progress / 100) * 225;
                                            const isActive =
                                                currentTime >= line.time &&
                                                (index === currentSong.lyrics!.length - 1 ||
                                                    currentTime < currentSong.lyrics![index + 1].time);

                                            return (
                                                <View key={index} className="py-3">
                                                    <Text
                                                        className={`text-center text-lg ${isActive
                                                            ? 'text-white font-bold scale-110'
                                                            : line.text === ''
                                                                ? 'text-transparent'
                                                                : 'text-cyan-300/40'
                                                            }`}
                                                    >
                                                        {line.text || '•'}
                                                    </Text>
                                                </View>
                                            );
                                        })
                                    ) : (
                                        <View className="flex-1 items-center justify-center py-20">
                                            <Ionicons name="musical-notes" size={64} color="#67e8f9" opacity={0.4} />
                                            <Text className="text-cyan-300/60 text-lg mt-4">No lyrics available</Text>
                                            <Text className="text-cyan-300/40 text-sm mt-2">Enjoy the music</Text>
                                        </View>
                                    )}
                                </ScrollView>
                            )}
                        </View>

                        {/* Song Info */}
                        <View className="flex-row items-start justify-between mb-4">
                            <View className="flex-1 mr-4">
                                <Text className="text-white text-2xl font-bold" numberOfLines={1}>
                                    {currentSong.title}
                                </Text>
                                <Text className="text-cyan-300 text-lg" numberOfLines={1}>
                                    {currentSong.artist}
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => toggleLike(currentSong.id)}
                                className="p-2"
                            >
                                <Ionicons
                                    name={likedSongs.includes(currentSong.id) ? 'heart' : 'heart-outline'}
                                    size={28}
                                    color={likedSongs.includes(currentSong.id) ? '#ec4899' : '#67e8f9'}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Progress Bar */}
                        <View className="mb-4">
                            <Slider
                                style={{ width: width - 48, height: 40 }}
                                minimumValue={0}
                                maximumValue={100}
                                value={progress}
                                onValueChange={setProgress}
                                minimumTrackTintColor="#1f2937"
                                maximumTrackTintColor="#e5e7eb"
                                thumbTintColor="#ffffff"
                            />
                            <View className="flex-row justify-between -mt-2">
                                <Text className="text-cyan-300 text-sm">
                                    {Math.floor((progress / 100) * 225 / 60)}:{String(Math.floor((progress / 100) * 225 % 60)).padStart(2, '0')}
                                </Text>
                                <Text className="text-cyan-300 text-sm">{currentSong.duration}</Text>
                            </View>
                        </View>

                        {/* Controls */}
                        <View className="flex-row items-center justify-between mb-8">
                            <TouchableOpacity
                                onPress={toggleShuffle}
                                className="p-3"
                            >
                                <Ionicons
                                    name="shuffle"
                                    size={24}
                                    color={isShuffle ? '#67e8f9' : '#9ca3af'}
                                />
                            </TouchableOpacity>

                            <View className="flex-row items-center gap-x-6">
                                <TouchableOpacity onPress={prevSong} className="p-2">
                                    <Ionicons name="play-skip-back" size={36} color="white" />
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => setIsPlaying(!isPlaying)}
                                    className="bg-white rounded-full p-5"
                                >
                                    <Ionicons
                                        name={isPlaying ? 'pause' : 'play'}
                                        size={40}
                                        color="#1e3a8a"
                                    />
                                </TouchableOpacity>

                                <TouchableOpacity onPress={nextSong} className="p-2">
                                    <Ionicons name="play-skip-forward" size={36} color="white" />
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                onPress={toggleRepeat}
                                className="p-3 relative"
                            >
                                <Ionicons
                                    name="repeat"
                                    size={24}
                                    color={repeatMode !== 'off' ? '#67e8f9' : '#9ca3af'}
                                />
                                {repeatMode === 'one' && (
                                    <View className="absolute top-0 right-0 bg-cyan-500 rounded-full w-4 h-4 items-center justify-center">
                                        <Text className="text-white text-[10px] font-bold">1</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </LinearGradient>
            </Animated.View>
        </Modal>
    );
}
