import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import {
  RewardedAd,
  RewardedAdEventType,
  AdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

const adUnitId = __DEV__ 
  ? TestIds.REWARDED 
  : 'ca-app-pub-5735480948238586/5192008690';

export default function AdScreen({ onAdFinished }) {
  const rewardEarnedRef = useRef(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    rewardEarnedRef.current = false;
    finishedRef.current = false;

    const rewarded = RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: true,
    });

    const finishSafely = (success) => {
      if (finishedRef.current) return;

      finishedRef.current = true;

      setTimeout(() => {
        onAdFinished(success);
      }, 300);
    };

    const unsubscribeLoaded = rewarded.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        console.log('Rewarded ad loaded');

        try {
          rewarded.show();
        } catch (error) {
          console.log('Rewarded ad show error:', error);
          finishSafely(false);
        }
      }
    );

    const unsubscribeEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      (reward) => {
        console.log('Reward earned:', reward);
        rewardEarnedRef.current = true;
      }
    );

    const unsubscribeClosed = rewarded.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        console.log('Rewarded ad closed');
        finishSafely(rewardEarnedRef.current);
      }
    );

    const unsubscribeError = rewarded.addAdEventListener(
      AdEventType.ERROR,
      (error) => {
        console.log('Rewarded ad error:', error);
        finishSafely(false);
      }
    );

    try {
      rewarded.load();
    } catch (error) {
      console.log('Rewarded ad load error:', error);
      finishSafely(false);
    }

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, [onAdFinished]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#c81d25" />
      <Text style={styles.text}>Sponsorlu içerik yükleniyor...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: 'rgba(237,237,237,0.5)',
    marginTop: 20,
    letterSpacing: 1,
    fontSize: 12,
  },
});