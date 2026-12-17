import * as v from '../validators.js';
import * as tickets from '../services/ticketService.js';
import * as comments from '../services/commentService.js';
import * as audit from '../services/auditService.js';

export const list = async (req, res) => res.json(await tickets.list(req.user, v.ticketQuery.parse(req.query)));
export const create = async (req, res) =>
  res.status(201).json(await tickets.create(req.user, v.createTicket.parse(req.body)));
export const get = async (req, res) => res.json(await tickets.getDetail(req.user, req.params.id));
export const update = async (req, res) =>
  res.json(await tickets.update(req.user, req.params.id, v.updateTicket.parse(req.body)));
export const remove = async (req, res) => {
  await tickets.remove(req.user, req.params.id);
  res.sendStatus(204);
};
export const stats = async (req, res) => res.json(await tickets.stats(req.user));

export const listComments = async (req, res) => res.json(await comments.list(req.user, req.params.id));
export const addComment = async (req, res) =>
  res.status(201).json(await comments.add(req.user, req.params.id, v.createComment.parse(req.body)));

export const listAudit = async (req, res) => res.json(await audit.list(v.pageQuery.parse(req.query)));
