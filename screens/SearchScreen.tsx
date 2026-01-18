import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const genres = ['Pop', 'Rock', 'Hip-Hop', 'Electronic', 'Jazz', 'Classical'];

export default function SearchScreen() {
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <LinearGradient
            colors={['#1e3a8a', '#0e7490', '#000000']}
            className="flex-1"
        >
            <ScrollView
                className="flex-1 px-6 pt-14"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
            >
                <Text className="text-white text-4xl font-bold mb-6">Search</Text>

                {/* Search Input */}
                <View className="bg-white/10 rounded-full px-6 py-4 mb-8 flex-row items-center">
                    <TextInput
                        placeholder="Search for songs, artists, albums..."
                        placeholderTextColor="#67e8f9"
                        className="flex-1 text-white text-base"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                {/* Browse All */}
                <Text className="text-white text-2xl font-semibold mb-4">Browse All</Text>
                <View className="flex-row flex-wrap justify-between">
                    {genres.map((genre, index) => (
                        <TouchableOpacity
                            key={genre}
                            className="w-[48%] aspect-square mb-4 rounded-xl overflow-hidden active:opacity-70"
                        >
                            <LinearGradient
                                colors={
                                    index % 2 === 0
                                        ? ['#0891b2', '#1e40af']
                                        : ['#1e40af', '#581c87']
                                }
                                className="flex-1 items-center justify-center"
                            >
                                <Text className="text-white text-2xl font-bold">{genre}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </LinearGradient>
    );
}
