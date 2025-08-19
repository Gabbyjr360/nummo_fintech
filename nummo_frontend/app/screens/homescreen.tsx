import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, Button, ProgressBar, Text } from 'react-native-paper';
import { RootStackParamList } from '../app';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;
type HomeScreenRouteProp = RouteProp<RootStackParamList, 'Home'>;

const HomeScreen: React.FC<{ navigation: HomeScreenNavigationProp; route: HomeScreenRouteProp }> = ({ navigation, route }) => {
  const { token } = route.params;
  const totalSaved = 1200; // Placeholder, replace with API call
  const savingsGoal = 2000; // Placeholder
  const progress = totalSaved / savingsGoal;

  return (
    <View style={styles.screenContainer}>
      <Appbar.Header style={{ backgroundColor: '#007BFF' }}>
        <Appbar.Content title="NUMMO" titleStyle={{ color: '#fff', fontWeight: 'bold' }} />
      </Appbar.Header>
      <View style={styles.dashboardContainer}>
        <Text style={styles.dashboardLabel}>Total Saved</Text>
        <Text style={styles.totalSavedText}>${totalSaved.toLocaleString()}</Text>
        <Text style={styles.dashboardLabel}>Savings Goal</Text>
        <ProgressBar progress={progress} color="#007BFF" style={styles.progressBar} />
        <Text style={styles.goalText}>${totalSaved} / ${savingsGoal}</Text>
        <View style={styles.buttonRow}>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Savings', { token })}
            style={styles.navButton}
            contentStyle={styles.buttonContent}
          >
            Savings
          </Button>
          <Button
            mode="outlined"
            onPress={() => navigation.navigate('Bills', { token })}
            style={styles.navButton}
            contentStyle={styles.buttonContent}
          >
            Bills
          </Button>
        </View>
      </View>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: '#e3f2fd',
  },
  dashboardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dashboardLabel: {
    fontSize: 18,
    color: '#007BFF',
    marginTop: 16,
    marginBottom: 4,
    fontWeight: '600',
  },
  totalSavedText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#007BFF',
    marginBottom: 16,
  },
  progressBar: {
    width: '80%',
    height: 12,
    borderRadius: 6,
    marginVertical: 8,
    backgroundColor: '#bbdefb',
  },
  goalText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
    marginTop: 16,
  },
  navButton: {
    flex: 1,
    marginHorizontal: 8,
    borderRadius: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
});