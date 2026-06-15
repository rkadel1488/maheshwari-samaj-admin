import { PrismaClient, Role, MembershipType, BloodGroup } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Super Admin
  const hashedPassword = await bcrypt.hash('Admin@1234', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@maheshwarisamaj.org.np' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@maheshwarisamaj.org.np',
      phone: '9800000000',
      password: hashedPassword,
      role: Role.SUPER_ADMIN,
    },
  });
  console.log('✅ Super admin created:', admin.email);

  // Committee Admin
  const committeeAdmin = await prisma.user.upsert({
    where: { email: 'committee@maheshwarisamaj.org.np' },
    update: {},
    create: {
      name: 'Committee Admin',
      email: 'committee@maheshwarisamaj.org.np',
      phone: '9800000001',
      password: hashedPassword,
      role: Role.COMMITTEE_ADMIN,
    },
  });
  console.log('✅ Committee admin created:', committeeAdmin.email);

  // Sample Members
  const members = await Promise.all([
    prisma.member.upsert({
      where: { memberNumber: 'MSB-001' },
      update: {},
      create: {
        memberNumber: 'MSB-001',
        name: 'Rajesh Kumar Maheshwari',
        phone: '9812345678',
        email: 'rajesh@example.com',
        address: 'Biratnagar-10',
        ward: 'Ward 10',
        membershipType: MembershipType.LIFE,
        gotra: 'Kashyap',
        occupation: 'Business',
        spouseName: 'Sunita Maheshwari',
      },
    }),
    prisma.member.upsert({
      where: { memberNumber: 'MSB-002' },
      update: {},
      create: {
        memberNumber: 'MSB-002',
        name: 'Suresh Agarwal',
        phone: '9823456789',
        email: 'suresh@example.com',
        address: 'Biratnagar-5',
        ward: 'Ward 5',
        membershipType: MembershipType.ORDINARY,
        gotra: 'Garg',
        occupation: 'Doctor',
      },
    }),
    prisma.member.upsert({
      where: { memberNumber: 'MSB-003' },
      update: {},
      create: {
        memberNumber: 'MSB-003',
        name: 'Ramesh Somani',
        phone: '9834567890',
        address: 'Biratnagar-3',
        ward: 'Ward 3',
        membershipType: MembershipType.PATRON,
        gotra: 'Somani',
        occupation: 'Engineer',
      },
    }),
  ]);
  console.log(`✅ ${members.length} sample members created`);

  // Blood Donors
  await prisma.bloodDonor.upsert({
    where: { memberId: members[0].id },
    update: {},
    create: {
      memberId: members[0].id,
      bloodGroup: BloodGroup.B_POSITIVE,
      isAvailable: true,
    },
  });
  await prisma.bloodDonor.upsert({
    where: { memberId: members[1].id },
    update: {},
    create: {
      memberId: members[1].id,
      bloodGroup: BloodGroup.O_POSITIVE,
      isAvailable: true,
    },
  });
  console.log('✅ Blood donors seeded');

  // Sample Event
  await prisma.event.create({
    data: {
      title: 'Maheshwari Mahotsav 2082',
      description: 'Annual cultural celebration of the Maheshwari community.',
      date: new Date('2082-05-15T10:00:00Z'),
      venue: 'Maheshwari Bhawan, Biratnagar',
      time: '10:00 AM',
      category: 'Cultural',
    },
  });
  console.log('✅ Sample event seeded');

  // Sample Announcement
  await prisma.communityPost.create({
    data: {
      title: 'Welcome to Maheshwari Samaj Biratnagar Digital Platform',
      content: 'We are pleased to launch our new community management platform. Members can now register, update blood donor availability, and stay connected with all samaj activities.',
      type: 'ANNOUNCEMENT',
      status: 'PUBLISHED',
      publishedAt: new Date(),
    },
  });
  console.log('✅ Sample announcement seeded');

  console.log('\n🎉 Database seeded successfully!');
  console.log('\nAdmin credentials:');
  console.log('  Email: admin@maheshwarisamaj.org.np');
  console.log('  Password: Admin@1234');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
