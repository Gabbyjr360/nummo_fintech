import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Appbar, Button, Card, List, Text, TextInput } from 'react-native-paper';

type Bill = {
  id: number;
  name: string;
  amount: number;
  status: 'active' | 'cancelled';
  suggestion: string;
};

type BillsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Bills'>;
type BillsScreenRouteProp = RouteProp<RootStackParamList, 'Bills'>;

const BillsScreen: React.FC<{ navigation: BillsScreenNavigationProp; route: BillsScreenRouteProp }> = ({ route }) => {
  const { token } = route.params;
  const [billName, setBillName] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [bills, setBills] = useState<Bill[]>([]);

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/get_bills', {
      headers: { Authorization: token },
    }).then(res => setBills(res.data.map((b: any, i: number) => ({ id: i + 1, ...b }))));
  }, [token]);

  const handleAddBill = async () => {
    const amountNum = parseFloat(billAmount);
    if (billName && !isNaN(amountNum) && amountNum > 0) {
      const response = await axios.post('http://127.0.0.1:5000/add_bill', { name: billName, amount: amountNum }, {
        headers: { Authorization: token },
      });
      const newBill = { id: response.data.bill_id, name: billName, amount: amountNum, status: 'active', suggestion: 'No suggestion' };
      setBills([...bills, newBill]);
      setBillName('');
      setBillAmount('');
    }
  };

  const handleCancelBill = async (id: number) => {
    await axios.post('http://127.0.0.1:5000/cancel_bill', { id }, {
      headers: { Authorization: token },
    });
    setBills(bills.map(bill => bill.id === id ? { ...bill, status: 'cancelled', suggestion: 'Cancelled' } : bill));
  };

  return (
    <View style={styles.screenContainer}>
      <Appbar.Header style={{ backgroundColor: '#007BFF' }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} color="#fff" />
        <Appbar.Content title="Bills" titleStyle={{ color: '#fff' }} />
      </Appbar.Header>
      <View style={styles.billsFormContainer}>
        <Text style={styles.label}>Add a Bill</Text>
        <TextInput
          label="Bill Name"
          value={billName}
          onChangeText={setBillName}
          mode="outlined"
          style={styles.input}
        />
        <TextInput
          label="Amount"
          value={billAmount}
          onChangeText={setBillAmount}
          mode="outlined"
          keyboardType="numeric"
          style={styles.input}
        />
        <Button
          mode="contained"
          onPress={handleAddBill}
          style={styles.button}
          contentStyle={styles.buttonContent}
        >
          Add Bill
        </Button>
      </View>
      <ScrollView style={styles.billsListContainer}>
        {bills.map((bill) => (
          <Card key={bill.id} style={styles.billCard}>
            <Card.Content>
              <List.Item
                title={bill.name}
                description={`Amount: $${bill.amount} | Status: ${bill.status}\nSuggestion: ${bill.suggestion}`}
                left={props => <List.Icon {...props} icon="file-document" />}
                right={props =>
                  bill.status === 'active' ? (
                    <Button
                      mode="text"
                      onPress={() => handleCancelBill(bill.id)}
                      color="#007BFF"
                    >
                      Cancel
                    </Button>
                  ) : null
                }
              />
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

export default BillsScreen;

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: '#e3f2fd',
  },
  billsFormContainer: {
    padding: 24,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 2,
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
  billsListContainer: {
    flex: 1,
    padding: 16,
  },
  billCard: {
    marginBottom: 12,
    borderRadius: 10,
    elevation: 1,
  },
});