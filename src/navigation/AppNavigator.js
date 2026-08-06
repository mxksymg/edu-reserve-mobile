// React - main library for creating components.
import React, { useState, useEffect } from 'react';
// Imports the NavigationContainer component from the @react-navigation/native package. It is a container that manages the navigation state of the app and links the top level navigator to the app environment.
import { NavigationContainer, useNavigation } from '@react-navigation/native';
// Imports the createNativeStackNavigator function from the @react-navigation/native-stack package. Creates a navigation system where screens are stacked on top of each other (like a stack of cards).
import { createNativeStackNavigator } from '@react-navigation/native-stack';
// Imports the createDrawerNavigator function from the @react-navigation/drawer package. Creates a navigation system where screens can be accessed via a side drawer menu.
import { createDrawerNavigator } from '@react-navigation/drawer';
// Imports the TouchableOpacity, Text, View, and Image components from the react-native package. These are basic building blocks for creating the user interface in React Native.
import { TouchableOpacity, Text, View, ActivityIndicator } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Imports the LoginScreen and CoursesScreen components, which are the screens that will be displayed in the navigation stack.
import LoginScreen from '../screens/LoginScreen';
// Imports the CoursesScreen component, which is the screen that will be displayed after a successful login.
import CoursesScreen from '../screens/CoursesScreen';
// Imports the CourseDetailScreen component, which is the screen that will be displayed when a user selects a specific course from the CoursesScreen.
import CourseDetailScreen from '../screens/CourseDetailScreen';
// Imports the DashboardScreen and ProfileScreen components, which are additional screens that can be accessed from the drawer navigator.
import DashboardScreen from '../screens/DashboardScreen';
// Imports the ProfileScreen component, which is the screen that will be displayed when a user selects the profile option from the drawer navigator.
import ProfileScreen from '../screens/ProfileScreen';

import TeacherDashboardScreen from '../screens/TeacherDashboardScreen';
import TeacherCoursesScreen from '../screens/TeacherCoursesScreen';
import TeacherCalendarScreen from '../screens/TeacherCalendarScreen';


// Creates a drawer navigator using the createDrawerNavigator function. It allows users to navigate between different screens using a side drawer menu.
const Drawer = createDrawerNavigator();
// Creates a stack navigator using the createNativeStackNavigator function.
const Stack = createNativeStackNavigator();

// Defines a custom component for the header title in the navigation bar. It displays a logo and the app name in a row.
const LogoTitle = () => (
  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    <Text style={{ fontSize: 20, fontWeight: 'bold', color: 'white' }}>🎓 EduReserve</Text>
  </View>
);

// Defines a stack navigator for the courses section of the app. It allows to navigate between the list of courses and the details of a specific course.
const CoursesStack = () => (
  // Stack.Navigator - allows to navigate between different screens
  // screenOptions={{ headerShown: false }} - hides the default header for all screens in this stack navigator.
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    {/* Stack.Screen - defines a screen in the stack navigator. It takes two arguments: name and component to render for this screen */}
    <Stack.Screen name="Courses" component={CoursesScreen} />  
    <Stack.Screen name="CourseDetail" component={CourseDetailScreen} />
  </Stack.Navigator>
);

// Defines a drawer navigator for the main sections of the app. It allows users to navigate between the dashboard, courses, and profile screens using a side drawer menu.
const DrawerNavigator = () => {
  //  
  const navigation = useNavigation();
  const [userRole, setUserRole] = useState('student');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUserRole = async () => {
      try {
        const userJson = await AsyncStorage.getItem('user');
        if (userJson) {
          const user = JSON.parse(userJson);
          setUserRole(user.role || 'student');
        }
      } catch (error) {
        console.error('Błąd pobierania roli użytkownika:', error);
      } finally {
        setLoading(false);
      }
    };
    getUserRole();
  }, []);

  if (loading) {
    return(

    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      );
    }

    // 🔹 ZAKŁADKI DLA STUDENTA
    const studentScreens = [
      { name: 'Dashboard', component: DashboardScreen, title: '📊 Dashboard' },
      { name: 'Kursy', component: CoursesStack, title: '📚 Kursy' },
      { name: 'Profil', component: ProfileScreen, title: '👤 Profil' },
    ];

    // 🔹 ZAKŁADKI DLA NAUCZYCIELA
    const teacherScreens = [
      { name: 'Nauczyciel', component: TeacherDashboardScreen, title: '👨‍🏫 Panel' },
      { name: 'Moje kursy', component: TeacherCoursesScreen, title: '📚 Moje kursy' },
      { name: 'Kalendarz', component: TeacherCalendarScreen, title: '📅 Kalendarz' },
    ];

    // Wybór odpowiednich zakładek w zależności od roli
    let screens = studentScreens;
    if (userRole === 'teacher') {
      screens = teacherScreens;
    }

    return (
      <Drawer.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#1e293b' },
          headerTintColor: 'white',
          headerTitle: () => <LogoTitle />,
          headerRight: () => (
            <TouchableOpacity
              onPress={async () => {
                await AsyncStorage.removeItem('token');
                await AsyncStorage.removeItem('user');
                navigation.replace('Login');
              }}
              style={{
                marginRight: 16,
                backgroundColor: '#ef4444',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 8,
              }}
            >
              <Text style={{ color: 'white', fontSize: 14, fontWeight: '600' }}>
                Wyloguj
              </Text>
            </TouchableOpacity>
          ),
          drawerActiveBackgroundColor: '#6366f1',
          drawerActiveTintColor: 'white',
          drawerInactiveTintColor: '#334155',
        }}
      >
        {screens.map((screen) => (
          <Drawer.Screen
            key={screen.name}
            name={screen.name}
            component={screen.component}
            options={{ title: screen.title }}
          />
        ))}
      </Drawer.Navigator>
    );
  };

const AppNavigator = () => {
  return (
    // Wraps the entire navigation structure of the app. It manages the navigation state and links the top level navigator to the app environment.
    <NavigationContainer>
      {/* Will show login screen initially */}
      <Stack.Navigator initialRouteName="Login">
        {/* Defines the login screen, shows LoginScreen component and hide navigation header */}
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />
        {/* Defines the courses screen, shows CoursesScreen component and customizes the navigation header */}
        <Stack.Screen 
          name="Main" 
          component={DrawerNavigator} 
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
// Exports the AppNavigator component so it can be used in other parts of the application.
export default AppNavigator;