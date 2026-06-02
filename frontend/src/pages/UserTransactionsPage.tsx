import {
  Alert,
  Button,
  Grid,
  Modal,
  NumberInput,
  Paper,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';

import { billingApi, type TransactionInput } from '../api/billing';
import type { Transaction, User } from '../types/models';
import { formatCurrency } from '../utils/format';

interface OutletContext {
  user: User;
  refreshUser: () => Promise<void>;
}

const emptyTransactionForm = () => ({
  date: new Date(),
  remarks: '',
  payment: 0,
  method: 'cash',
});

export function UserTransactionsPage() {
  const { user, refreshUser } = useOutletContext<OutletContext>();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [transactionForm, setTransactionForm] = useState(emptyTransactionForm());

  const showSuccess = (message: string) => notifications.show({ color: 'teal', message });

  const closeModal = () => {
    setModalOpen(false);
    setEditingTransaction(null);
    setTransactionForm(emptyTransactionForm());
  };

  const submitTransaction = async () => {
    const payload: TransactionInput = {
      date: transactionForm.date.toISOString(),
      remarks: transactionForm.remarks,
      payment: transactionForm.payment,
      method: transactionForm.method,
    };

    if (editingTransaction) {
      await billingApi.updateTransaction(editingTransaction.id, payload);
      showSuccess('Transaction updated');
    } else {
      await billingApi.createTransaction(user.id, payload);
      showSuccess('Transaction created');
    }

    closeModal();
    await refreshUser();
  };

  const removeTransaction = async (transactionId: string) => {
    await billingApi.deleteTransaction(transactionId);
    showSuccess('Transaction removed');
    await refreshUser();
  };

  const startEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setTransactionForm({
      date: new Date(transaction.date),
      remarks: transaction.remarks,
      payment: Number(transaction.payment),
      method: transaction.method,
    });
    setModalOpen(true);
  };

  return (
    <Stack gap="lg">
      <Button
        w="fit-content"
        onClick={() => {
          setEditingTransaction(null);
          setTransactionForm(emptyTransactionForm());
          setModalOpen(true);
        }}
      >
        Add payment
      </Button>

      {user.transactions.length === 0 ? (
        <Alert color="blue">No transactions yet for this user.</Alert>
      ) : (
        <Stack gap="sm">
          {user.transactions.map((transaction) => (
            <Paper key={transaction.id} p="md" radius="lg" withBorder>
              <Stack gap="xs">
                <Text fw={700}>{formatCurrency(transaction.payment)}</Text>
                <Text>{transaction.remarks}</Text>
                <Text size="sm" c="dimmed">
                  {transaction.method} on {new Date(transaction.date).toLocaleDateString()}
                </Text>
                <Stack gap="xs">
                  <Button variant="subtle" size="compact-sm" onClick={() => startEditTransaction(transaction)}>
                    Edit
                  </Button>
                  <Button
                    color="red"
                    variant="light"
                    size="compact-sm"
                    onClick={() => void removeTransaction(transaction.id)}
                  >
                    Delete
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}

      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={editingTransaction ? 'Edit transaction' : 'Add transaction'}
        centered
      >
        <Stack gap="md">
          <Paper p="sm" radius="lg" withBorder>
            <Grid align="end">
              <Grid.Col span={5}>
                <DateInput
                  label="Date"
                  size="sm"
                  value={transactionForm.date}
                  onChange={(value) =>
                    setTransactionForm({
                      ...transactionForm,
                      date: typeof value === 'string' ? new Date(value) : value || new Date(),
                    })
                  }
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <NumberInput
                  label="Payment"
                  size="sm"
                  value={transactionForm.payment}
                  onChange={(value) =>
                    setTransactionForm({ ...transactionForm, payment: Number(value) || 0 })
                  }
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <Text size="sm" c="dimmed" fw={600}>
                  Quick total
                </Text>
                <Title order={3}>{formatCurrency(transactionForm.payment)}</Title>
              </Grid.Col>
            </Grid>
          </Paper>
          <TextInput
            label="Remarks"
            size="sm"
            value={transactionForm.remarks}
            onChange={(event) =>
              setTransactionForm({ ...transactionForm, remarks: event.currentTarget.value })
            }
          />
          <div>
            <Text size="sm" fw={500} mb={6}>
              Method
            </Text>
            <SegmentedControl
              fullWidth
              data={[
                { label: 'Cash', value: 'cash' },
                { label: 'Bank', value: 'bank_transfer' },
                { label: 'Card', value: 'card' },
                { label: 'Wallet', value: 'mobile_wallet' },
              ]}
              value={transactionForm.method}
              onChange={(value) =>
                setTransactionForm({ ...transactionForm, method: value || 'cash' })
              }
            />
          </div>
          <Button onClick={() => void submitTransaction()}>
            {editingTransaction ? 'Update transaction' : 'Save transaction'}
          </Button>
        </Stack>
      </Modal>
    </Stack>
  );
}
