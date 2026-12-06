import { asyncHandler } from '../utils/asyncHandler.js';
import { listUnreadUpdates, markUpdatesSeen } from '../utils/contentUpdates.js';

function userFor(audience, req) {
  return audience === 'educator' ? req.educator : req.user;
}

export function createContentUpdateHandlers(audience) {
  return {
    list: asyncHandler(async (req, res) => {
      const data = await listUnreadUpdates({ audience, user: userFor(audience, req) });
      res.status(200).json({ success: true, data });
    }),
    seen: asyncHandler(async (req, res) => {
      await markUpdatesSeen({
        audience,
        user: userFor(audience, req),
        body: req.body || {},
      });
      res.status(200).json({ success: true, message: 'Updates marked as read' });
    }),
  };
}
