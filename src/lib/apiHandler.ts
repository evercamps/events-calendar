import type { NextFunction, Request, Response } from 'express';
import { error, translate } from '../core.js';
import { InputError } from './inputError.js';

// Answers { data } or { error: { status, message } }. Only the message of an
// InputError is meant for the person; anything else is logged. `next` is
// never called, because the response is already sent.
export function apiHandler(work: (request: Request) => Promise<unknown>) {
  return async (request: Request, response: Response, _next: NextFunction): Promise<void> => {
    try {
      const data = await work(request);
      response.status(200).json({ data: data ?? {} });
    } catch (e) {
      const known = e instanceof InputError;
      if (!known) error(e);
      const status = known ? e.status : 500;
      const message = known ? e.message : translate('Something went wrong. Please try again later.');
      response.status(status).json({ error: { status, message } });
    }
  };
}
