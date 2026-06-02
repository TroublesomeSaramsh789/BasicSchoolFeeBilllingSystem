import type { LineItemInput } from '../types';

const round = (value: number) => Number(value.toFixed(2));

export const calculateItemSubtotal = (item: LineItemInput, runningTotal: number) => {
  const quantity = item.quantity ?? 1;

  if (item.type === 'discount') {
    return round((runningTotal * item.amount) / 100);
  }

  return round(item.amount * quantity);
};

export const calculateBillTotal = (items: LineItemInput[]) => {
  let runningTotal = 0;

  const normalizedItems = items.map((item, index) => {
    const subtotal = calculateItemSubtotal(item, runningTotal);

    if (item.type === 'add') {
      runningTotal += subtotal;
    } else if (item.type === 'subtract') {
      runningTotal -= subtotal;
    } else {
      runningTotal -= subtotal;
    }

    return {
      ...item,
      quantity: item.quantity ?? 1,
      sortOrder: item.sortOrder ?? index,
      subtotal,
    };
  });

  return {
    items: normalizedItems,
    total: round(Math.max(runningTotal, 0)),
  };
};
