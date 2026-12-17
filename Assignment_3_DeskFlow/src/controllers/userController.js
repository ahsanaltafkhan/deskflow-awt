import * as v from '../validators.js';
import * as users from '../services/userService.js';

export const create = async (req, res) => res.status(201).json(await users.create(v.createUser.parse(req.body)));
export const list = async (req, res) => res.json(await users.list(v.pageQuery.parse(req.query)));
export const get = async (req, res) => res.json(await users.getOne(req.params.id));
export const update = async (req, res) => res.json(await users.update(req.params.id, v.updateUser.parse(req.body)));
export const remove = async (req, res) => {
  await users.remove(req.params.id);
  res.sendStatus(204);
};
