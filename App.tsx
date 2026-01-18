import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useState } from 'react';

import HomeScreen from './screens/HomeScreen';
import SearchScreen from './screens/SearchScreen';
import LibraryScreen from './screens/LibraryScreen';
import PremiumScreen from './screens/PremiumScreen';
import MiniPlayer from './components/MiniPlayer';
import NowPlayingScreen from './components/NowPlayingScreen';
import { MusicProvider, useMusic } from './context/MusicContext';
import { LoginForm } from './screens/LoginForm';
import { RegisterForm } from './screens/RegisterForm';
import { VerifyPage } from './screens/VerifyPage';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  const [showNowPlaying, setShowNowPlaying] = useState(false);

  return (
    <>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'home';

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Search') {
              iconName = focused ? 'search' : 'search-outline';
            } else if (route.name === 'Library') {
              iconName = focused ? 'library' : 'library-outline';
            } else if (route.name === 'Premium') {
              iconName = focused ? 'diamond' : 'diamond-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#ffffff',
          tabBarInactiveTintColor: '#67e8f9',
          tabBarStyle: {
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            borderTopColor: 'rgba(255, 255, 255, 0.1)',
            paddingBottom: 8,
            paddingTop: 8,
            height: 65,
            position: 'absolute',
            bottom: 0,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '500',
          },
          headerShown: false,
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Search" component={SearchScreen} />
        <Tab.Screen name="Library" component={LibraryScreen} />
        <Tab.Screen name="Premium" component={PremiumScreen} />
      </Tab.Navigator>

      <MiniPlayer onPress={() => setShowNowPlaying(true)} />

      <NowPlayingScreen
        visible={showNowPlaying}
        onClose={() => setShowNowPlaying(false)}
      />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MusicProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginForm} />
            <Stack.Screen name="Register" component={RegisterForm} />
            <Stack.Screen name="Verify" component={VerifyPage} />
            <Stack.Screen name="Main" component={MainTabs} />
          </Stack.Navigator>
          <StatusBar style="light" />
        </NavigationContainer>
      </MusicProvider>
    </SafeAreaProvider>
  );
}