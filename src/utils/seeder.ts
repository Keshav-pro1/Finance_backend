import { User, Role, Status } from '../models/User';
import { Record, RecordType } from '../models/Record';

export const seedAdminUser = async () => {
  const adminEmail = 'admin@finance.local';
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    const admin = await User.create({
      name: 'System Admin',
      email: adminEmail,
      password: 'password123',
      role: Role.ADMIN,
      status: Status.ACTIVE,
    });
    console.log(`Default admin created: ${adminEmail} / password123`);

    // Seed some initial records
    await seedRecords(admin.id);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }
};

const seedRecords = async (adminId: string) => {
  const count = await Record.countDocuments();
  if (count === 0) {
    await Record.insertMany([
      {
        amount: 5000,
        type: RecordType.INCOME,
        category: 'Salary',
        date: new Date(new Date().setMonth(new Date().getMonth() - 1)), // last month
        notes: 'Monthly salary',
        createdBy: adminId,
      },
      {
        amount: 1500,
        type: RecordType.EXPENSE,
        category: 'Rent',
        date: new Date(),
        notes: 'Office rent',
        createdBy: adminId,
      },
      {
        amount: 200,
        type: RecordType.EXPENSE,
        category: 'Utilities',
        date: new Date(),
        notes: 'Electric bill',
        createdBy: adminId,
      },
      {
        amount: 1000,
        type: RecordType.INCOME,
        category: 'Freelance',
        date: new Date(),
        notes: 'Consulting gig',
        createdBy: adminId,
      },
    ]);
    
  }
};
