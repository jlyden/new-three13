# Schema

## Game Actions
### Login
Result: View list of Games with Round Numbers and current player up

### Create Game
- Need a way to select players to invite to game

### Select Game
Result: Current Hand in Current Round in Game
 - plus list of players/scores with current player highlighted

### Take Action in Round
#### Draw
#### Discard
#### Go Out

## Data Usage

### Background Data
Visible to user on gameplay screen
- Other players' names
- All players' scores for current game

### Gameplay Round Data
User needs to play
- User's hand for for current game/round
- Visible discard card (face up)
- Top card of deck (face down)

## Tables
### User
- id: number (tracking)
- name: string (visibility)
- emailAddress: string (login)
- createdAt: unix date

### User-Game
_for listing user's current games_
- userId: number
- gameId: number

### Game
- id: number (tracking)
- visibleId: string (nanoid, url)
- playerList { number: {userId: number, gameScore: number} } (visibility)
- currentRoundNumber: number (loading)
- active: bool
- createdAt: unix date
- updatedAt: unix date

### Round
- id: number (tracking)
- gameId: number (loading)
- roundNumber: number (loading/prepping/scoring)
- currentPlayerIndex: number
- deck: number[] (gameplay)
- visibleCardId (gameplay)
- createdAt: unix date
- updatedAt: unix date

### Player Hand
- roundId: string (tracking)
- userId: number (tracking)
- cardIds number[] (gameplay)
- updatedAt: number;

## Deck
_Only the front end needs to know about suits and such_
100 -> Clubs
200 -> Diamonds
300 -> Hearts
400 -> Spades
5000 -> Jokers

Card ids like so:
103 -> 3 of Clubs
104 -> 4 of Clubs
...
110 -> 10 of Clubs
111 -> Jack of Clubs
112 -> Queen of Clubs
113 -> King of Clubs

5001 -> first Joker
5002 -> second Joker