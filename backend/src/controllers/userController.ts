import { Request, Response } from 'express';

import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';

const userRepository = () => AppDataSource.getRepository(User);

export const createUser = async (
  request: Request<Record<string, never>, unknown, Partial<User>>,
  response: Response,
) => {
  const user = userRepository().create(request.body);
  const savedUser = await userRepository().save(user);
  response.status(201).json(savedUser);
};

export const updateUser = async (
  request: Request<{ id: string }, unknown, Partial<User>>,
  response: Response,
) => {
  const repository = userRepository();
  const user = await repository.findOneBy({ id: request.params.id });

  if (!user) {
    return response.status(404).json({ message: 'User not found' });
  }

  repository.merge(user, request.body);
  const savedUser = await repository.save(user);
  return response.json(savedUser);
};

export const deleteUser = async (request: Request<{ id: string }>, response: Response) => {
  const repository = userRepository();
  const user = await repository.findOneBy({ id: request.params.id });

  if (!user) {
    return response.status(404).json({ message: 'User not found' });
  }

  await repository.remove(user);
  return response.status(204).send();
};
