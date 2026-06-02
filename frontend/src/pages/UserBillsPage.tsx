import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Divider,
  Grid,
  Group,
  Modal,
  NumberInput,
  Paper,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import { IconEye, IconX } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

import { billingApi, type BillInput } from '../api/billing';
import type { Bill, BillTemplate, LineItemType, User } from '../types/models';
import { formatCurrency } from '../utils/format';

interface OutletContext {
  user: User;
  refreshUser: () => Promise<void>;
}

interface ItemFormState {
  title: string;
  type: LineItemType;
  amount: number;
  quantity: number;
}

const blankItem = (): ItemFormState => ({
  title: '',
  type: 'add',
  amount: 0,
  quantity: 1,
});

const emptyBillForm = () => ({
  date: new Date(),
  notes: '',
  templateId: '',
  items: [blankItem()],
});

export function UserBillsPage() {
  const { user, refreshUser } = useOutletContext<OutletContext>();
  const [templates, setTemplates] = useState<BillTemplate[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [viewingBill, setViewingBill] = useState<Bill | null>(null);
  const [billForm, setBillForm] = useState(emptyBillForm());

  const showSuccess = (message: string) => notifications.show({ color: 'teal', message });

  useEffect(() => {
    const loadTemplates = async () => {
      const dashboard = await billingApi.getDashboard();
      setTemplates(dashboard.templates);
    };

    void loadTemplates();
  }, []);

  const closeModal = () => {
    setModalOpen(false);
    setEditingBill(null);
    setBillForm(emptyBillForm());
  };

  const closeViewModal = () => {
    setViewModalOpen(false);
    setViewingBill(null);
  };

  const templatesById = new Map(templates.map((template) => [template.id, template]));

  const submitBill = async () => {
    const payload: BillInput = {
      date: billForm.date.toISOString(),
      notes: billForm.notes,
      templateId: billForm.templateId || undefined,
      items: billForm.items.map((item, index) => ({ ...item, sortOrder: index })),
    };

    if (editingBill) {
      await billingApi.updateBill(editingBill.id, payload);
      showSuccess('Bill updated');
    } else {
      await billingApi.createBill(user.id, payload);
      showSuccess('Bill created');
    }

    closeModal();
    await refreshUser();
  };

  const removeBill = async (billId: string) => {
    await billingApi.deleteBill(billId);
    showSuccess('Bill removed');
    await refreshUser();
  };

  const startEditBill = (bill: Bill) => {
    setEditingBill(bill);
    setBillForm({
      date: new Date(bill.date),
      notes: bill.notes ?? '',
      templateId: bill.templateId ?? '',
      items: bill.items.map((item) => ({
        title: item.title,
        type: item.type,
        amount: Number(item.amount),
        quantity: item.quantity,
      })),
    });
    setModalOpen(true);
  };

  const startViewBill = (bill: Bill) => {
    setViewingBill(bill);
    setViewModalOpen(true);
  };

  const updateItem = (index: number, field: keyof ItemFormState, value: string | number) => {
    const items = [...billForm.items];
    items[index] = { ...items[index], [field]: value } as ItemFormState;
    setBillForm({ ...billForm, items });
  };

  const removeItem = (index: number) => {
    if (billForm.items.length === 1) {
      setBillForm({ ...billForm, items: [blankItem()] });
      return;
    }

    setBillForm({
      ...billForm,
      items: billForm.items.filter((_, itemIndex) => itemIndex !== index),
    });
  };

  const templateChoices = templates.map((template) => ({ value: template.id, label: template.name }));

  const applyTemplate = (templateId: string | null) => {
    if (!templateId) {
      setBillForm({ ...billForm, templateId: '', items: [blankItem()] });
      return;
    }

    const template = templatesById.get(templateId);
    if (!template) {
      setBillForm({ ...billForm, templateId });
      return;
    }

    setBillForm({
      ...billForm,
      templateId,
      items: template.items.map((item) => ({
        title: item.title,
        type: item.type,
        amount: Number(item.amount),
        quantity: item.quantity,
      })),
    });
  };

  const estimatedTotal = billForm.items.reduce((total, item) => {
    const lineValue = item.amount * item.quantity;
    if (item.type === 'add') return total + lineValue;
    if (item.type === 'subtract') return total - lineValue;
    return total - (total * item.amount) / 100;
  }, 0);

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <div>
          <Text fw={700} size="lg">
            Bills
          </Text>
          <Text c="dimmed" size="xs">
            Every bill for {user.fullName} lives here, including edit and remove actions.
          </Text>
        </div>
        <Button
          onClick={() => {
            setEditingBill(null);
            setBillForm(emptyBillForm());
            setModalOpen(true);
          }}
        >
          Create bill
        </Button>
      </Group>

      {user.bills.length === 0 ? (
        <Alert color="blue">No bills yet for this user.</Alert>
      ) : (
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Date</Table.Th>
              <Table.Th>Notes</Table.Th>
              <Table.Th>Template</Table.Th>
              <Table.Th>Total</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {user.bills.map((bill) => (
              <Table.Tr key={bill.id}>
                <Table.Td>{new Date(bill.date).toLocaleDateString()}</Table.Td>
                <Table.Td>{bill.notes || 'No notes'}</Table.Td>
                <Table.Td>{bill.template?.name || 'Custom bill'}</Table.Td>
                <Table.Td>{formatCurrency(bill.total)}</Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <Button variant="light" size="compact-sm" onClick={() => startViewBill(bill)}>
                      View
                    </Button>
                    <Button variant="subtle" size="compact-sm" onClick={() => startEditBill(bill)}>
                      Edit
                    </Button>
                    <Button color="red" variant="light" size="compact-sm" onClick={() => void removeBill(bill.id)}>
                      Delete
                    </Button>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      <Modal
        opened={modalOpen}
        onClose={closeModal}
        title={editingBill ? 'Edit bill' : 'Create bill'}
        size="lg"
        centered
      >
        <Stack gap="md">
          <Paper p="xs" radius="lg" withBorder>
            <Grid align="end">
              <Grid.Col span={4}>
                <DateInput
                  label="Date"
                  size="xs"
                  value={billForm.date}
                  onChange={(value) =>
                    setBillForm({
                      ...billForm,
                      date: typeof value === 'string' ? new Date(value) : value || new Date(),
                    })
                  }
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <Select
                  label="Template"
                  size="xs"
                  clearable
                  data={templateChoices}
                  value={billForm.templateId}
                  onChange={applyTemplate}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <Text size="xs" c="dimmed" fw={600}>
                  Estimated total
                </Text>
                <Text fw={700} size="xl">
                  {formatCurrency(Math.max(estimatedTotal, 0))}
                </Text>
              </Grid.Col>
            </Grid>
          </Paper>
          <Textarea
            label="Notes"
            minRows={2}
            value={billForm.notes}
            onChange={(event) => setBillForm({ ...billForm, notes: event.currentTarget.value })}
          />
          <Divider label="Items" />
          <Stack gap="sm">
            {billForm.items.map((item, index) => (
              <Paper key={`bill-item-${index}`} p="xs" radius="lg" withBorder>
                <Grid align="end">
                  <Grid.Col span={4}>
                    <TextInput
                      label="Title"
                      size="xs"
                      value={item.title}
                      onChange={(event) => updateItem(index, 'title', event.currentTarget.value)}
                    />
                  </Grid.Col>
                  <Grid.Col span={3}>
                    <Select
                      label="Type"
                      size="xs"
                      data={['add', 'subtract', 'discount']}
                      value={item.type}
                      onChange={(value) => updateItem(index, 'type', (value as LineItemType) || 'add')}
                    />
                  </Grid.Col>
                  <Grid.Col span={2}>
                    <NumberInput
                      label="Amount"
                      size="xs"
                      value={item.amount}
                      onChange={(value) => updateItem(index, 'amount', Number(value) || 0)}
                    />
                  </Grid.Col>
                  <Grid.Col span={2}>
                    <NumberInput
                      label="Qty"
                      size="xs"
                      min={1}
                      value={item.quantity}
                      onChange={(value) => updateItem(index, 'quantity', Number(value) || 1)}
                    />
                  </Grid.Col>
                  <Grid.Col span={1}>
                    <ActionIcon
                      color="red"
                      variant="light"
                      size="lg"
                      aria-label="Remove line"
                      onClick={() => removeItem(index)}
                    >
                      <IconX size={16} />
                    </ActionIcon>
                  </Grid.Col>
                </Grid>
              </Paper>
            ))}
            <Button variant="light" onClick={() => setBillForm({ ...billForm, items: [...billForm.items, blankItem()] })}>
              Add line
            </Button>
          </Stack>
          <Button onClick={() => void submitBill()}>{editingBill ? 'Update bill' : 'Save bill'}</Button>
        </Stack>
      </Modal>

      <Modal opened={viewModalOpen} onClose={closeViewModal} title="Bill details" size="lg" centered>
        {viewingBill ? (
          <Stack gap="md">
            <Group justify="space-between" align="start">
              <div>
                <Text fw={700}>Date</Text>
                <Text c="dimmed">{new Date(viewingBill.date).toLocaleDateString()}</Text>
              </div>
              <Badge color="orange" variant="light" size="lg">
                {formatCurrency(viewingBill.total)}
              </Badge>
            </Group>
            <Group gap="xl">
              <div>
                <Text fw={700}>Template</Text>
                <Text c="dimmed">{viewingBill.template?.name || 'Custom bill'}</Text>
              </div>
              <div>
                <Text fw={700}>Notes</Text>
                <Text c="dimmed">{viewingBill.notes || 'No notes'}</Text>
              </div>
            </Group>
            <Divider label="Line items" />
            <Stack gap="sm">
              {viewingBill.items.map((item) => (
                <Paper key={item.id} p="xs" radius="lg" withBorder>
                  <Group justify="space-between" align="start">
                    <div>
                      <Text fw={600}>{item.title}</Text>
                      <Text size="xs" c="dimmed">
                        {item.type} | {item.quantity} x {formatCurrency(Number(item.amount))}
                      </Text>
                    </div>
                    <Text fw={700}>{formatCurrency(Number(item.subtotal))}</Text>
                  </Group>
                </Paper>
              ))}
            </Stack>
            <Group justify="flex-end">
              <Button
                variant="light"
                leftSection={<IconEye size={16} />}
                onClick={() => {
                  closeViewModal();
                  startEditBill(viewingBill);
                }}
              >
                Edit bill
              </Button>
            </Group>
          </Stack>
        ) : null}
      </Modal>
    </Stack>
  );
}
