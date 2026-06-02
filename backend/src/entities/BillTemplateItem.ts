import { BillTemplate } from './BillTemplate';
import { LineItemType } from '../types';
import { decimalTransformer } from '../utils/columnTransformers';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bill_template_items')
export class BillTemplateItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  templateId!: string;

  @ManyToOne(() => BillTemplate, (template) => template.items, { onDelete: 'CASCADE' })
  template!: BillTemplate;

  @Column()
  title!: string;

  @Column({ type: 'enum', enum: ['add', 'subtract', 'discount'] })
  type!: LineItemType;

  @Column({ type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  amount!: number;

  @Column({ type: 'integer', default: 1 })
  quantity!: number;

  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;
}
