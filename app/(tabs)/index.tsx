import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function Index() {
  const [display, setDisplay] = useState<string>('10:00');
  const [duration, setDuration] = useState<number>(600);
  const [lastDuration, setLastDuration] = useState<number>(600);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastSpokenRef = useRef<number>(-1);
  const finishedRef = useRef<boolean>(false);

  const speak = (text: string) => {
    Speech.stop();
    Speech.speak(text, {
      language: 'en-US',
      rate: 1.0,
      pitch: 1.0,
    });
  };

  const clearCurrentTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    finishedRef.current = false;
    lastSpokenRef.current = -1;
  };

  const stopTimer = () => {
    clearCurrentTimer();
    setDisplay('00:00');
    speak('Timer stopped');
  };

  const startTimer = (newDuration?: number) => {
    clearCurrentTimer();

    const d = newDuration ?? duration;

    setLastDuration(duration);
    setDuration(d);

    const mins = Math.floor(d / 60);
    const secs = d % 60;

    setDisplay(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);

    startTimeRef.current = Date.now();
    speak('Timer started');

    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const elapsedSec = (now - startTimeRef.current) / 1000;
      const remaining = Math.max(0, d - elapsedSec);
      const whole = Math.floor(remaining);

      const mins = Math.floor(remaining / 60);
      const secs = Math.floor(remaining % 60);

      setDisplay(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);

      if (whole === 540 && lastSpokenRef.current !== 540) {
        speak('Nine minutes remaining');
        lastSpokenRef.current = 540;
      }

      if (whole === 300 && lastSpokenRef.current !== 300) {
        speak('Halfway');
        lastSpokenRef.current = 300;
      }

      if (whole === 60 && lastSpokenRef.current !== 60) {
        speak('One minute remaining');
        lastSpokenRef.current = 60;
      }

      if (remaining <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        clearCurrentTimer();
        setDisplay('00:00');
        speak('Time finished');

        if (d >= 150) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    }, 1000);
  };

  const resetTimer = () => {
    clearCurrentTimer();
    setDuration(600);
    setDisplay('10:00');
    speak('Reset');
  };

  const undoTimer = () => {
    clearCurrentTimer();
    setDuration(lastDuration);

    const mins = Math.floor(lastDuration / 60);
    const secs = lastDuration % 60;

    setDisplay(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    speak('Undo');
  };

  useEffect(() => {
    return () => clearCurrentTimer();
  }, []);

  return (
    <View style={styles.container}>

      {/* TITLE ROW */}
      <View style={styles.titleRow}>

        <View style={styles.clockIcon}>

          {/* bells */}
          <View style={styles.bellLeft} />
          <View style={styles.bellRight} />

          {/* 12 MAJOR (5-min) MARKS */}
          {Array.from({ length: 12 }).map((_, i) => (
            <View
              key={`major-${i}`}
              style={[
                styles.tickWrap,
                { transform: [{ rotate: `${i * 30}deg` }] },
              ]}
            >
              <View style={styles.majorTick} />
            </View>
          ))}

          {/* 60 MINOR MARKS */}
          {Array.from({ length: 60 }).map((_, i) => (
            <View
              key={`minor-${i}`}
              style={[
                styles.tickWrap,
                { transform: [{ rotate: `${i * 6}deg` }] },
              ]}
            >
              <View style={styles.minorTick} />
            </View>
          ))}

          {/* needle */}
          <View style={styles.needle} />
        </View>

        <Text style={styles.time}>{display}</Text>
      </View>

      {/* PRESETS */}
      <View style={styles.presetRow}>
        {[
          30,   // 30s
          60,   // 1m
          90,   // 90s
          120,  // 2m
          150,  // 2:30
          360,  // 6m
          600,  // 10m
          720,  // 12m
          1800, // 30m
          2400, // 40m
          3000, // 50m
          3600  // 60m
        ].map(t => (
          <Pressable key={t} style={styles.presetButton} onPress={() => startTimer(t)}>
            <Text style={styles.presetText}>
              {t < 60
                ? `${t}s`
                : t % 60 === 0
                  ? `${t / 60}m`
                  : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
              }
            </Text>
          </Pressable>
        ))}
      </View>

      {/* CONTROLS */}
      <View style={styles.buttonRow}>
        <Pressable style={styles.button} onPress={() => startTimer()}>
          <Text style={styles.buttonText}>START</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={stopTimer}>
          <Text style={styles.buttonText}>STOP</Text>
        </Pressable>
      </View>

      <View style={styles.buttonRow}>
        <Pressable style={styles.button} onPress={undoTimer}>
          <Text style={styles.buttonText}>UNDO</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={resetTimer}>
          <Text style={styles.buttonText}>RESET</Text>
        </Pressable>
      </View>

    </View>
  );
}
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
    
  },

  clockIcon: {
    width: 66,        // 🔽 pienennetty (oli 70)
    height: 66,       // 🔽 pienennetty
    borderRadius: 33,
    borderWidth: 2,
    borderColor: "#22c55e",
    backgroundColor: "#1e1e1e",
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    transform: [{ translateY: 7 }],
  },

  bellLeft: {
    position: "absolute",
    top: -8,
    left: 12,
    width: 12,
    height: 8,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: "#22c55e",
    borderTopLeftRadius: 10,
  },

  bellRight: {
    position: "absolute",
    top: -8,
    right: 12,
    width: 12,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: "#22c55e",
    borderTopRightRadius: 10,
  },

  tickWrap: {
    position: "absolute",
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "flex-start",
  },

  majorTick: {
    width: 2,
    height: 10,
    backgroundColor: "#22c55e",
    marginTop: 4,
  },

  minorTick: {
    width: 1,
    height: 5,
    backgroundColor: "#444",
    marginTop: 6,
  },

  needle: {
    position: "absolute",
    width: 2,
    height: 22,
    backgroundColor: "#22c55e",
    top: 18,
  },

  time: {
    fontSize: 74,   // 🔽 hieman pienempi
    color: "#fff",
    fontWeight: "700",
    letterSpacing: 2,
  },

  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    maxWidth: 360,
    marginBottom: 25,
  },

  presetButton: {
    backgroundColor: "#1e1e1e",
    borderWidth: 1,
    borderColor: "#333",
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 12,
    width: 100,
    alignItems: "center",
  },

  presetText: {
    color: "#22c55e",
    fontSize: 18,
    fontWeight: "600",
  },

  buttonRow: {
    flexDirection: "row",
    gap: 15,
    marginTop: 10,
  },

  button: {
    backgroundColor: "#1e1e1e",
    paddingVertical: 18,
    borderRadius: 14,
    width: 160,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333",
  },

  buttonText: {
    color: "#22c55e",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 1,
  },
});