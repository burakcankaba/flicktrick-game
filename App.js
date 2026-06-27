import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNGameCenter from 'react-native-game-center';
import mobileAds from 'react-native-google-mobile-ads';
import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency';

import GameScreen from './src/screens/GameScreen';
import MainMenu from './src/screens/MainMenu';
import AdScreen from './src/screens/AdScreen';

const LOADING_MESSAGES = [
  "Preparing mind tricks...",
  "Erasing muscle memory...",
  "Calibrating reflexes..."
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('loading');
  const [highScore, setHighScore] = useState(0);
  const [globalLives, setGlobalLives] = useState(3);
  const [messageIndex, setMessageIndex] = useState(0);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // UYGULAMA BAŞLANGIÇ AYARLARI
  useEffect(() => {
    const initApp = async () => {
      // 1. ATT iznini önce iste (Apple zorunluluğu)
      try {
        const { status } = await requestTrackingPermissionsAsync();
        console.log('ATT Permission Status:', status);
      } catch (e) {
        console.log('ATT Permission Error:', e);
      }

      // 2. Google Ads SDK'yı başlat
      try {
        await mobileAds().initialize();
        console.log("Mobile Ads Initialized");
      } catch (e) {
        console.log("Mobile Ads Init Error:", e);
      }

      // 3. Yerel verileri ve Game Center'ı yükle
      loadAppData();
    };

    initApp();
  }, []);

  const loadAppData = async () => {
    try {
      const savedScore = await AsyncStorage.getItem('@highscore');
      if (savedScore !== null) setHighScore(parseInt(savedScore));

      const today = new Date().toLocaleDateString('en-US');
      const lastResetDate = await AsyncStorage.getItem('@lastResetDate');

      if (lastResetDate !== today) {
        setGlobalLives(3);
        await AsyncStorage.setItem('@globalLives', '3');
        await AsyncStorage.setItem('@lastResetDate', today);
      } else {
        const savedLives = await AsyncStorage.getItem('@globalLives');
        if (savedLives !== null) setGlobalLives(parseInt(savedLives));
      }

      try {
        await RNGameCenter.init();
      } catch (gcError) {
        console.log("Game Center Init Error:", gcError);
      }
    } catch (e) {
      console.log("Error loading data:", e);
    }
  };

  // YÜKLEME EKRANI ANİMASYONLARI
  useEffect(() => {
    if (currentScreen !== 'loading') return;

    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 4500,
      useNativeDriver: false,
    }).start();

    const messageInterval = setInterval(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true })
      ]).start();
      setTimeout(() => setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length), 400);
    }, 1500);

    const timer = setTimeout(() => setCurrentScreen('menu'), 4500);
    return () => { clearInterval(messageInterval); clearTimeout(timer); };
  }, [currentScreen]);

  // SKOR VE CAN YÖNETİMİ
  const saveHighScore = async (newScore) => {
    setHighScore((prevHigh) => {
      if (newScore > prevHigh) {
        AsyncStorage.setItem('@highscore', newScore.toString());
        try {
          RNGameCenter.submitLeaderboardScore({ score: newScore, leaderboardId: 'flicktrick.highscore' });
        } catch (gcError) { console.log("Game Center Error:", gcError); }
        return newScore;
      }
      return prevHigh;
    });
  };

  const handleLifeLost = async (remainingLives) => {
    setGlobalLives(remainingLives);
    await AsyncStorage.setItem('@globalLives', remainingLives.toString());
  };

  const handleAdFinished = async (isSuccess) => {
    if (isSuccess) {
      setGlobalLives(3);
      await AsyncStorage.setItem('@globalLives', '3');
    }
    setCurrentScreen('menu');
  };

  const barWidth = progressAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });

  // EKRAN YÖNLENDİRİCİLER
  if (currentScreen === 'loading') {
    return (
      <View style={styles.loadingContainer}>
        <Image source={require('./assets/logo.png')} style={styles.logo} resizeMode="contain" />
        <View style={styles.progressBarContainer}>
          <Animated.View style={[styles.progressBarFill, { width: barWidth }]} />
        </View>
        <View style={styles.loadingBox}>
          <Animated.Text style={[styles.loadingText, { opacity: fadeAnim }]}>{LOADING_MESSAGES[messageIndex]}</Animated.Text>
        </View>
      </View>
    );
  }

  if (currentScreen === 'ad') return <AdScreen onAdFinished={handleAdFinished} />;

  if (currentScreen === 'menu') {
    return (
      <MainMenu
        highScore={highScore}
        globalLives={globalLives}
        onStartGame={() => setCurrentScreen('game')}
        onWatchAd={() => setCurrentScreen('ad')}
      />
    );
  }

  return (
    <GameScreen
      globalLives={globalLives}
      onLifeLost={handleLifeLost}
      onGoHome={() => setCurrentScreen('menu')}
      onSaveScore={saveHighScore}
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, backgroundColor: '#000000', justifyContent: 'center', alignItems: 'center' },
  logo: { width: 220, height: 220, marginBottom: 40 },
  progressBarContainer: { width: '60%', height: 4, backgroundColor: '#1a1a1a', borderRadius: 2, marginBottom: 20, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#c81d25', borderRadius: 2 },
  loadingBox: { height: 30, justifyContent: 'center' },
  loadingText: { color: 'rgba(237, 237, 237, 0.5)', fontSize: 12, fontWeight: '600', letterSpacing: 2, textTransform: 'uppercase' },
});