import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Divider,
  Grid,
  Group,
  Loader,
  Modal,
  NumberInput,
  Paper,
  ScrollArea,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconAlertCircle,
  IconFileInvoice,
  IconReceipt,
  IconTrash,
  IconUserPlus,
  IconVersions,
  IconX,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { billingApi, type TemplateInput, type UserInput } from '../api/billing';
import { SectionCard } from '../components/SectionCard';
import type { BillTemplate, DashboardResponse, LineItemType, User } from '../types/models';
import { formatCurrency } from '../utils/format';

interface ItemFormState {
  title: string;
  type: LineItemType;
  amount: number;
  quantity: number;
}

interface TemplateFormState {
  name: string;
  description: string;
  items: ItemFormState[];
}

const blankItem = (): ItemFormState => ({
  title: '',
  type: 'add',
  amount: 0,
  quantity: 1,
});

const emptyUserForm = (): UserInput => ({
  fullName: '',
  email: '',
  phone: '',
  address: '',
});

const emptyTemplateForm = (): TemplateFormState => ({
  name: '',
  description: '',
  items: [blankItem()],
});

export function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<BillTemplate | null>(null);
  const [userForm, setUserForm] = useState<UserInput>(emptyUserForm());
  const [templateForm, setTemplateForm] = useState<TemplateFormState>(emptyTemplateForm());

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const response = await billingApi.getDashboard();
      setData(response);
      setError(null);
    } catch {
      setError('Could not load billing data. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const showSuccess = (message: string) => notifications.show({ color: 'teal', message });

  const closeUserModal = () => {
    setEditingUser(null);
    setUserForm(emptyUserForm());
    setUserModalOpen(false);
  };

  const closeTemplateModal = () => {
    setEditingTemplate(null);
    setTemplateForm(emptyTemplateForm());
    setTemplateModalOpen(false);
  };

  const submitUser = async () => {
    if (editingUser) {
      await billingApi.updateUser(editingUser.id, userForm);
      showSuccess('User updated');
    } else {
      await billingApi.createUser(userForm);
      showSuccess('User created');
    }

    closeUserModal();
    await loadDashboard();
  };

  const submitTemplate = async () => {
    const payload: TemplateInput = {
      ...templateForm,
      items: templateForm.items.map((item, index) => ({ ...item, sortOrder: index })),
    };

    if (editingTemplate) {
      await billingApi.updateTemplate(editingTemplate.id, payload);
      showSuccess('Template updated');
    } else {
      await billingApi.createTemplate(payload);
      showSuccess('Template created');
    }

    closeTemplateModal();
    await loadDashboard();
  };

  const removeUser = async (id: string) => {
    await billingApi.deleteUser(id);
    showSuccess('User deleted');
    await loadDashboard();
  };

  const removeTemplate = async (id: string) => {
    await billingApi.deleteTemplate(id);
    showSuccess('Template deleted');
    await loadDashboard();
  };

  const startEditUser = (user: User) => {
    setEditingUser(user);
    setUserForm({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone ?? '',
      address: user.address ?? '',
    });
    setUserModalOpen(true);
  };

  const startEditTemplate = (template: BillTemplate) => {
    setEditingTemplate(template);
    setTemplateForm({
      name: template.name,
      description: template.description ?? '',
      items: template.items.map((item) => ({
        title: item.title,
        type: item.type,
        amount: Number(item.amount),
        quantity: item.quantity,
      })),
    });
    setTemplateModalOpen(true);
  };

  const updateTemplateItem = (index: number, field: keyof ItemFormState, value: string | number) => {
    const items = [...templateForm.items];
    items[index] = { ...items[index], [field]: value } as ItemFormState;
    setTemplateForm({ ...templateForm, items });
  };

  const removeTemplateItem = (index: number) => {
    if (templateForm.items.length === 1) {
      setTemplateForm({ ...templateForm, items: [blankItem()] });
      return;
    }

    setTemplateForm({
      ...templateForm,
      items: templateForm.items.filter((_, itemIndex) => itemIndex !== index),
    });
  };

  if (loading) {
    return (
      <Group justify="center" py={80}>
        <Loader size="lg" />
      </Group>
    );
  }

  if (error || !data) {
    return (
      <Alert color="red" icon={<IconAlertCircle size={16} />}>
        {error}
      </Alert>
    );
  }

  const summaryCards = [
    { label: 'Users', value: data.summary.users, icon: IconUserPlus, color: 'teal' },
    { label: 'Templates', value: data.summary.templates, icon: IconVersions, color: 'blue' },
    { label: 'Bills', value: data.summary.bills, icon: IconFileInvoice, color: 'orange' },
    { label: 'Outstanding', value: formatCurrency(data.summary.outstandingBalance), icon: IconReceipt, color: 'red' },
  ];

  return (
    <Stack gap="lg">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
        {summaryCards.map((card) => (
          <Paper key={card.label} p="lg" radius="xl" withBorder>
            <Group justify="space-between">
              <div>
                <Text size="sm" c="dimmed">
                  {card.label}
                </Text>
                <Title order={2}>{card.value}</Title>
              </div>
              <ThemeIcon size={52} radius="xl" color={card.color} variant="light">
                <card.icon size={24} />
              </ThemeIcon>
            </Group>
          </Paper>
        ))}
      </SimpleGrid>

      <Grid>
        <Grid.Col span={{ base: 12, xl: 5 }}>
          <SectionCard
            title="Users"
            description="Open a user detail page to manage bills and transactions."
            action={
              <Button
                onClick={() => {
                  setEditingUser(null);
                  setUserForm(emptyUserForm());
                  setUserModalOpen(true);
                }}
              >
                Add user
              </Button>
            }
          >
            <ScrollArea h={520}>
              <Stack gap="sm">
                {data.users.map((user) => {
                  const totalBilled = user.bills.reduce((sum, bill) => sum + bill.total, 0);
                  const totalPaid = user.transactions.reduce((sum, transaction) => sum + transaction.payment, 0);

                  return (
                    <Paper key={user.id} p="md" radius="lg" withBorder>
                      <Group justify="space-between" align="start">
                        <div>
                          <Text fw={700}>{user.fullName}</Text>
                          <Text size="sm" c="dimmed">
                            {user.email}
                          </Text>
                          <Text size="sm" c="dimmed">
                            Balance: {formatCurrency(totalBilled - totalPaid)}
                          </Text>
                        </div>
                        <Stack gap="xs" align="end">
                          <Button component={Link} to={`/users/${user.id}/bills`} size="compact-sm">
                            Details
                          </Button>
                          <Button variant="subtle" size="compact-sm" onClick={() => startEditUser(user)}>
                            Edit
                          </Button>
                          <ActionIcon color="red" variant="light" onClick={() => void removeUser(user.id)}>
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Stack>
                      </Group>
                    </Paper>
                  );
                })}
              </Stack>
            </ScrollArea>
          </SectionCard>
        </Grid.Col>

        <Grid.Col span={{ base: 12, xl: 7 }}>
          <SectionCard
            title="Templates"
            description="Reusable bill structures available across users."
            action={
              <Button
                onClick={() => {
                  setEditingTemplate(null);
                  setTemplateForm(emptyTemplateForm());
                  setTemplateModalOpen(true);
                }}
              >
                Add template
              </Button>
            }
          >
            <ScrollArea h={520}>
              <Stack gap="sm">
                {data.templates.map((template) => (
                  <Paper key={template.id} p="md" radius="lg" withBorder>
                    <Group justify="space-between" align="start">
                      <div>
                        <Text fw={700}>{template.name}</Text>
                        <Text size="sm" c="dimmed" mb="xs">
                          {template.description || 'No description'}
                        </Text>
                        <Group gap="xs">
                          {template.items.map((item) => (
                            <Badge key={item.id} variant="light">
                              {item.title} x{item.quantity}
                            </Badge>
                          ))}
                        </Group>
                      </div>
                      <Group gap="xs">
                        <Button variant="subtle" size="compact-sm" onClick={() => startEditTemplate(template)}>
                          Edit
                        </Button>
                        <ActionIcon
                          color="red"
                          variant="light"
                          onClick={() => void removeTemplate(template.id)}
                        >
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Group>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            </ScrollArea>
          </SectionCard>
        </Grid.Col>
      </Grid>

      <Modal opened={userModalOpen} onClose={closeUserModal} title={editingUser ? 'Edit user' : 'Create user'} centered>
        <Stack>
          <TextInput
            label="Full name"
            value={userForm.fullName}
            onChange={(event) => setUserForm({ ...userForm, fullName: event.currentTarget.value })}
          />
          <TextInput
            label="Email"
            value={userForm.email}
            onChange={(event) => setUserForm({ ...userForm, email: event.currentTarget.value })}
          />
          <TextInput
            label="Phone"
            value={userForm.phone}
            onChange={(event) => setUserForm({ ...userForm, phone: event.currentTarget.value })}
          />
          <Textarea
            label="Address"
            value={userForm.address}
            onChange={(event) => setUserForm({ ...userForm, address: event.currentTarget.value })}
          />
          <Button onClick={() => void submitUser()}>{editingUser ? 'Update user' : 'Save user'}</Button>
        </Stack>
      </Modal>

      <Modal
        opened={templateModalOpen}
        onClose={closeTemplateModal}
        title={editingTemplate ? 'Edit template' : 'Create template'}
        size="lg"
        centered
      >
        <Stack gap="md">
          <Grid>
            <Grid.Col span={7}>
              <TextInput
                label="Template name"
                value={templateForm.name}
                onChange={(event) => setTemplateForm({ ...templateForm, name: event.currentTarget.value })}
              />
            </Grid.Col>
            <Grid.Col span={5}>
              <Text size="sm" c="dimmed" pt={26}>
                Reusable structure for recurring billing lines.
              </Text>
            </Grid.Col>
          </Grid>
          <Textarea
            label="Description"
            minRows={2}
            value={templateForm.description}
            onChange={(event) =>
              setTemplateForm({ ...templateForm, description: event.currentTarget.value })
            }
          />
          <Divider label="Items" />
          <Stack gap="sm">
            {templateForm.items.map((item, index) => (
              <Paper key={`template-item-${index}`} p="sm" radius="lg" withBorder>
                <Grid align="end">
                  <Grid.Col span={4}>
                    <TextInput
                      label="Title"
                      size="sm"
                      value={item.title}
                      onChange={(event) => updateTemplateItem(index, 'title', event.currentTarget.value)}
                    />
                  </Grid.Col>
                  <Grid.Col span={3}>
                    <Select
                      label="Type"
                      size="sm"
                      data={['add', 'subtract', 'discount']}
                      value={item.type}
                      onChange={(value) => updateTemplateItem(index, 'type', (value as LineItemType) || 'add')}
                    />
                  </Grid.Col>
                  <Grid.Col span={2}>
                    <NumberInput
                      label="Amount"
                      size="sm"
                      value={item.amount}
                      onChange={(value) => updateTemplateItem(index, 'amount', Number(value) || 0)}
                    />
                  </Grid.Col>
                  <Grid.Col span={2}>
                    <NumberInput
                      label="Qty"
                      size="sm"
                      min={1}
                      value={item.quantity}
                      onChange={(value) => updateTemplateItem(index, 'quantity', Number(value) || 1)}
                    />
                  </Grid.Col>
                  <Grid.Col span={1}>
                    <ActionIcon
                      color="red"
                      variant="light"
                      size="lg"
                      aria-label="Remove line"
                      onClick={() => removeTemplateItem(index)}
                    >
                      <IconX size={16} />
                    </ActionIcon>
                  </Grid.Col>
                </Grid>
              </Paper>
            ))}
            <Button
              variant="light"
              onClick={() => setTemplateForm({ ...templateForm, items: [...templateForm.items, blankItem()] })}
            >
              Add line
            </Button>
          </Stack>
          <Button onClick={() => void submitTemplate()}>
            {editingTemplate ? 'Update template' : 'Save template'}
          </Button>
        </Stack>
      </Modal>
    </Stack>
  );
}
