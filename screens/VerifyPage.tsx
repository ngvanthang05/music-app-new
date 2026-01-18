import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Linking from "expo-linking";
import {
  CheckCircle2,
  XCircle,
  Music2,
  ArrowRight,
} from "lucide-react-native";

import { verifyEmail } from "../api/authapi";

type Status = "loading" | "success" | "error";

export function VerifyPage() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState(
    "Đang kết nối với máy chủ để xác thực..."
  );

  useEffect(() => {
    const performVerification = async () => {
      let token: string | null = null;

      // ✅ Deep link từ email
      const url = await Linking.getInitialURL();
      if (url) {
        const parsed = Linking.parse(url);
        token = parsed.queryParams?.token as string;
      }

      // ✅ Token từ navigation params (fallback)
      if (!token && route.params?.token) {
        token = route.params.token;
      }

      if (!token) {
        setStatus("error");
        setMessage(
          "Không tìm thấy mã xác thực. Vui lòng kiểm tra lại link trong email của bạn."
        );
        return;
      }

      try {
        await verifyEmail(token);
        setStatus("success");
        setMessage(
          "Tài khoản của bạn đã được kích hoạt thành công! Giờ đây bạn đã có thể tận hưởng âm nhạc không giới hạn."
        );
      } catch (error: any) {
        const errorMsg =
          error.response?.data ||
          "Mã xác thực không hợp lệ hoặc đã hết hạn. Vui lòng thử đăng ký lại.";
        setStatus("error");
        setMessage(errorMsg);
      }
    };

    // ⏳ delay nhẹ cho UX giống web
    const timer = setTimeout(() => {
      performVerification();
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View className="flex-1 bg-slate-950 items-center justify-center px-6">
      {/* Blur background */}
      <View className="absolute -top-24 -left-24 w-80 h-80 bg-cyan-500/10 rounded-full blur-[120px]" />
      <View className="absolute -bottom-24 -right-24 w-80 h-80 bg-blue-600/10 rounded-full blur-[120px]" />

      <View className="w-full max-w-md bg-slate-900/60 border border-white/10 rounded-3xl p-8 items-center">
        {/* Logo */}
        <View className="mb-8">
          <View className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 items-center justify-center shadow-lg shadow-cyan-500/20">
            <Music2 color="white" size={40} />
          </View>
        </View>

        {/* Loading */}
        {status === "loading" && (
          <View className="items-center space-y-4">
            <ActivityIndicator size="large" color="#22d3ee" />
            <Text className="text-2xl font-bold text-white">
              Đang xác thực
            </Text>
            <Text className="text-slate-400 text-center">
              {message}
            </Text>
          </View>
        )}

        {/* Success */}
        {status === "success" && (
          <View className="items-center space-y-6">
            <View className="w-20 h-20 bg-green-500/20 rounded-full items-center justify-center">
              <CheckCircle2 color="#22c55e" size={48} />
            </View>

            <View className="items-center space-y-2">
              <Text className="text-2xl font-bold text-white">
                Thành công!
              </Text>
              <Text className="text-slate-300 text-center leading-relaxed">
                {message}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => navigation.reset({
                index: 0,
                routes: [{ name: "Home" }],
              })}
              className="flex-row items-center justify-center w-full py-4 bg-cyan-500 rounded-2xl"
            >
              <Text className="font-bold text-black mr-2">
                Về trang chủ
              </Text>
              <ArrowRight color="black" size={20} />
            </TouchableOpacity>
          </View>
        )}

        {/* Error */}
        {status === "error" && (
          <View className="items-center space-y-6">
            <View className="w-20 h-20 bg-red-500/20 rounded-full items-center justify-center">
              <XCircle color="#ef4444" size={48} />
            </View>

            <View className="items-center space-y-2">
              <Text className="text-2xl font-bold text-white">
                Xác thực thất bại
              </Text>
              <Text className="text-slate-300 text-center leading-relaxed">
                {message}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => navigation.replace("Home")}
              className="w-full py-4 bg-white/5 rounded-2xl border border-white/10"
            >
              <Text className="text-white font-semibold text-center">
                Quay lại trang chủ
              </Text>
            </TouchableOpacity>

            <Text className="text-xs text-slate-500 text-center">
              Nếu bạn cho rằng đây là lỗi, vui lòng liên hệ hỗ trợ.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
