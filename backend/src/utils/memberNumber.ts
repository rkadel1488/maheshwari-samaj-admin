import { prisma } from './prisma';

export async function generateMemberNumber(): Promise<string> {
  const lastMember = await prisma.member.findFirst({
    where: { memberNumber: { startsWith: 'MSB-' } },
    orderBy: { memberNumber: 'desc' },
  });

  if (!lastMember?.memberNumber) return 'MSB-001';

  const num = parseInt(lastMember.memberNumber.replace('MSB-', ''), 10);
  return `MSB-${String(num + 1).padStart(3, '0')}`;
}
