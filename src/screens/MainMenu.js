//src/screens/MainMenu.js

import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RNGameCenter from 'react-native-game-center'; // YENİ: Modal için

export default function MainMenu({ onStartGame, onWatchAd, highScore, globalLives }) {
  const [showHowTo, setShowHowTo] = useState(false);

  // YENİ: Game Center Tablosunu Açan Fonksiyon
  const openLeaderboard = async () => {
    try {
      await RNGameCenter.openLeaderboardModal({
        leaderboardId: 'flicktrick.highscore'
      });
    } catch (error) {
      console.log("Game Center Modal Error:", error);
    }
  };

  return (
    <View style={styles.container}>
      
      <TouchableOpacity style={styles.helpButton} onPress={() => setShowHowTo(true)} activeOpacity={0.6}>
        <Ionicons name="help-circle-outline" size={32} color="rgba(237, 237, 237, 0.5)" />
      </TouchableOpacity>

      <View style={styles.hudContainer}>
        {[1, 2, 3].map((item) => (
          <Ionicons
            key={item}
            name="heart"
            size={26}
            color={item <= globalLives ? '#c81d25' : '#1a1a1a'}
            style={item <= globalLives ? styles.lifeActiveIcon : null}
          />
        ))}
      </View>

      <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />

      <View style={styles.contentWrapper}>
        {globalLives > 0 ? (
          <TouchableOpacity style={styles.playButton} onPress={onStartGame} activeOpacity={0.8}>
            <Text style={styles.playButtonText}>PLAY</Text>
            <View style={styles.iconWrapper}>
              <Ionicons name="arrow-forward" size={24} color="#ededed" />
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.adButton} onPress={onWatchAd} activeOpacity={0.8}>
            <Text style={styles.adButtonText}>REFILL LIVES (+3)</Text>
            <View style={styles.adIconWrapper}>
              <Ionicons name="videocam" size={24} color="#000000" />
            </View>
          </TouchableOpacity>
        )}

        {/* --- SKORLAR ALANI --- */}
        <View style={styles.scoresContainer}>
          
          {/* YEREL YÜKSEK SKOR */}
          <View style={styles.scoreWrapper}>
            <View style={styles.scoreLine} />
            <View style={styles.scoreContent}>
              <Text style={styles.scoreLabel}>HIGH SCORE</Text>
              <Text style={styles.scoreValue}>{highScore}</Text>
            </View>
          </View>

          {/* YENİ: GLOBAL LİDERLİK TABLOSU BUTONU */}
          <TouchableOpacity style={styles.globalScoreWrapper} onPress={openLeaderboard} activeOpacity={0.8}>
            <View style={styles.globalScoreLine} />
            <View style={styles.scoreContent}>
              <Text style={styles.scoreLabel}>GLOBAL LEADERBOARD</Text>
              <View style={styles.globalRow}>
                <Ionicons name="trophy" size={24} color="#ededed" />
                <Text style={styles.globalText}>VIEW RANKS</Text>
              </View>
            </View>
          </TouchableOpacity>

        </View>

      </View>

      {/* HOW TO PLAY MODALI */}
      {showHowTo && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalScoreWrapper}>
              <View style={styles.modalScoreLine} />
              <View style={styles.modalScoreContent}>
                <Text style={styles.modalLabel}>HOW TO PLAY</Text>
                <Text style={styles.modalValue}>RULES</Text>
              </View>
            </View>
            <View style={styles.rulesContainer}>
              <View style={styles.ruleRow}>
                <View style={[styles.colorBox, { backgroundColor: '#000000' }]} />
                <Ionicons name="arrow-forward" size={20} color="#ededed" style={styles.ruleIcon} />
                <Text style={styles.ruleText}>SWIPE SAME</Text>
              </View>
              <View style={styles.ruleRow}>
                <View style={[styles.colorBox, { backgroundColor: '#ededed' }]} />
                <Ionicons name="radio-button-on" size={20} color="#000000" style={styles.ruleIcon} />
                <Text style={styles.ruleText}>JUST TAP</Text>
              </View>
              <View style={styles.ruleRow}>
                <View style={[styles.colorBox, { backgroundColor: '#c81d25' }]} />
                <Ionicons name="swap-horizontal" size={20} color="#ededed" style={styles.ruleIcon} />
                <Text style={styles.ruleText}>SWIPE OPPOSITE</Text>
              </View>
            </View>
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.primaryModalButton} onPress={() => setShowHowTo(false)} activeOpacity={0.8}>
                <Text style={styles.primaryModalButtonText}>GOT IT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center' },
  helpButton: { position: 'absolute', top: 60, left: 30, zIndex: 10, padding: 5 },
  hudContainer: { position: 'absolute', top: 60, right: 30, flexDirection: 'row', gap: 8, zIndex: 10, padding: 5 },
  lifeActiveIcon: { textShadowColor: 'rgba(200, 29, 37, 0.6)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
  logo: { width: 260, height: 260, marginBottom: 50 },
  contentWrapper: { width: '100%', alignItems: 'center' },
  
  playButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#c81d25', width: '75%', paddingVertical: 18, paddingLeft: 30, paddingRight: 20, borderRadius: 12 },
  playButtonText: { color: '#ededed', fontSize: 22, fontWeight: '900', letterSpacing: 4 },
  iconWrapper: { backgroundColor: 'rgba(0, 0, 0, 0.2)', padding: 8, borderRadius: 8 },
  
  adButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#ededed', width: '75%', paddingVertical: 18, paddingLeft: 30, paddingRight: 20, borderRadius: 12 },
  adButtonText: { color: '#000000', fontSize: 18, fontWeight: '900', letterSpacing: 2 },
  adIconWrapper: { backgroundColor: 'rgba(0, 0, 0, 0.1)', padding: 8, borderRadius: 8 },

  // --- SKOR BÖLÜMÜ STİLLERİ ---
  scoresContainer: { width: '75%', marginTop: 40, gap: 20 },
  
  scoreWrapper: { flexDirection: 'row', alignItems: 'center', paddingLeft: 10 },
  scoreLine: { width: 4, height: 45, backgroundColor: '#c81d25', borderRadius: 2, marginRight: 15 },
  
  globalScoreWrapper: { flexDirection: 'row', alignItems: 'center', paddingLeft: 10 },
  globalScoreLine: { width: 4, height: 45, backgroundColor: '#ededed', borderRadius: 2, marginRight: 15 }, // Beyaz çizgi ile ayrıştırdık
  globalRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 },
  globalText: { color: '#ededed', fontSize: 22, fontWeight: 'bold', letterSpacing: 1 },
  
  scoreContent: { justifyContent: 'center' },
  scoreLabel: { color: 'rgba(237, 237, 237, 0.5)', fontSize: 12, fontWeight: '600', letterSpacing: 2, marginBottom: 2 },
  scoreValue: { color: '#ededed', fontSize: 32, fontWeight: 'bold', lineHeight: 36 },

  // MODAL STİLLERİ
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  modalBox: { width: '85%', backgroundColor: '#000', padding: 25, borderRadius: 12, borderWidth: 1, borderColor: '#1a1a1a' },
  modalScoreWrapper: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  modalScoreLine: { width: 3, height: 40, backgroundColor: '#c81d25', marginRight: 15 },
  modalScoreContent: { justifyContent: 'center' },
  modalLabel: { color: 'rgba(237,237,237,0.5)', fontSize: 12, letterSpacing: 1, marginBottom: 2 },
  modalValue: { color: '#ededed', fontSize: 18, fontWeight: '600' },
  buttonRow: { flexDirection: 'row', width: '100%', marginTop: 10 },
  primaryModalButton: { flex: 1, paddingVertical: 14, borderRadius: 8, backgroundColor: '#c81d25', alignItems: 'center' },
  primaryModalButtonText: { color: '#ededed', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  rulesContainer: { marginBottom: 20 },
  ruleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  colorBox: { width: 30, height: 30, borderRadius: 6, borderWidth: 1, borderColor: '#333', justifyContent: 'center', alignItems: 'center' },
  ruleIcon: { marginHorizontal: 12 },
  ruleText: { color: '#ededed', fontSize: 14, fontWeight: '700', letterSpacing: 1 },
});