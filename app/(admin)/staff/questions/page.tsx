import type { Metadata } from 'next';
import { Suspense } from 'react';

import { loadStaffQuestionTaxonomy } from '@/server/questions/staff-taxonomy';
import { StaffQuestionBankScreen } from '@/components/staff-questions/question-bank-screen';
import { QuestionListSkeleton } from '@/components/staff-questions/skeletons';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Question Bank',
};

/**
 * Staff question bank — list route.
 *
 * The server component does exactly two things: load the reference-data
 * dictionary (fail-soft; the bank still renders without it) and hand it to
 * the client screen, which talks to the existing staff read API
 * (/api/v1/staff/questions) for the questions themselves. Prisma never
 * touches the browser; the reference dictionary never leaves the server
 * bundle except as plain id → label records.
 */
export default async function StaffQuestionBankPage() {
  const taxonomy = await loadStaffQuestionTaxonomy();

  return (
    <Suspense fallback={<QuestionListSkeleton count={5} />}>
      <StaffQuestionBankScreen taxonomy={taxonomy} />
    </Suspense>
  );
}
