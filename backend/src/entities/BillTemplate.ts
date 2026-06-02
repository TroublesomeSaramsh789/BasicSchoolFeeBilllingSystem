import { Bill } from './Bill';
import { BillTemplateItem } from './BillTemplateItem';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('bill_templates')
export class BillTemplate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @OneToMany(() => BillTemplateItem, (item) => item.template, {
    cascade: true,
    eager: true,
  })
  items!: BillTemplateItem[];

  @OneToMany(() => Bill, (bill) => bill.template)
  bills!: Bill[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
