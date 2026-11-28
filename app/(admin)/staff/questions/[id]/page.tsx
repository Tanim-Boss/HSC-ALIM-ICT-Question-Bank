import type { Metadata } from 'next';
import { Suspense } from 'react';

import { loadStaffQuestionTaxonomy } from '@/server/questions/staff-taxonomy';
import { StaffQuestionDetailScreen } from '@/components/staff-questions/question-detail-screen';
import { QuestionDetailSkeleton } from '@/components/staff-questions/skeletons';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Question',
};

/**
 * Staff question detail — `/staff/questions/[id]`.
 *
 * `id` is a resource locator, never a credential: the client screen fetches
 * the question through the staff read API, which re-resolves the actor and
 * enforces `question.read_staff` before returning anything. An unauthorized
 * caller gets 401/403 from the API and an informational panel here.
 */
export default async function StaffQuestionDetailPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const taxonomy = await loadStaffQuestionTaxonomy();

  return (
    <Suspense fallback={<QuestionDetailSkeleton />}>
      <StaffQuestionDetailScreen questionId={id} taxonomy={taxonomy} />
    </Suspense>
  );
}
