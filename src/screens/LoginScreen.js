// Imports React and the useState hook, which are needed to build the component and manage its state.
// React - main library for creating components. { useState } - hook for managing state (email, password). from 'react' - source from which it is imported. 
import React, { useState } from 'react';
// Imports various components from React Native that are used to build the user interface of the login screen. 

import { 
  // View - container for layout.      
  View,
  // Text - displays text.
  Text,
  // TextInput - input field for user data.
  TextInput,
  // TouchableOpacity - button that responds to touches.
  TouchableOpacity,
  // StyleSheet - for styling the components.
  StyleSheet,
  // Alert - for showing alert messages.
  Alert,
  // ActivityIndicator - shows a loading spinner. 
  ActivityIndicator,
} from 'react-native';

// import { login } - imports the login function from the api.js file, which is used to send login requests to the backend.
import { login } from '../services/api';

// Defines the LoginScreen component, which receives the navigation object (used for navigating between screens).
// navigation - object that React Navigation automatically injects into every screen. It contains methods for:
// Navigating to another screen: navigation.navigate('Name'), replacing the current screen: navigation.replace('Name'), going back: navigation.goBack()
// = (....) - props object. ({ navigation }) - destructures the navigation object from props. => { ... }
const LoginScreen = ({ navigation }) => {
  // Creates a state for the email field. Stores what the user types into the email input.  
  // const [variable, setVariable] = useState(initialValue) - creates a state variable and a function to update it. 
  // useState('') - initializes the state with an empty string.
  const [email, setEmail] = useState('');
  // Creates a state for the password field. Stores what the user types into the password input.
  const [password, setPassword] = useState('');
  // Creates a state for the loading indicator. It is used to show a spinner while the login request is being processed.
  const [loading, setLoading] = useState(false);

  // Defines the handleLogin function, which is called when the user presses the login button. It handles the login process.
  const handleLogin = async () => {
    // Checks if the email and password fields are not empty.
    if (!email || !password) {
      // Displays an alert dialog with a title and message.  
      Alert.alert('Błąd', 'Wprowadź email i hasło');
      return;
    }
    // Sets the loading state to true, which will show the spinner on the button. 
    setLoading(true);
    // Calls the login function from api.js with the email and password. It waits for the response before continuing. 
    const result = await login(email, password);
    // Sets the loading state to false, which will hide the spinner on the button. 
    setLoading(false);
    // Checks if the login was successful.
    if (result.success) {
      // Navigates to the Courses screen and replaces the current screen in the navigation stack. This means that the user cannot go back to the login screen using the back button.  
      // navigation.replace - replaces the current screen with a new one. 'Courses' - screen name defined in the navigation.   
      navigation.replace('Main');
    } else {
      // Displays an alert dialog with a title and message. The message is either the error returned from the backend or a default message.  
      Alert.alert('Błąd logowania', result.error || 'Nieprawidłowe dane');
    }
  };
  // Returns the JSX that defines the user interface of the login screen. 
  return (
    // View - container for layout. style={styles.container} - applies the styles defined in the StyleSheet below.
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>🎓 EduReserve</Text>
        <Text style={styles.subtitle}>System rezerwacji zajęć</Text>
        {/* TextInput for the email field. It is styled and has properties to handle user input.*/}
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          // Function is called when there is a change in the input field . It updates the email state.
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Hasło"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TouchableOpacity 
          style={styles.button} 
          // onPress={handleLogin} - function called when the login button is pressed
          onPress={handleLogin} 
          disabled={loading}>
          {/* loading ? - if loading is true, show what comes after ?. : - else. */}  
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Zaloguj się</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc', padding: 20 },
  card: { backgroundColor: 'white', padding: 30, borderRadius: 16, width: '100%', maxWidth: 400 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#0f172a', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginBottom: 30 },
  input: { borderWidth: 2, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, fontSize: 16, marginBottom: 16, backgroundColor: '#f8fafc' },
  button: { backgroundColor: '#6366f1', padding: 16, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});
// Exports the LoginScreen component so it can be used in other parts of the application.
export default LoginScreen;