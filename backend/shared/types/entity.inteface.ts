import { Response } from './response.type.js';

export interface IEntity {
  validate(): Response<void>;
}
