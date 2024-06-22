import { DrawSource } from '../round-service-v2';
import { RoundRouteDomain } from './round-route';

export interface DrawRouteDomain extends RoundRouteDomain {
  source: DrawSource;
}