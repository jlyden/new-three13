export interface HandDomainV2 {
  roundId: number;
  userId: number;
  cardIds: number[];
  // TODO: mysql -> req'd
  updatedAt?: number;
}