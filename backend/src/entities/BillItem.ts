import { LineItemType } from '../types';
import { decimalTransformer } from '../utils/columnTransformers';
import { Bill } from './Bill';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bill_items')
export class BillItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  billId!: string;

  @ManyToOne(() => Bill, (bill) => bill.items, { onDelete: 'CASCADE' })
  bill!: Bill;

  @Column()
  title!: string;

  @Column({ type: 'enum', enum: ['add', 'subtract', 'discount'] })
  type!: LineItemType;

  @Column({ type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  amount!: number;

  @Column({ type: 'integer', default: 1 })
  quantity!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, transformer: decimalTransformer })
  subtotal!: number;

  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;
}
