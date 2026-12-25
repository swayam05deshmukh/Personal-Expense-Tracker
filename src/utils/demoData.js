import { toISODate } from './formatCurrency';

function buildDateInOffsetMonth(monthsAgo, desiredDay) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() - monthsAgo;
  const maxDayInMonth = new Date(year, month + 1, 0).getDate();
  const clampedDay = Math.min(desiredDay, maxDayInMonth);
  const target = new Date(year, month, clampedDay);

  // Never generate a future date inside the current month
  if (monthsAgo === 0 && target > now) {
    return toISODate(now);
  }
  return toISODate(target);
}

export function createDemoTransactions() {
  const now = new Date();
  const todayDay = now.getDate();

  return [
    // Current month transactions (realistic INR amounts)
    {
      id: 'demo-tx-1',
      title: 'Monthly Tech Salary',
      amount: 68000,
      type: 'income',
      category: 'Salary',
      date: buildDateInOffsetMonth(0, Math.min(1, todayDay)),
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'demo-tx-2',
      title: 'UI Freelance Project Milestone',
      amount: 16500,
      type: 'income',
      category: 'Freelancing',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(8, todayDay))),
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'demo-tx-3',
      title: 'Apartment Rent & Maintenance',
      amount: 13500,
      type: 'expense',
      category: 'Bills',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(3, todayDay))),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-4',
      title: 'Electricity & Fiber Broadband',
      amount: 2150,
      type: 'expense',
      category: 'Bills',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(6, todayDay))),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-5',
      title: 'BigBasket Weekly Groceries',
      amount: 3450,
      type: 'expense',
      category: 'Food',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(10, todayDay))),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-6',
      title: 'Swiggy Dinner & Coffee',
      amount: 1850,
      type: 'expense',
      category: 'Food',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(14, todayDay))),
      paymentMethod: 'Card',
    },
    {
      id: 'demo-tx-7',
      title: 'Metro Card & Uber Commutes',
      amount: 2300,
      type: 'expense',
      category: 'Transportation',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(12, todayDay))),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-8',
      title: 'Online System Design Course',
      amount: 4200,
      type: 'expense',
      category: 'Education',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(9, todayDay))),
      paymentMethod: 'Card',
    },
    {
      id: 'demo-tx-9',
      title: 'Winter Hoodie & Sneakers',
      amount: 5200,
      type: 'expense',
      category: 'Shopping',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(15, todayDay))),
      paymentMethod: 'Card',
    },
    {
      id: 'demo-tx-10',
      title: 'Pharmacy & Dental Checkup',
      amount: 1950,
      type: 'expense',
      category: 'Healthcare',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(11, todayDay))),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-11',
      title: 'Movie Night & Streaming Plan',
      amount: 1650,
      type: 'expense',
      category: 'Entertainment',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(13, todayDay))),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-12',
      title: 'Restaurant Lunch with Friends',
      amount: 1400,
      type: 'expense',
      category: 'Food',
      date: buildDateInOffsetMonth(0, Math.max(1, Math.min(16, todayDay))),
      paymentMethod: 'Cash',
    },

    // 1 month ago
    {
      id: 'demo-tx-13',
      title: 'Monthly Tech Salary',
      amount: 68000,
      type: 'income',
      category: 'Salary',
      date: buildDateInOffsetMonth(1, 1),
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'demo-tx-14',
      title: 'Merit Scholarship Stipend',
      amount: 10000,
      type: 'income',
      category: 'Scholarship',
      date: buildDateInOffsetMonth(1, 12),
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'demo-tx-15',
      title: 'Rent, Utilities & Mobile Bill',
      amount: 15800,
      type: 'expense',
      category: 'Bills',
      date: buildDateInOffsetMonth(1, 4),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-16',
      title: 'Groceries & Dining Out',
      amount: 6900,
      type: 'expense',
      category: 'Food',
      date: buildDateInOffsetMonth(1, 16),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-17',
      title: 'Mechanical Keyboard Purchase',
      amount: 4600,
      type: 'expense',
      category: 'Shopping',
      date: buildDateInOffsetMonth(1, 20),
      paymentMethod: 'Card',
    },
    {
      id: 'demo-tx-18',
      title: 'Fuel & Cab Rides',
      amount: 3100,
      type: 'expense',
      category: 'Transportation',
      date: buildDateInOffsetMonth(1, 23),
      paymentMethod: 'Card',
    },

    // 2 months ago
    {
      id: 'demo-tx-19',
      title: 'Monthly Tech Salary',
      amount: 65000,
      type: 'income',
      category: 'Salary',
      date: buildDateInOffsetMonth(2, 1),
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'demo-tx-20',
      title: 'Weekend Print Store Profit',
      amount: 9500,
      type: 'income',
      category: 'Business',
      date: buildDateInOffsetMonth(2, 18),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-21',
      title: 'Rent & Electricity Bill',
      amount: 15200,
      type: 'expense',
      category: 'Bills',
      date: buildDateInOffsetMonth(2, 5),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-22',
      title: 'Books & Certification Exam',
      amount: 5500,
      type: 'expense',
      category: 'Education',
      date: buildDateInOffsetMonth(2, 14),
      paymentMethod: 'Card',
    },
    {
      id: 'demo-tx-23',
      title: 'Concert Tickets & Dinner',
      amount: 3800,
      type: 'expense',
      category: 'Entertainment',
      date: buildDateInOffsetMonth(2, 22),
      paymentMethod: 'UPI',
    },

    // 3 months ago
    {
      id: 'demo-tx-24',
      title: 'Monthly Tech Salary',
      amount: 65000,
      type: 'income',
      category: 'Salary',
      date: buildDateInOffsetMonth(3, 1),
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'demo-tx-25',
      title: 'Rent & Broadband Renewal',
      amount: 14900,
      type: 'expense',
      category: 'Bills',
      date: buildDateInOffsetMonth(3, 4),
      paymentMethod: 'Bank Transfer',
    },
    {
      id: 'demo-tx-26',
      title: 'Supermarket & Food Delivery',
      amount: 7200,
      type: 'expense',
      category: 'Food',
      date: buildDateInOffsetMonth(3, 19),
      paymentMethod: 'UPI',
    },
    {
      id: 'demo-tx-27',
      title: 'Annual Health Checkup',
      amount: 4500,
      type: 'expense',
      category: 'Healthcare',
      date: buildDateInOffsetMonth(3, 25),
      paymentMethod: 'Card',
    },
  ];
}
