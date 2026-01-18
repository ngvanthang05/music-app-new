import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';

export default function LibraryScreen() {
    const { songs, playSong, likedSongs, toggleLike } = useMusic();

    return (
        <LinearGradient
            colors={['#1e3a8a', '#0e7490', '#000000']}
            className="flex-1"
        >
            <ScrollView
                className="flex-1 px-6 pt-14"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 180 }}
            >
                <Text className="text-white text-4xl font-bold mb-8">Your Library</Text>

                {songs.map((song) => (
                    <TouchableOpacity
                        key={song.id}
                        className="flex-row items-center bg-white/5 rounded-xl p-3 mb-3 active:bg-white/10"
                        onPress={() => playSong(song)}
                    >
                        <Image
                            source={{ uri: song.cover }}
                            className="w-14 h-14 rounded"
                            resizeMode="cover"
                        />
                        <View className="flex-1 ml-3">
                            <Text className="text-white font-medium" numberOfLines={1}>
                                {song.title}
                            </Text>
                            <Text className="text-cyan-300 text-sm" numberOfLines={1}>
                                {song.artist}
                            </Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => toggleLike(song.id)}
                            className="p-2"
                        >
                            <Ionicons
                                name={likedSongs.includes(song.id) ? 'heart' : 'heart-outline'}
                                size={22}
                                color={likedSongs.includes(song.id) ? '#ec4899' : '#67e8f9'}
                            />
                        </TouchableOpacity>
                        <Text className="text-cyan-300 text-sm ml-2">{song.duration}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </LinearGradient>
    );
}
