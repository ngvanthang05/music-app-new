import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import * as WebBrowser from "expo-web-browser";
import { useNavigation } from "@react-navigation/native";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Music,
  AlertCircle,
} from "lucide-react-native";

import {
  loginUser,
  type JwtResponse,
  type LoginRequest,
  setUserSession,
} from "../api/authapi";

interface LoginFormProps {
  onLoginSuccess: (token: string) => void;
  onSwitchToRegister?: () => void;
}

export function LoginForm({
  onLoginSuccess,
  onSwitchToRegister,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const navigation = useNavigation<any>();

  const handleGoogleAuth = async () => {
    await WebBrowser.openBrowserAsync(
      "https://backend-jfn4.onrender.com/oauth2/authorization/google"
    );
  };

  const handleSubmit = async () => {
    setErrorMessage("");
    setIsLoading(true);

    try {
      const requestData: LoginRequest = { email, password };
      const response = await loginUser(requestData);
      const data: JwtResponse = response.data;

      if (!data.token) throw new Error("Token missing");

      let userRoles = data.roles || (data as any).role || [];
      if (!Array.isArray(userRoles)) userRoles = [userRoles];

      setUserSession({ ...data, roles: userRoles });
      onLoginSuccess(data.token);

      if (userRoles.includes("ROLE_ADMIN")) {
        navigation.navigate("AdminDashboard");
      } else {
        navigation.navigate("Home");
      }
    } catch (error: any) {
      if (error.response?.status === 403) {
        setErrorMessage(
          "Tài khoản chưa được xác thực email. Vui lòng kiểm tra hộp thư!"
        );
      } else if (error.response?.status === 401) {
        setErrorMessage("Email hoặc mật khẩu không đúng.");
      } else if (error.request) {
        setErrorMessage("Không thể kết nối đến máy chủ.");
      } else {
        setErrorMessage("Lỗi hệ thống.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-950 items-center justify-center px-6">
      <View className="w-full max-w-md bg-slate-900 rounded-2xl p-6">

        {/* Header */}
        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-full bg-cyan-500 items-center justify-center mb-3">
            <Music color="white" size={36} />
          </View>
          <Text className="text-2xl font-bold text-white">
            Stream<Text className="text-cyan-400">Music</Text>
          </Text>
          <Text className="text-slate-400 text-sm mt-1">
            Kết nối âm nhạc của bạn
          </Text>
        </View>

        {/* Error */}
        {errorMessage !== "" && (
          <View className="flex-row items-center bg-red-500/10 border border-red-500 rounded-lg p-3 mb-4">
            <AlertCircle color="#ef4444" size={18} />
            <Text className="text-red-400 ml-2 text-sm">
              {errorMessage}
            </Text>
          </View>
        )}

        {/* Email */}
        <View className="mb-4">
          <Text className="text-slate-300 mb-1">Email</Text>
          <View className="flex-row items-center bg-slate-800 rounded-xl px-3">
            <Mail color="#94a3b8" size={18} />
            <TextInput
              className="flex-1 text-white ml-2 py-3"
              placeholder="name@example.com"
              placeholderTextColor="#64748b"
              value={email}
              onChangeText={setEmail}
              editable={!isLoading}
            />
          </View>
        </View>

        {/* Password */}
        <View className="mb-5">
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
                <EyeOff color="#94a3b8" size={20} />
              ) : (
                <Eye color="#94a3b8" size={20} />
              )}
            </TouchableOpacity>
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
              Đăng nhập ngay
            </Text>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View className="flex-row items-center my-4">
          <View className="flex-1 h-px bg-white/10" />
          <Text className="mx-2 text-xs text-slate-400 uppercase">Hoặc</Text>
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
          <Text className="text-slate-400">Chưa có tài khoản?</Text>
          <TouchableOpacity onPress={onSwitchToRegister}>
            <Text className="text-cyan-400 font-bold ml-1">
              Đăng ký
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
