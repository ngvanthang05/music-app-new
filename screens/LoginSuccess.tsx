import { useEffect } from "react";
import { View, Text } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Linking from "expo-linking";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Music2, Loader2 } from "lucide-react-native";

import { getMyProfile, setUserSession } from "../api/authapi";

export function LoginSuccess() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();

    useEffect(() => {
        const handleAuth = async () => {
            let token: string | null = null;

            // ✅ Trường hợp OAuth redirect về app (deep link)
            const url = await Linking.getInitialURL();
            if (url) {
                const parsed = Linking.parse(url);
                token = parsed.queryParams?.token as string;
            }

            // ✅ Trường hợp token được truyền qua navigation params
            if (!token && route.params?.token) {
                token = route.params.token;
            }

            if (!token) {
                navigation.replace("Home");
                return;
            }

            try {
                await AsyncStorage.setItem("accessToken", token);

                const response = await getMyProfile(token);
                setUserSession(response.data);

                navigation.reset({
                    index: 0,
                    routes: [{ name: "Home" }],
                });
            } catch (err) {
                console.error("Lỗi đồng bộ:", err);
                await AsyncStorage.clear();
                navigation.replace("Home");
            }
        };

        handleAuth();
    }, []);

    return (
        <View className="flex-1 bg-slate-950 items-center justify-center px-6">
            {/* Background blur */}
            <View className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px]" />
            <View className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-600/10 rounded-full blur-[100px]" />

            <View className="items-center space-y-6">
                {/* Icon */}
                <View className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-400 to-blue-600 items-center justify-center shadow-2xl shadow-cyan-500/20">
                    <Music2 color="white" size={48} />
                </View>

                {/* Text */}
                <View className="items-center">
                    <Text className="text-2xl font-bold text-white">
                        Xác thực thành công!
                    </Text>
                    <Text className="text-slate-400 mt-1">
                        Đang đồng bộ thư viện nhạc của bạn...
                    </Text>
                </View>

                {/* Loader */}
                <View className="pt-4">
                    <Loader2 color="#22d3ee" size={32} />
                </View>
            </View>
        </View>
    );
}
