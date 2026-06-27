import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, PanResponder, Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const COLORS = { WHITE: '#ededed', RED: '#c81d25', BLACK: '#000000' };
const DIRECTIONS = ['up', 'down', 'left', 'right'];
const OPPOSITE_DIRECTIONS = { 'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left' };

export default function GameScreen({ onGoHome, onSaveScore, globalLives, onLifeLost }) {
  const [score, setScore] = useState(0);
  const [currentRoundType, setCurrentRoundType] = useState('BLACK');
  const [currentDirection, setCurrentDirection] = useState('up');
  const [multiplier, setMultiplier] = useState(1);
  const [modalConfig, setModalConfig] = useState({ visible: false, type: 'gameover', title: '', message: '' });

  const activeType = useRef('BLACK');
  const activeDirection = useRef('up');
  const scoreRef = useRef(0);
  const isPlaying = useRef(true);
  const currentMultiplierRef = useRef(1);
  const roundStartTime = useRef(Date.now());
  const momentumAnim = useRef(new Animated.Value(20)).current;

  // YENİ EKLENEN REFERANS
  const globalLivesRef = useRef(globalLives);
  useEffect(() => {
    globalLivesRef.current = globalLives;
  }, [globalLives]);

  const generateNextRound = () => {
    const types = ['BLACK', 'WHITE', 'RED'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const randomDir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
    setCurrentRoundType(randomType);
    setCurrentDirection(randomDir);
    activeType.current = randomType;
    activeDirection.current = randomDir;
    roundStartTime.current = Date.now();
  };

  const startMomentumDrain = (startValue) => {
    if (!isPlaying.current) return;
    let drainRate = 7;
    if (startValue >= 90) drainRate = 32;
    else if (startValue >= 75) drainRate = 22;
    else if (startValue >= 55) drainRate = 14;
    else if (startValue >= 35) drainRate = 9;

    const timeToZero = (startValue / drainRate) * 1000;
    Animated.timing(momentumAnim, {
      toValue: 0,
      duration: timeToZero,
      useNativeDriver: false,
    }).start();
  };

  useEffect(() => {
    const listenerId = momentumAnim.addListener(({ value }) => {
      if (!isPlaying.current) return;
      if (value <= 0) handleGameOver("TIME'S UP");
      else {
        let newMult = value >= 98 ? 5 : value >= 80 ? 4 : value >= 60 ? 3 : value >= 40 ? 2 : 1;
        if (newMult !== currentMultiplierRef.current) {
          currentMultiplierRef.current = newMult;
          setMultiplier(newMult);
          if (newMult > 1) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        }
      }
    });
    isPlaying.current = true;
    startMomentumDrain(20);
    generateNextRound();
    return () => momentumAnim.removeListener(listenerId);
  }, []);

  const handleGameOver = (reason) => {
    isPlaying.current = false;
    momentumAnim.stopAnimation();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    
    // GÜNCELLENEN KISIM
    const remainingLives = globalLivesRef.current - 1;
    
    onLifeLost(remainingLives);
    if (onSaveScore) onSaveScore(scoreRef.current);

    if (remainingLives > 0) {
      setModalConfig({ visible: true, type: 'life_lost', title: reason, message: `SCORE: ${scoreRef.current}\nLIVES LEFT: ${remainingLives}` });
    } else {
      setModalConfig({ visible: true, type: 'gameover', title: 'NO LIVES LEFT', message: `SCORE: ${scoreRef.current}` });
    }
  };

  const resumeGame = () => {
    setModalConfig({ ...modalConfig, visible: false });
    setMultiplier(1);
    currentMultiplierRef.current = 1;
    isPlaying.current = true;
    momentumAnim.setValue(20);
    startMomentumDrain(20);
    generateNextRound();
  };

  const handleGoHome = () => {
    if (onSaveScore) onSaveScore(scoreRef.current);
    onGoHome();
  };

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (evt, gestureState) => {
      if (!isPlaying.current) return;
      const { dx, dy } = gestureState;
      const SWIPE_THRESHOLD = 30;
      let userAction = (Math.abs(dx) < SWIPE_THRESHOLD && Math.abs(dy) < SWIPE_THRESHOLD) ? 'tap' : (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));

      let isCorrect = false;
      const type = activeType.current;
      const dir = activeDirection.current;

      if (type === 'WHITE') isCorrect = (userAction === 'tap');
      else if (type === 'BLACK') isCorrect = (userAction === dir);
      else if (type === 'RED') isCorrect = (userAction === OPPOSITE_DIRECTIONS[dir]);

      if (isCorrect) {
        const reactionTime = Date.now() - roundStartTime.current;
        let momentumGain = reactionTime <= 300 ? 18 : reactionTime <= 450 ? 12 : reactionTime <= 650 ? 6 : 2;

        momentumAnim.stopAnimation((currentVal) => {
          const newVal = Math.min(100, currentVal + momentumGain);
          momentumAnim.setValue(newVal);
          const newScore = scoreRef.current + currentMultiplierRef.current;
          scoreRef.current = newScore;
          setScore(newScore);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          startMomentumDrain(newVal);
          generateNextRound();
        });
      } else handleGameOver("WRONG MOVE");
    },
  })).current;

  const getRoundStyles = () => {
    switch (currentRoundType) {
      case 'BLACK': return { bg: COLORS.BLACK, icon: COLORS.WHITE, text: COLORS.WHITE, heart: COLORS.RED, barFill: COLORS.RED, barBg: 'rgba(255,255,255,0.1)', marker: COLORS.WHITE, hint: 'rgba(255,255,255,0.5)' };
      case 'WHITE': return { bg: COLORS.WHITE, icon: COLORS.BLACK, text: COLORS.BLACK, heart: COLORS.RED, barFill: COLORS.RED, barBg: 'rgba(0,0,0,0.1)', marker: COLORS.BLACK, hint: 'rgba(0,0,0,0.4)' };
      case 'RED': return { bg: COLORS.RED, icon: COLORS.WHITE, text: COLORS.WHITE, heart: COLORS.WHITE, barFill: COLORS.WHITE, barBg: 'rgba(0,0,0,0.2)', marker: COLORS.WHITE, hint: 'rgba(255,255,255,0.7)' };
      default: return { bg: COLORS.BLACK, icon: COLORS.WHITE, text: COLORS.WHITE, heart: COLORS.RED };
    }
  };

  const currentStyles = getRoundStyles();
  const barWidth = momentumAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });

  return (
    <View style={[styles.container, { backgroundColor: currentStyles.bg }]} {...panResponder.panHandlers}>
      <View style={styles.hudContainer}>
        {[1, 2, 3].map((item) => (
          <Ionicons key={item} name="heart" size={30} color={item <= globalLives ? currentStyles.heart : '#333'} />
        ))}
      </View>

      <View style={styles.header}>
        <View style={styles.scoreContainer}>
          <Text style={[styles.scoreText, { color: currentStyles.text }]}>{score}</Text>
          {multiplier > 1 && <Text style={[styles.multiplierText, { color: currentRoundType === 'RED' ? COLORS.WHITE : COLORS.RED }]}>x{multiplier}</Text>}
        </View>
        <View style={styles.barWrapper}>
          {[{ pos: '40%', val: 'x2' }, { pos: '60%', val: 'x3' }, { pos: '80%', val: 'x4' }, { pos: '98%', val: 'x5' }].map((m, idx) => (
            <View key={idx} style={[styles.marker, { left: m.pos }]}>
              <Text style={[styles.markerText, { color: currentStyles.marker }]}>{m.val}</Text>
              <View style={[styles.markerLine, { backgroundColor: currentStyles.marker }]} />
            </View>
          ))}
          <View style={[styles.timerBarContainer, { backgroundColor: currentStyles.barBg }]}><Animated.View style={[styles.timerBarFill, { width: barWidth, backgroundColor: currentStyles.barFill }]} /></View>
        </View>
      </View>

      <View style={styles.center}><Ionicons name={currentDirection === 'up' ? 'arrow-up' : currentDirection === 'down' ? 'arrow-down' : currentDirection === 'left' ? 'arrow-back' : 'arrow-forward'} size={180} color={currentStyles.icon} /></View>
      <View style={styles.footer}><Text style={[styles.hintText, { color: currentStyles.hint }]}>Swipe to play</Text></View>

      {modalConfig.visible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalScoreWrapper}><View style={styles.modalScoreLine} /><View style={styles.modalScoreContent}><Text style={styles.modalLabel}>{modalConfig.title}</Text><Text style={styles.modalValue}>{modalConfig.message}</Text></View></View>
            <View style={styles.buttonRow}><TouchableOpacity style={styles.secondaryModalButton} onPress={handleGoHome}><Text style={styles.secondaryModalButtonText}>Main Menu</Text></TouchableOpacity>{modalConfig.type === 'life_lost' && <TouchableOpacity style={styles.primaryModalButton} onPress={resumeGame}><Text style={styles.primaryModalButtonText}>Try Again</Text></TouchableOpacity>}</View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hudContainer: { position: 'absolute', top: 60, right: 30, flexDirection: 'row', gap: 8 },
  header: { position: 'absolute', top: 100, width: '100%', alignItems: 'center' },
  scoreContainer: { flexDirection: 'row', alignItems: 'center', height: 120, justifyContent: 'center' },
  scoreText: { fontSize: 100, fontWeight: '900' },
  multiplierText: { marginLeft: 15, fontSize: 35, fontWeight: '900', position: 'absolute', left: '100%' },
  barWrapper: { width: '75%', marginTop: 20, position: 'relative', height: 40, justifyContent: 'flex-end' },
  marker: { position: 'absolute', bottom: 0, height: '100%', alignItems: 'center', justifyContent: 'space-between', zIndex: 2, marginLeft: -10 },
  markerText: { fontSize: 12, fontWeight: 'bold' },
  markerLine: { width: 2, height: 15, opacity: 0.6 },
  timerBarContainer: { width: '100%', height: 8, borderRadius: 4, overflow: 'hidden' },
  timerBarFill: { height: '100%', borderRadius: 4 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', marginBottom: 50 },
  footer: { position: 'absolute', bottom: 50 },
  hintText: { fontWeight: '600', letterSpacing: 1 },
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  modalBox: { width: '85%', backgroundColor: '#000', padding: 25, borderRadius: 12, borderWidth: 1, borderColor: '#1a1a1a' },
  modalScoreWrapper: { flexDirection: 'row', alignItems: 'center', marginBottom: 30 },
  modalScoreLine: { width: 3, height: 40, backgroundColor: '#c81d25', marginRight: 15 },
  modalLabel: { color: 'rgba(237,237,237,0.5)', fontSize: 12, letterSpacing: 1 },
  modalValue: { color: '#ededed', fontSize: 18, fontWeight: '600' },
  buttonRow: { flexDirection: 'row', gap: 10 },
  secondaryModalButton: { flex: 1, paddingVertical: 14, borderRadius: 8, borderWidth: 1, borderColor: '#333', alignItems: 'center' },
  secondaryModalButtonText: { color: '#ededed', fontSize: 12, fontWeight: '700' },
  primaryModalButton: { flex: 1, paddingVertical: 14, borderRadius: 8, backgroundColor: '#c81d25', alignItems: 'center' },
  primaryModalButtonText: { color: '#ededed', fontSize: 12, fontWeight: '700' }
});