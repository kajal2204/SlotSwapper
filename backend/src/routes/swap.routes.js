import { Router } from 'express';
import mongoose from 'mongoose';
import { authRequired } from '../middleware/auth.js';
import { Event, EVENT_STATUS } from '../models/Event.js';
import { SwapRequest, SWAP_STATUS } from '../models/SwapRequest.js';

const router = Router();

router.use(authRequired);

// POST /swap-request { mySlotId, theirSlotId }
router.post('/swap-request', async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { mySlotId, theirSlotId } = req.body;
    if (!mySlotId || !theirSlotId) return res.status(400).json({ error: 'Missing slot ids' });

    const myEvent = await Event.findOne({ _id: mySlotId, userId: req.user.id }).session(session);
    if (!myEvent) throw Object.assign(new Error('My event not found or not owned by me'), { status: 404 });
    if (myEvent.status !== EVENT_STATUS.SWAPPABLE) throw Object.assign(new Error('My event not swappable'), { status: 400 });

    const theirEvent = await Event.findById(theirSlotId).session(session);
    if (!theirEvent) throw Object.assign(new Error('Their event not found'), { status: 404 });
    if (theirEvent.userId.toString() === req.user.id) throw Object.assign(new Error('Cannot swap with yourself'), { status: 400 });
    if (theirEvent.status !== EVENT_STATUS.SWAPPABLE) throw Object.assign(new Error('Their event not swappable'), { status: 400 });

    // lock both slots
    myEvent.status = EVENT_STATUS.SWAP_PENDING;
    theirEvent.status = EVENT_STATUS.SWAP_PENDING;
    await myEvent.save({ session });
    await theirEvent.save({ session });

    const swap = await SwapRequest.create([
      {
        requesterId: req.user.id,
        responderId: theirEvent.userId,
        requesterEventId: myEvent._id,
        responderEventId: theirEvent._id,
        status: SWAP_STATUS.PENDING
      }
    ], { session });

    await session.commitTransaction();
    res.status(201).json(swap[0]);
  } catch (e) {
    await session.abortTransaction();
    next(e);
  } finally {
    session.endSession();
  }
});

// POST /swap-response/:id { action: 'ACCEPT' | 'REJECT' }
router.post('/swap-response/:id', async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const id = req.params.id;
    const { action } = req.body;
    const swap = await SwapRequest.findById(id).session(session);
    if (!swap) return res.status(404).json({ error: 'Swap not found' });
    if (swap.responderId.toString() !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    if (swap.status !== SWAP_STATUS.PENDING) return res.status(400).json({ error: 'Swap not pending' });

    const reqEvent = await Event.findById(swap.requesterEventId).session(session);
    const resEvent = await Event.findById(swap.responderEventId).session(session);
    if (!reqEvent || !resEvent) throw Object.assign(new Error('Events missing'), { status: 404 });

    if (action === 'REJECT') {
      // revert both to SWAPPABLE
      reqEvent.status = EVENT_STATUS.SWAPPABLE;
      resEvent.status = EVENT_STATUS.SWAPPABLE;
      await reqEvent.save({ session });
      await resEvent.save({ session });
      swap.status = SWAP_STATUS.REJECTED;
      await swap.save({ session });
      await session.commitTransaction();
      return res.json({ ok: true, swap });
    }

    if (action === 'ACCEPT') {
      // swap ownership and set BUSY
      const requesterId = reqEvent.userId;
      const responderId = resEvent.userId;
      reqEvent.userId = responderId;
      resEvent.userId = requesterId;
      reqEvent.status = EVENT_STATUS.BUSY;
      resEvent.status = EVENT_STATUS.BUSY;
      await reqEvent.save({ session });
      await resEvent.save({ session });
      swap.status = SWAP_STATUS.ACCEPTED;
      await swap.save({ session });
      await session.commitTransaction();
      return res.json({ ok: true, swap });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (e) {
    await session.abortTransaction();
    next(e);
  } finally {
    session.endSession();
  }
});

// GET incoming/outgoing requests (simple helper for UI)
router.get('/requests', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [incoming, outgoing] = await Promise.all([
      SwapRequest.find({ responderId: userId, status: SWAP_STATUS.PENDING }).sort({ createdAt: -1 }),
      SwapRequest.find({ requesterId: userId, status: SWAP_STATUS.PENDING }).sort({ createdAt: -1 })
    ]);
    res.json({ incoming, outgoing });
  } catch (e) { next(e); }
});

export default router;


