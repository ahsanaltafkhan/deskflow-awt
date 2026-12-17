import * as v from '../validators.js';
import * as auth from '../services/authService.js';

export const login = async (req, res) => res.json(await auth.login(v.login.parse(req.body)));
export const refresh = async (req, res) => res.json(await auth.refresh(v.refreshToken.parse(req.body).refreshToken));
export const me = async (req, res) => res.json(await auth.me(req.user.id));
export const logout = async (req, res) => {
  await auth.logout(v.refreshToken.parse(req.body).refreshToken);
  res.sendStatus(204);
};
