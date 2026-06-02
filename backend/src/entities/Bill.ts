import { BillItem } from './BillItem';
import { BillTemplate } from './BillTemplate';
import { User } from './User';
import { decimalTransformer } from '../utils/columnTransformers';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('bills')
export class Bill {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @ManyToOne(() => User, (user) => user.bills, {
    onDelete: 'CASCADE',
  })
  user!: User;

  @Column({ type: 'uuid', nullable: true })
  templateId?: string | null;

  @ManyToOne(() => BillTemplate, (template) => template.bills, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  template?: BillTemplate | null;

  @Column({ type: 'timestamptz' })
  date!: Date;

  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, transformer: decimalTransformer })
  total!: number;

  @OneToMany(() => BillItem, (item) => item.bill, { cascade: true, eager: true })
  items!: BillItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
