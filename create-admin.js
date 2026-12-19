const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const churchId = 'FT0772NG';
  const password = 'admin123';

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { churchId },
    update: {
      passwordHash: hashedPassword,
      role: 'ADMIN',
      email: 'admin@yourchurch.com',
      fullName: 'System Administrator',
    },
    create: {
      churchId,
      email: 'admin@yourchurch.com',
      fullName: 'System Administrator',
      passwordHash: hashedPassword,
      role: 'ADMIN',
    },
  });

  console.log('✅ Admin ready:');
  console.log('   Church ID:', admin.churchId);
  console.log('   Password :', password);
  console.log('   Role     :', admin.role);
  console.log('   Email    :', admin.email);
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());