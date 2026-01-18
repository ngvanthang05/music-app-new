import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

// 1. Cấu hình URL
const BASE_URL = 'https://backend-jfn4.onrender.com/api/auth';
const USER_URL = 'https://backend-jfn4.onrender.com/api/users';

// 2. Tạo instance Axios riêng để dễ quản lý
const api = axios.create({
    headers: {
        'Content-Type': 'application/json',
        // 'ngrok-skip-browser-warning': '69420', // Chỉ cần nếu dùng ngrok, render.com không cần
    },
});

// 3. Interceptor: Tự động gắn Token vào mọi request
api.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Interfaces
export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    roles?: string[];
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface JwtResponse {
    token: string;
    id: string;
    username: string;
    email: string;
    roles: string[];
    isVerified: boolean;
    linkedEmails?: string[];
}

// --- Auth Functions ---

export const registerUser = (data: RegisterRequest) =>
    api.post(`${BASE_URL}/register`, data);

export const verifyEmail = (token: string) =>
    api.get(`${BASE_URL}/verify?token=${token}`);

export const loginUser = (data: LoginRequest) =>
    api.post<JwtResponse>(`${BASE_URL}/login`, data);

// SỬA LỖI: Cho phép truyền token thủ công (dùng cho luồng OAuth)
export const getMyProfile = async (manualToken?: string) => {
    // Nếu có manualToken (từ Google login), dùng nó. Nếu không, interceptor sẽ tự lấy từ SecureStore.
    const config = manualToken
        ? { headers: { Authorization: `Bearer ${manualToken}` } }
        : {};

    return api.get<JwtResponse>(`${USER_URL}/me`, config);
};

// --- Secure Store ---

export const setUserSession = async (data: JwtResponse) => {
    if (data.token) await SecureStore.setItemAsync('accessToken', data.token);
    await SecureStore.setItemAsync('user', JSON.stringify(data));
};

export const getAccessToken = async () => {
    return await SecureStore.getItemAsync('accessToken');
};

export const getCurrentUser = async (): Promise<JwtResponse | null> => {
    const userStr = await SecureStore.getItemAsync('user');
    if (userStr) {
        try {
            return JSON.parse(userStr);
        } catch (e) {
            return null;
        }
    }
    return null;
};

export const checkIsVerified = async (): Promise<boolean> => {
    const user = await getCurrentUser();
    if (user?.roles.includes('ROLE_ADMIN')) return true;
    return user ? user.isVerified : false;
};

export const logout = async () => {
    await SecureStore.deleteItemAsync('accessToken');
    await SecureStore.deleteItemAsync('user');
};

// --- Google OAuth (Mobile Specific) ---

WebBrowser.maybeCompleteAuthSession();

export const googleSignIn = async () => {
    try {
        // Tạo redirect URI chuẩn cho cả Expo Go và file APK/IPA
        // Yêu cầu trong app.json phải có "scheme": "beatbox"
        const redirectUri = Linking.createURL('/oauth2/redirect');

        console.log("Redirect URI gửi lên backend:", redirectUri);

        const authUrl = `${BASE_URL}/oauth2/authorization/google?redirect_uri=${encodeURIComponent(redirectUri)}`;

        const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

        if (result.type === 'success' && result.url) {
            // result.url sẽ có dạng: beatbox://oauth2/redirect?token=XYZ...

            // Dùng Linking để tách lấy tham số query
            const parsed = Linking.parse(result.url);
            const token = parsed.queryParams?.token;

            if (token && typeof token === 'string') {
                // Lấy thông tin user bằng token mới
                const profileResponse = await getMyProfile(token);

                // Lưu session
                await setUserSession({ ...profileResponse.data, token });

                return profileResponse.data;
            } else {
                throw new Error('Backend did not return a token in the URL');
            }
        } else if (result.type === 'dismiss' || result.type === 'cancel') {
            throw new Error('User cancelled login');
        }
    } catch (error) {
        console.error('Google Sign In Error:', error);
        throw error;
    }
};