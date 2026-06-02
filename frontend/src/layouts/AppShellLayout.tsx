import { AppShell, Box, Burger, Group, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet } from 'react-router-dom';

export function AppShellLayout() {
  const [opened, { toggle }] = useDisclosure();

  return (
    <AppShell
      header={{ height: 72 }}
      navbar={{ width: 260, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="lg" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <div>
              <Text fw={800} tt="uppercase" c="teal.7" size="xs">
                Billing System
              </Text>
              <Title order={3}>Accounts Workspace</Title>
            </div>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="lg">
        <Box>
          <Text fw={700}>Users First</Text>
          <Text size="sm" c="dimmed">
            Select a user, then manage that user's bills and transactions alongside reusable templates.
          </Text>
        </Box>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
