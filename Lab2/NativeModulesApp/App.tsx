import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BrightnessScreen from './src/screens/BrightnessScreen';
import BatteryScreen from './src/screens/BatteryScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarIcon: () => null,
            tabBarLabelStyle: { fontSize: 16, marginBottom: 12 },
            tabBarActiveTintColor: '#1a73e8',
          }}>
          <Tab.Screen name="Brightness" component={BrightnessScreen} />
          <Tab.Screen name="Battery" component={BatteryScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
