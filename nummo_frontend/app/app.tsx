import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import BillsScreen from './screens/billsScreen';
import HomeScreen from './screens/homescreen';
import LoginScreen from './screens/loginscreen';
import SavingsScreen from './screens/savingsScreen';

// Define navigation stack types
type RootStackParamList = {
  Login: undefined;
  Home: { token: string };
  Savings: { token: string };
  Bills: { token: string };
};

const Stack = createStackNavigator<RootStackParamList>();

const App: React.FC = () => {
  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Savings" component={SavingsScreen} />
          <Stack.Screen name="Bills" component={BillsScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
};

export default App;