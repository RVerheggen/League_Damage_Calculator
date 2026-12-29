type ReviewedSourceLike = {
  review?: {
    sourceId?: string;
    sourceHash?: string;
    sourceHashes?: Record<string, string>;
    reviewedPatch?: string;
    validationNotes?: string[];
    components?: unknown[];
  };
};

export function validateReviewCatalog(
  sources: ReviewedSourceLike[],
  patch: string,
  expectedCount: number,
) {
  const errors: string[] = [];
  if (sources.length !== expectedCount) errors.push(`Expected ${expectedCount} reviewed champion sources but found ${sources.length}.`);
  const ids = new Set<string>();
  for (const source of sources) {
    const review = source.review;
    if (!review?.sourceId || !review.sourceHash || !Object.keys(review.sourceHashes ?? {}).length || !review.reviewedPatch || !review.validationNotes?.length || !review.components?.length) {
      errors.push("A champion source lacks complete review metadata.");
      continue;
    }
    if (ids.has(review.sourceId)) errors.push(`Duplicate champion review source ID: ${review.sourceId}.`);
    ids.add(review.sourceId);
    if (review.reviewedPatch !== patch) errors.push(`Champion review ${review.sourceId} was reviewed for ${review.reviewedPatch}, not ${patch}.`);
  }
  return { errors };
}
