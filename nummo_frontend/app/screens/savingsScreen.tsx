import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import axios from 'axios';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, Button, Card, Text, TextInput } from 'react-native-paper';
import { RootStackParamList } from '../app';

type SavingsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Savings'>;
type SavingsScreenRouteProp = RouteProp<RootStackParamList, 'Savings'>;

const SavingsScreen: React.FC<{ navigation: SavingsScreenNavigationProp; route: SavingsScreenRouteProp }> = ({ route }) => {
  const { token } = route.params;
  const [amount, setAmount] = useState('');
  const [totalSaved, setTotalSaved] = useState(1200); // Placeholder

  const handleAddSavings = async () => {
    const num = parseFloat(amount);
    if (!isNaN(num) && num > 0) {
      await axios.post('http://127.0.0.1:5000/add_savings', { amount: num }, {
        headers: { Authorization: token },
      });
      const response = await axios.get('http://127.0.0.1:5000/get_total_saved', {
        headers: { Authorization: token },
      });
      setTotalSaved(response.data.total_saved);
      setAmount('');
    }
  };

  return (
    <View style={styles.screenContainer}>
      <Appbar.Header style={{ backgroundColor: '#007BFF' }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="#fff" />
        <Appbar.Content title="Savings" titleStyle={{ color: '#fff' }} />
      </Appbar.Header>
      <View style={styles.savingsContainer}>
        <Text style={styles.label}>Enter Amount to Save</Text>
        <TextInput
          label="Amount"
          value={amount}
          onChangeText={setAmount}
          mode="outlined"
          keyboardType="numeric"
          style={styles.input}
        />
        <Button
          mode="contained"
          onPress={handleAddSavings}
          style={styles.button}
          contentStyle={styles.buttonContent}
        >
          Add Savings
        </Button>
        <Card style={styles.savingsCard}>
          <Card.Content>
            <Text style={styles.dashboardLabel}>Total Saved</Text>
            <Text style={styles.totalSavedText}>${totalSaved.toLocaleString()}</Text>
          </Card.Content>
        </Card>
      </View>
    </View>
  );
};

export default SavingsScreen;

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: '#e3f2fd',
  },
  savingsContainer: {
    flex: 1,
    alignItems: 'center',
    padding: 24,
  },
  label: {
    fontSize: 16,
    color: '#007BFF',
    marginBottom: 8,
    fontWeight: '600',
    alignSelf: 'flex-start',
  },
  input: {
    width: '100%',
    marginVertical: 8,
    backgroundColor: '#fff',
  },
  button: {
    width: '100%',
    marginVertical: 8,
    borderRadius: 8,
  },
  buttonContent: {
    paddingVertical: 8,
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
  savingsCard: {
    width: '100%',
    marginTop: 24,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: '#fff',
  },
});