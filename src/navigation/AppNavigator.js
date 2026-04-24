import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import LoadingState from '../components/LoadingState';

import useAuth from '../hooks/useAuth';

import LoginScreen from '../screens/LoginScreen';
import CalendarScreen from '../screens/CalendarScreen';
import CreateEventScreen from '../screens/CreateEventScreen';
import DriveScreen from '../screens/DriveScreen';
import UploadScreen from '../screens/UploadScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();


const MainTabs = ({ folderId }) => (

  <Tab.Navigator
    screenOptions={{
      tabBarIcon: () => null,
      tabBarLabelStyle: { fontSize: 14, fontWeight: '700' },
      tabBarStyle: { paddingBottom: 10, height: 60 },
    }}>
    <Tab.Screen name="Calendar" component={CalendarScreen} />
    
    <Tab.Screen name="Drive">
      {(props) => <DriveScreen {...props} rootFolderId={folderId} />}
    </Tab.Screen>
  </Tab.Navigator>

);


const AppNavigator = () => {
 
  const { loading, login, user, folderId } = useAuth();

  if (loading) return <LoadingState message="Checking session..." />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Main">
              {(props) => <MainTabs {...props} folderId={folderId} />}
            </Stack.Screen>
            <Stack.Screen name="CreateEvent" component={CreateEventScreen} />
            <Stack.Screen name="Upload" component={UploadScreen} />
          </>
        ) : (
          <Stack.Screen name="Login">
            {(props) => <LoginScreen {...props} onSignIn={login} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );

};

export default AppNavigator;