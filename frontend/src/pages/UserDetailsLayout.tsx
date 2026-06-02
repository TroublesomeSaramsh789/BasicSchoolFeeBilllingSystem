import { Alert, Button, Grid, Group, Loader, Paper, Stack, Text, Title } from '@mantine/core';
import { IconAlertCircle, IconChevronLeft, IconCreditCard, IconReceipt2 } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useParams } from 'react-router-dom';

import { billingApi } from '../api/billing';
import type { User } from '../types/models';
import { formatCurrency } from '../utils/format';

export function UserDetailsLayout() {
  const { userId } = useParams();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      if (!userId) return;

      try {
        setLoading(true);
        const response = await billingApi.getUserBilling(userId);
        setUser(response);
        setError(null);
      } catch {
        setError('Could not load this user billing view.');
      } finally {
        setLoading(false);
      }
    };

    void loadUser();
  }, [userId]);

  if (loading) {
    return (
      <Group justify="center" py={80}>
        <Loader size="lg" />
      </Group>
    );
  }

  if (error || !user) {
    return (
      <Alert color="red" icon={<IconAlertCircle size={16} />}>
        {error}
      </Alert>
    );
  }

  const billed = user.bills.reduce((sum, bill) => sum + bill.total, 0);
  const paid = user.transactions.reduce((sum, transaction) => sum + transaction.payment, 0);

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="start">
        <div>
          <Button component={Link} to="/" variant="subtle" leftSection={<IconChevronLeft size={16} />}>
            Back to dashboard
          </Button>
          <Title order={1}>{user.fullName}</Title>
          <Text c="dimmed">{user.email}</Text>
          <Text c="dimmed">{user.phone || 'No phone number'}</Text>
        </div>
        <Button component={Link} to="/" variant="light" leftSection={<IconChevronLeft size={16} />}>
          Dashboard
        </Button>
      </Group>

      <Grid>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Paper radius="xl" p="lg" withBorder>
            <Text size="sm" c="dimmed">
              Billed
            </Text>
            <Title order={1}>{formatCurrency(billed)}</Title>
          </Paper>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Paper radius="xl" p="lg" withBorder>
            <Text size="sm" c="dimmed">
              Paid
            </Text>
            <Title order={1}>{formatCurrency(paid)}</Title>
          </Paper>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Paper radius="xl" p="lg" withBorder>
            <Text size="sm" c="dimmed">
              Balance
            </Text>
            <Title order={1}>{formatCurrency(billed - paid)}</Title>
          </Paper>
        </Grid.Col>
      </Grid>

      <Group>
        <Button
          component={Link}
          to={`/users/${user.id}/bills`}
          leftSection={<IconReceipt2 size={18} />}
          variant={location.pathname.endsWith('/bills') ? 'filled' : 'light'}
          size="md"
        >
          Bills
        </Button>
        <Button
          component={Link}
          to={`/users/${user.id}/transactions`}
          leftSection={<IconCreditCard size={18} />}
          variant={location.pathname.endsWith('/transactions') ? 'filled' : 'light'}
          size="md"
        >
          Transactions
        </Button>
      </Group>

      <Outlet context={{ user, refreshUser: async () => setUser(await billingApi.getUserBilling(user.id)) }} />
    </Stack>
  );
}
