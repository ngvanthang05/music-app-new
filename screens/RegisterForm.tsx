import { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Image,
    Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import * as WebBrowser from "expo-web-browser";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Music,
    AlertCircle,
} from "lucide-react-native";

import {
    registerUser,
    setUserSession,
    type JwtResponse,
    type RegisterRequest,
} from "../api/authapi";

interface RegisterFormProps {
    onRegisterSuccess: (token: string) => void;
    onSwitchToLogin: () => void;
}

export function RegisterForm({
    onRegisterSuccess,
    onSwitchToLogin,
}: RegisterFormProps) {
    const navigation = useNavigation<any>();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // ✅ Google OAuth
    const handleGoogleAuth = async () => {
        await WebBrowser.openBrowserAsync(
            "https://backend-jfn4.onrender.com/oauth2/authorization/google"
        );
    };

    const handleSubmit = async () => {
        setErrorMessage("");

        if (password !== confirmPassword) {
            setErrorMessage("Mật khẩu xác nhận không khớp!");
            return;
        }

        setIsLoading(true);

        try {
            const requestData: RegisterRequest = {
                username,
                email,
                password,
                roles: ["USER"],
            };

            const response = await registerUser(requestData);
            const data: JwtResponse = response.data;

            if (!data.token) {
                throw new Error("Không nhận được token từ hệ thống.");
            }

            setUserSession(data);
            await AsyncStorage.setItem("accessToken", data.token);
            onRegisterSuccess(data.token);

            Alert.alert("Thành công", "Đăng ký thành công! Chào mừng bạn 🎉");

            navigation.reset({
                index: 0,
                routes: [{ name: "Home" }],
            });
        } catch (error: any) {
            console.error("Register error:", error);
            const msg =
                error.response?.data?.message ||
                error.response?.data ||
                "Đăng ký thất bại.";
            setErrorMessage(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-slate-950 items-center justify-center px-6">
            <View className="w-full max-w-md bg-slate-900 rounded-2xl p-6">
                {/* Header */}
                <View className="flex-row items-center mb-6">
                    <View className="w-12 h-12 bg-cyan-500 rounded-full items-center justify-center mr-3">
                        <Music color="white" size={24} />
                    </View>
                    <View>
                        <Text className="text-xl font-bold text-white">
                            Đăng <Text className="text-cyan-400">Ký</Text>
                        </Text>
                        <Text className="text-slate-400 text-sm">
                            Tạo tài khoản mới
                        </Text>
                    </View>
                </View>

                {/* Error */}
                {errorMessage !== "" && (
                    <View className="flex-row items-center bg-red-500/10 border border-red-500 rounded-lg p-3 mb-4">
                        <AlertCircle color="#ef4444" size={16} />
                        <Text className="text-red-400 ml-2 text-sm">
                            {errorMessage}
                        </Text>
                    </View>
                )}

                {/* Username */}
                <View className="mb-4">
                    <Text className="text-slate-300 mb-1">Tên hiển thị</Text>
                    <View className="flex-row items-center bg-slate-800 rounded-xl px-3">
                        <User color="#94a3b8" size={18} />
                        <TextInput
                            className="flex-1 text-white ml-2 py-3"
                            placeholder="Họ Tên"
                            placeholderTextColor="#64748b"
                            value={username}
                            onChangeText={setUsername}
                            editable={!isLoading}
                        />
                    </View>
                </View>

                {/* Email */}
                <View className="mb-4">
                    <Text className="text-slate-300 mb-1">Email</Text>
                    <View className="flex-row items-center bg-slate-800 rounded-xl px-3">
                        <Mail color="#94a3b8" size={18} />
                        <TextInput
                            className="flex-1 text-white ml-2 py-3"
                            placeholder="email@vidu.com"
                            placeholderTextColor="#64748b"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            editable={!isLoading}
                        />
                    </View>
                </View>

                {/* Password */}
                <View className="mb-4">
                    <Text className="text-slate-300 mb-1">Mật khẩu</Text>
                    <View className="flex-row items-center bg-slate-800 rounded-xl px-3">
                        <Lock color="#94a3b8" size={18} />
                        <TextInput
                            className="flex-1 text-white ml-2 py-3"
                            placeholder="••••••••"
                            placeholderTextColor="#64748b"
                            secureTextEntry={!showPassword}
                            value={password}
                            onChangeText={setPassword}
                            editable={!isLoading}
                        />
                        <TouchableOpacity
                            onPress={() => setShowPassword(!showPassword)}
                            disabled={isLoading}
                        >
                            {showPassword ? (
                                <EyeOff color="#94a3b8" size={18} />
                            ) : (
                                <Eye color="#94a3b8" size={18} />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Confirm Password */}
                <View className="mb-5">
                    <Text className="text-slate-300 mb-1">
                        Nhập lại mật khẩu
                    </Text>
                    <View className="flex-row items-center bg-slate-800 rounded-xl px-3">
                        <Lock color="#94a3b8" size={18} />
                        <TextInput
                            className="flex-1 text-white ml-2 py-3"
                            placeholder="••••••••"
                            placeholderTextColor="#64748b"
                            secureTextEntry={!showPassword}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            editable={!isLoading}
                        />
                    </View>
                </View>

                {/* Submit */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={isLoading}
                    className="bg-cyan-500 rounded-xl py-3 items-center mb-4"
                >
                    {isLoading ? (
                        <View className="flex-row items-center">
                            <ActivityIndicator color="white" />
                            <Text className="text-white ml-2">Đang xử lý...</Text>
                        </View>
                    ) : (
                        <Text className="text-white font-bold">
                            Đăng ký ngay
                        </Text>
                    )}
                </TouchableOpacity>

                {/* Divider */}
                <View className="flex-row items-center my-4">
                    <View className="flex-1 h-px bg-white/10" />
                    <Text className="mx-2 text-xs text-slate-400 uppercase">
                        Hoặc
                    </Text>
                    <View className="flex-1 h-px bg-white/10" />
                </View>

                {/* Google */}
                <TouchableOpacity
                    onPress={handleGoogleAuth}
                    disabled={isLoading}
                    className="flex-row items-center justify-center bg-white rounded-xl py-3 mb-4"
                >
                    <Image
                        source={{
                            uri: "https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg",
                        }}
                        className="w-5 h-5 mr-3"
                    />
                    <Text className="font-bold text-slate-800">
                        Tiếp tục với Google
                    </Text>
                </TouchableOpacity>

                {/* Footer */}
                <View className="flex-row justify-center">
                    <Text className="text-slate-400">Đã có tài khoản?</Text>
                    <TouchableOpacity onPress={onSwitchToLogin}>
                        <Text className="text-cyan-400 font-bold ml-1">
                            Đăng nhập
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
