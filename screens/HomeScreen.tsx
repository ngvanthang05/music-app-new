import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';

export default function HomeScreen() {
    const { songs, playSong, likedSongs } = useMusic();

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
                <Text className="text-white text-4xl font-bold mb-2">Music</Text>
                <Text className="text-cyan-300 text-base mb-8">Your soundtrack, your way</Text>

                {/* Recently Played */}
                <Text className="text-white text-2xl font-semibold mb-4">Recently Played</Text>
                <View className="flex-row flex-wrap justify-between mb-8">
                    {songs.slice(0, 4).map((song) => (
                        <TouchableOpacity
                            key={song.id}
                            className="w-[48%] bg-white/10 rounded-xl p-3 mb-4 active:opacity-70"
                            onPress={() => playSong(song)}
                        >
                            <Image
                                source={{ uri: song.cover }}
                                className="w-full aspect-square rounded-lg mb-2"
                                resizeMode="cover"
                            />
                            <Text className="text-white font-medium" numberOfLines={1}>
                                {song.title}
                            </Text>
                            <Text className="text-cyan-300 text-sm" numberOfLines={1}>
                                {song.artist}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Your Playlists */}
                <Text className="text-white text-2xl font-semibold mb-4">Your Playlists</Text>
                <LinearGradient
                    colors={['#0891b2', '#1e40af']}
                    className="rounded-xl p-5 mb-8"
                >
                    <View className="flex-row items-center">
                        <Ionicons name="heart" size={28} color="white" />
                        <View className="ml-4">
                            <Text className="text-white font-semibold text-lg">Liked Songs</Text>
                            <Text className="text-cyan-100 text-sm">{likedSongs.length} songs</Text>
                        </View>
                    </View>
                </LinearGradient>
            </ScrollView>
        </LinearGradient>
    );
}
