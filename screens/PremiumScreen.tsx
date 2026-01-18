import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const features = [
    { title: 'Ad-free listening', desc: 'Enjoy uninterrupted music', icon: 'musical-notes' },
    { title: 'Offline playback', desc: 'Download and listen anywhere', icon: 'download' },
    { title: 'High quality audio', desc: 'Experience crystal clear sound', icon: 'volume-high' },
    { title: 'Unlimited skips', desc: 'Skip as many songs as you want', icon: 'play-skip-forward' }
];

export default function PremiumScreen() {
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
                <Text className="text-white text-4xl font-bold mb-8">Premium</Text>

                {/* Premium Card */}
                <LinearGradient
                    colors={['#0891b2', '#1e40af', '#581c87']}
                    className="rounded-2xl p-8 items-center mb-8"
                >
                    <Ionicons name="trophy" size={64} color="#fbbf24" />
                    <Text className="text-white text-3xl font-bold mt-4 mb-2">Go Premium</Text>
                    <Text className="text-cyan-100 text-center mb-6">
                        Unlock unlimited music experience
                    </Text>
                    <TouchableOpacity className="bg-white rounded-full px-8 py-4 active:opacity-80">
                        <Text className="text-blue-900 font-bold text-lg">Get Premium</Text>
                    </TouchableOpacity>
                </LinearGradient>

                {/* Features */}
                <Text className="text-white text-2xl font-semibold mb-4">Premium Features</Text>
                <View className="space-y-3">
                    {features.map((feature, idx) => (
                        <View key={idx} className="bg-white/10 rounded-xl p-5 mb-3">
                            <View className="flex-row items-center mb-2">
                                <Ionicons name={feature.icon as any} size={24} color="#67e8f9" />
                                <Text className="text-white font-semibold text-lg ml-3">
                                    {feature.title}
                                </Text>
                            </View>
                            <Text className="text-cyan-300 text-sm">{feature.desc}</Text>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </LinearGradient>
    );
}
