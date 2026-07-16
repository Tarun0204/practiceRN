/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, {useEffect} from 'react';
import {StatusBar, StyleSheet, View, useColorScheme, PermissionsAndroid, Platform} from 'react-native';
import {NewAppScreen} from '@react-native/new-app-screen';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {getMessaging, getToken, onMessage, requestPermission} from '@react-native-firebase/messaging';
import notifee, {AndroidImportance} from '@notifee/react-native';

async function displayNotification(
  title: string,
  body: string,
  data?: {[key: string]: string},
) {
  // Create a channel (required for Android)
  const channelId = await notifee.createChannel({
    id: 'default',
    name: 'Default Channel',
    importance: AndroidImportance.HIGH,
    sound: 'default',
    vibration: true,
  });

  // Display the notification
  await notifee.displayNotification({
    title: title,
    body: body,
    data: data,
    android: {
      channelId,
      smallIcon: 'ic_launcher', // uses your app icon
      pressAction: {
        id: 'default',
      },
      importance: AndroidImportance.HIGH,
      sound: 'default',
    },
  });
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
  const init = async () => {
    await checkPermission();
    await requestFCMPermission();
    await getFCMToken();
  };

  init();

  const messaging = getMessaging();
  const unsubscribe = onMessage(messaging, async remoteMessage => {
    console.log('==============================');
    console.log('Foreground Message Received');
    console.log(remoteMessage);
    console.log('==============================');

    // Display the notification using Notifee
    const title =
      remoteMessage.notification?.title ?? 'New Notification';
    const body = remoteMessage.notification?.body ?? '';
    const data = remoteMessage.data as {[key: string]: string} | undefined;

    await displayNotification(title, body, data);
  });

  return unsubscribe;
}, []);
  

  const checkPermission = async () => {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );

    console.log('Notification Permission:', result);
  }
};

  const requestFCMPermission = async () => {
    try {
      const messaging = getMessaging();
      const authStatus = await requestPermission(messaging);
      console.log('Permission Status:', authStatus);
    } catch (error) {
      console.log('Permission Error:', error);
    }
  };

  const getFCMToken = async () => {
    try {
      const messaging = getMessaging();
      const token = await getToken(messaging);
      console.log('FCM Token:', token);
    } catch (error) {
      console.log('FCM Token Error:', error);
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <NewAppScreen
        templateFileName="App.tsx"
        safeAreaInsets={safeAreaInsets}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;