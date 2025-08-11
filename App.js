import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from './screens/HomeScreen';
import CategorySelectionScreen from './screens/CategorySelectionScreen';
import AddMemoryScreen from './screens/AddMemoryScreen';
import TimelineScreen from './screens/TimelineScreen';
import DateGridScreen from './screens/DateGridScreen';
import MemoryDetailScreen from './screens/MemoryDetailScreen';
import SummaryScreen from './screens/SummaryScreen';
import { COLORS } from './utils/constants';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack navigator for add memory flow
const AddMemoryStack = ({ addMemoryKey }) => (
  <Stack.Navigator key={addMemoryKey} screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CategorySelection" component={CategorySelectionScreen} />
    <Stack.Screen name="AddMemoryForm" component={AddMemoryScreen} />
  </Stack.Navigator>
);

// Stack navigator for timeline-related screens
const TimelineStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="TimelineMain" component={TimelineScreen} />
    <Stack.Screen name="DateGrid" component={DateGridScreen} />
    <Stack.Screen name="MemoryDetail" component={MemoryDetailScreen} />
  </Stack.Navigator>
);

export default function App() {
  const [addMemoryKey, setAddMemoryKey] = React.useState(0);

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'AddMemory') {
              iconName = focused ? 'add-circle' : 'add-circle-outline';
            } else if (route.name === 'Timeline') {
              iconName = focused ? 'calendar' : 'calendar-outline';
            } else if (route.name === 'Summary') {
              iconName = focused ? 'analytics' : 'analytics-outline';
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textSecondary,
          tabBarStyle: {
            backgroundColor: COLORS.surface,
            borderTopColor: COLORS.border,
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          headerShown: false,
          cardStyle: { backgroundColor: COLORS.background },
        })}
        screenListeners={({ navigation }) => ({
          tabPress: (e) => {
            // Reset AddMemory stack when AddMemory tab is pressed
            if (e.target.includes('AddMemory')) {
              setAddMemoryKey(prev => prev + 1);
            }
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Inicio',
          }}
        />
        <Tab.Screen
          name="AddMemory"
          options={{
            tabBarLabel: 'Agregar',
          }}
        >
          {() => <AddMemoryStack addMemoryKey={addMemoryKey} />}
        </Tab.Screen>
        <Tab.Screen
          name="Timeline"
          component={TimelineStack}
          options={{
            tabBarLabel: 'Línea de Tiempo',
          }}
        />
        <Tab.Screen
          name="Summary"
          component={SummaryScreen}
          options={{
            tabBarLabel: 'Resumen',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
