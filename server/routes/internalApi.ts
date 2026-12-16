import { Router } from 'express';
import { requireCronSecret } from '../auth.ts';
import { handleRepositoryError, publishDueScheduledItems } from '../repositories/contentRepository.ts';

export const internalApiRouter = Router();

internalApiRouter.post('/publish-scheduled', requireCronSecret, async (_req, res) => {
  try {
    const publishedSlugs = await publishDueScheduledItems();
    res.json({
      data: {
        publishedCount: publishedSlugs.length,
        publishedSlugs,
      },
    });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});
