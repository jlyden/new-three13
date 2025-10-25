// Users
const user1 = 'alice';
const user2 = 'bob';
const user3 = 'carol';
const user4 = 'dennis';

export const threePlayerList = [ user1, user2, user3 ];
export const fourPlayerList = threePlayerList.concat([user4]);

// Guids
export const missingGameId = '82a4af67-cbff-41a2-976f-792b22a5ba55';

export const startingPlayerListThreeUsers = {
  0: { userId: 1, gameScore: 0 },
  1: { userId: 2, gameScore: 0 },
  2: { userId: 3, gameScore: 0 },
};