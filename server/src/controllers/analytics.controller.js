import { asyncHandler } from '../utils/asyncHandler.js';
import { findAccessibleParty, buildPartySnapshot } from '../services/party.service.js';
import { buildPartyAnalytics, buildUserOverview } from '../services/analytics.service.js';

/** GET /api/parties/:partyId/analytics */
export const getPartyAnalytics = asyncHandler(async (req, res) => {
  const party = await findAccessibleParty(req.params.partyId, req.user._id);
  const snapshot = await buildPartySnapshot(party);

  const analytics = buildPartyAnalytics({
    party,
    participants: snapshot.participants,
    expenses: snapshot.expenses,
    settlements: snapshot.settlements,
  });

  delete analytics._participantById;

  res.json({ success: true, data: analytics });
});

/** GET /api/analytics/overview */
export const getUserOverviewController = asyncHandler(async (req, res) => {
  const overview = await buildUserOverview(req.user._id);
  res.json({ success: true, data: overview });
});
