import { Request, Response } from 'express';

import { AppDataSource } from '../config/data-source';
import { BillTemplate } from '../entities/BillTemplate';
import type { LineItemInput } from '../types';

const templateRepository = () => AppDataSource.getRepository(BillTemplate);

interface TemplateBody {
  name?: string;
  description?: string;
  items?: LineItemInput[];
}

const mapItems = (items: LineItemInput[] = []) =>
  items.map((item, index) => ({
    title: item.title,
    type: item.type,
    amount: item.amount,
    quantity: item.quantity ?? 1,
    sortOrder: item.sortOrder ?? index,
  }));

export const createTemplate = async (
  request: Request<Record<string, never>, unknown, Required<Pick<TemplateBody, 'name'>> & TemplateBody>,
  response: Response,
) => {
  const template = templateRepository().create({
    name: request.body.name,
    description: request.body.description,
    items: mapItems(request.body.items),
  });

  const savedTemplate = await templateRepository().save(template);
  response.status(201).json(savedTemplate);
};

export const updateTemplate = async (
  request: Request<{ id: string }, unknown, TemplateBody>,
  response: Response,
) => {
  const repository = templateRepository();
  const template = await repository.findOne({
    where: { id: request.params.id },
    relations: { items: true },
  });

  if (!template) {
    return response.status(404).json({ message: 'Template not found' });
  }

  repository.merge(template, {
    name: request.body.name ?? template.name,
    description: request.body.description ?? template.description,
    items: request.body.items ? mapItems(request.body.items) : template.items,
  });

  const savedTemplate = await repository.save(template);
  return response.json(savedTemplate);
};

export const deleteTemplate = async (request: Request<{ id: string }>, response: Response) => {
  const repository = templateRepository();
  const template = await repository.findOneBy({ id: request.params.id });

  if (!template) {
    return response.status(404).json({ message: 'Template not found' });
  }

  await repository.remove(template);
  return response.status(204).send();
};
