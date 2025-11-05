<<<<<<< HEAD
# SlotSwapper
=======
# SlotSwapper

Peer-to-peer time-slot swapping app. Users create calendar events, mark selected events as SWAPPABLE, discover others' swappable slots in a marketplace, and negotiate swaps. Swap acceptance automatically transfers event ownership and sets both to BUSY.

## Tech Stack
- Backend: Node.js, Express, JWT, MongoDB (Mongoose)
- Frontend: React (Vite), React Router, Context API, Axios
- Database: MongoDB

## Project Structure

```
backend/
  package.json
  src/
    app.js
    server.js
    middleware/
      auth.js
    models/
      User.js
      Event.js
      SwapRequest.js
    routes/
      auth.routes.js
      events.routes.js
      swap.routes.js
    seed/
      seed.js
    utils/
      db.js

frontend/
  package.json
  index.html
  vite.config.js
  src/
    main.jsx
    App.jsx
    api/
      client.js
    context/
      AuthContext.jsx
    pages/
      Login.jsx
      Signup.jsx
      Dashboard.jsx
      Marketplace.jsx
      Requests.jsx
```

## Environment Variables
Create `backend/.env` with:

```
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/slotswapper
JWT_SECRET=please_change_me
```

Optionally, create `frontend/.env` for a custom API URL:

```
VITE_API_URL=http://localhost:4000
```

## Local Setup
1. Prereqs: Node 18+, MongoDB running locally
2. Backend
   - cd backend
   - npm install
   - Create `.env` per above
   - Seed sample data: `npm run seed`
   - Start API: `npm run dev` (http://localhost:4000)
3. Frontend
   - cd frontend
   - npm install
   - npm run dev (http://localhost:5173)

Login with seeded users: `alice@example.com`, `bob@example.com`, `carol@example.com` and password `password123`.

## API Endpoints

- POST `/auth/signup`
  - body: `{ name, email, password }`
  - returns: `{ token, user }`

- POST `/auth/login`
  - body: `{ email, password }`
  - returns: `{ token, user }`

- GET `/events` (auth)
  - returns: current user's events

- POST `/events` (auth)
  - body: `{ title, startTime, endTime, status? }`

- PATCH `/events/:id` (auth)
  - body: partial update, e.g. `{ status: 'SWAPPABLE' }`

- GET `/events/swappable-slots` (auth)
  - returns: all `SWAPPABLE` events not owned by requester

- POST `/swap-request` (auth)
  - body: `{ mySlotId, theirSlotId }`
  - locks both events to `SWAP_PENDING` and creates a `SwapRequest`

- POST `/swap-response/:id` (auth)
  - body: `{ action: 'ACCEPT' | 'REJECT' }`
  - Accept: swap event ownership and set both to `BUSY`
  - Reject: set both back to `SWAPPABLE`

- GET `/requests` (auth)
  - helper endpoint to fetch `{ incoming, outgoing }` pending requests

### Validation Rules
- Both slots must exist
- Your slot must be owned by you
- Their slot must not be owned by you
- Both slots must be `SWAPPABLE` to initiate a swap
- Only the `responderId` can accept or reject the swap

## Example API Usage (cURL)

```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:4000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@example.com","password":"password123"}' | jq -r .token)

# My events
curl -s http://localhost:4000/events -H "Authorization: Bearer $TOKEN" | jq

# Mark event as SWAPPABLE
curl -s -X PATCH http://localhost:4000/events/<myEventId> \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status":"SWAPPABLE"}' | jq

# Marketplace
curl -s http://localhost:4000/events/swappable-slots -H "Authorization: Bearer $TOKEN" | jq

# Request swap
curl -s -X POST http://localhost:4000/swap-request \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"mySlotId":"<mine>","theirSlotId":"<theirs>"}' | jq

# Incoming/Outgoing requests
curl -s http://localhost:4000/requests -H "Authorization: Bearer $TOKEN" | jq

# Respond to swap (as responder)
curl -s -X POST http://localhost:4000/swap-response/<swapId> \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"action":"ACCEPT"}' | jq
```

## Frontend UI
Simple, clean layout:
- Login, Signup pages
- Dashboard (My Events): create events, mark as SWAPPABLE
- Marketplace: see others' swappable slots, request swap using one of your swappable slots
- Requests: incoming (accept/reject) and outgoing (status)

State refresh occurs after create/mark/request/respond to reflect latest statuses.

## Notes on Design
- Transactional swap logic uses MongoDB sessions to ensure slot locking and atomic ownership transfer.
- JWT protects private routes; Bearer token is attached via Axios interceptor.
- Minimal schemas and indexes to keep marketplace fast and coherent.

## Running Tests Manually
- Hit `/health` to verify API is up.
- Use seeded accounts to simulate full swap flow in UI.

---

Built as a production-grade internship assignment: clean architecture, clear separation of concerns, and end-to-end functionality.


>>>>>>> dc1f63d (feat: initial SlotSwapper full-stack app)
