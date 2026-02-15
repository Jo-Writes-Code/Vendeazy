// Machine Images
export const machineImages = [
  'https://d64gsuwffb70l.cloudfront.net/6991cecfd4469f07f716de65_1771163474599_61142cff.png',
  'https://d64gsuwffb70l.cloudfront.net/6991cecfd4469f07f716de65_1771163478844_87e10f78.png',
  'https://d64gsuwffb70l.cloudfront.net/6991cecfd4469f07f716de65_1771163469352_0e7b14bb.jpg',
];

export const heroImage = 'https://d64gsuwffb70l.cloudfront.net/6991cecfd4469f07f716de65_1771163452940_a1a084ef.png';

// Types
export interface Machine {
  id: string;
  name: string;
  location: string;
  sublocation: string;
  installDate: string;
  monthlyRent: number;
  electricityCost: number;
  revenueTarget: number;
  currentRevenue: number;
  status: 'active' | 'maintenance' | 'offline';
  image: string;
  uptime: number;
  totalTransactions: number;
  lastRefill: string;
  lastService: string;
}

export interface Product {
  id: string;
  name: string;
  supplier: string;
  costPrice: number;
  sellingPrice: number;
  category: string;
  expiryDate: string;
}

export interface InventoryItem {
  machineId: string;
  product: Product;
  quantity: number;
  maxCapacity: number;
  reorderThreshold: number;
  lastRestocked: string;
  salesVelocity: number; // units per day
}

export interface Transaction {
  id: string;
  machineId: string;
  product: string;
  timestamp: string;
  paymentMethod: 'cash' | 'card' | 'mpesa' | 'airtel' | 'tigopesa';
  sellingPrice: number;
  costPrice: number;
  profit: number;
}

export interface MaintenanceLog {
  id: string;
  machineId: string;
  type: 'refill' | 'service' | 'breakdown' | 'inspection';
  date: string;
  description: string;
  technicianName: string;
  technicianPhone: string;
  downtimeHours: number;
  repairCost: number;
  status: 'completed' | 'in-progress' | 'scheduled';
  photos?: string[];
}

export interface Alert {
  id: string;
  type: 'stock' | 'maintenance' | 'revenue' | 'security';
  severity: 'critical' | 'warning' | 'info';
  message: string;
  machineId: string;
  timestamp: string;
  read: boolean;
}

// Products catalog
export const products: Product[] = [
  { id: 'P001', name: 'Coca-Cola 500ml', supplier: 'NBC Tanzania', costPrice: 800, sellingPrice: 1500, category: 'Beverages', expiryDate: '2026-08-15' },
  { id: 'P002', name: 'Pepsi 500ml', supplier: 'NBC Tanzania', costPrice: 750, sellingPrice: 1500, category: 'Beverages', expiryDate: '2026-09-20' },
  { id: 'P003', name: 'Kilimanjaro Water 500ml', supplier: 'Kilimanjaro Water', costPrice: 300, sellingPrice: 800, category: 'Water', expiryDate: '2027-01-10' },
  { id: 'P004', name: 'Red Bull 250ml', supplier: 'Premium Imports TZ', costPrice: 2000, sellingPrice: 4000, category: 'Energy Drinks', expiryDate: '2026-12-01' },
  { id: 'P005', name: 'Pringles Original 40g', supplier: 'Bakhresa Group', costPrice: 1200, sellingPrice: 2500, category: 'Snacks', expiryDate: '2026-06-30' },
  { id: 'P006', name: 'Snickers Bar', supplier: 'Premium Imports TZ', costPrice: 1000, sellingPrice: 2000, category: 'Snacks', expiryDate: '2026-07-15' },
  { id: 'P007', name: 'Fanta Orange 500ml', supplier: 'NBC Tanzania', costPrice: 800, sellingPrice: 1500, category: 'Beverages', expiryDate: '2026-08-20' },
  { id: 'P008', name: 'Sprite 500ml', supplier: 'NBC Tanzania', costPrice: 800, sellingPrice: 1500, category: 'Beverages', expiryDate: '2026-08-18' },
  { id: 'P009', name: 'Lays Classic 35g', supplier: 'Bakhresa Group', costPrice: 1000, sellingPrice: 2000, category: 'Snacks', expiryDate: '2026-05-25' },
  { id: 'P010', name: 'Orbit Gum Mint', supplier: 'Premium Imports TZ', costPrice: 500, sellingPrice: 1200, category: 'Confectionery', expiryDate: '2027-03-01' },
  { id: 'P011', name: 'Monster Energy 500ml', supplier: 'Premium Imports TZ', costPrice: 2500, sellingPrice: 5000, category: 'Energy Drinks', expiryDate: '2026-11-15' },
  { id: 'P012', name: 'Azam Juice Mango 500ml', supplier: 'Bakhresa Group', costPrice: 600, sellingPrice: 1200, category: 'Beverages', expiryDate: '2026-07-01' },
  { id: 'P013', name: 'KitKat 4 Finger', supplier: 'Premium Imports TZ', costPrice: 900, sellingPrice: 1800, category: 'Confectionery', expiryDate: '2026-09-10' },
  { id: 'P014', name: 'Dasani Water 1L', supplier: 'NBC Tanzania', costPrice: 500, sellingPrice: 1200, category: 'Water', expiryDate: '2027-02-15' },
  { id: 'P015', name: 'Tropical Heat Crisps 50g', supplier: 'Bakhresa Group', costPrice: 800, sellingPrice: 1500, category: 'Snacks', expiryDate: '2026-06-15' },
];

// Machines
export const machines: Machine[] = [
  {
    id: 'VEN-AIR-01',
    name: 'Airport Old Terminal',
    location: 'Julius Nyerere International Airport',
    sublocation: 'Old Terminal - Departure Lounge',
    installDate: '2025-11-15',
    monthlyRent: 500000,
    electricityCost: 80000,
    revenueTarget: 3000000,
    currentRevenue: 2850000,
    status: 'active',
    image: machineImages[0],
    uptime: 98.5,
    totalTransactions: 1847,
    lastRefill: '2026-02-14',
    lastService: '2026-02-10',
  },
  {
    id: 'VEN-AIR-02',
    name: 'Airport New Terminal',
    location: 'Julius Nyerere International Airport',
    sublocation: 'New Terminal - International Arrivals',
    installDate: '2025-12-01',
    monthlyRent: 650000,
    electricityCost: 85000,
    revenueTarget: 3500000,
    currentRevenue: 3720000,
    status: 'active',
    image: machineImages[1],
    uptime: 99.2,
    totalTransactions: 2341,
    lastRefill: '2026-02-13',
    lastService: '2026-02-08',
  },
  {
    id: 'VEN-SLP-01',
    name: 'The Slipway',
    location: 'The Slipway',
    sublocation: 'Main Entrance - Food Court Area',
    installDate: '2026-01-10',
    monthlyRent: 400000,
    electricityCost: 70000,
    revenueTarget: 2500000,
    currentRevenue: 1980000,
    status: 'active',
    image: machineImages[2],
    uptime: 96.8,
    totalTransactions: 1256,
    lastRefill: '2026-02-12',
    lastService: '2026-02-05',
  },
];

// Generate transactions
const paymentMethods: Transaction['paymentMethod'][] = ['cash', 'card', 'mpesa', 'airtel', 'tigopesa'];

function generateTransactions(): Transaction[] {
  const txns: Transaction[] = [];
  const now = new Date('2026-02-15T13:00:00');
  
  for (let i = 0; i < 80; i++) {
    const machine = machines[Math.floor(Math.random() * machines.length)];
    const product = products[Math.floor(Math.random() * products.length)];
    const hoursAgo = Math.floor(Math.random() * 72);
    const date = new Date(now.getTime() - hoursAgo * 3600000);
    
    txns.push({
      id: `TXN-${String(i + 1).padStart(5, '0')}`,
      machineId: machine.id,
      product: product.name,
      timestamp: date.toISOString(),
      paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      sellingPrice: product.sellingPrice,
      costPrice: product.costPrice,
      profit: product.sellingPrice - product.costPrice,
    });
  }
  
  return txns.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export const transactions: Transaction[] = generateTransactions();

// Generate inventory
function generateInventory(): InventoryItem[] {
  const items: InventoryItem[] = [];
  
  machines.forEach(machine => {
    products.forEach(product => {
      const maxCap = Math.floor(Math.random() * 15) + 10;
      const qty = Math.floor(Math.random() * maxCap);
      items.push({
        machineId: machine.id,
        product,
        quantity: qty,
        maxCapacity: maxCap,
        reorderThreshold: Math.floor(maxCap * 0.25),
        lastRestocked: machine.lastRefill,
        salesVelocity: parseFloat((Math.random() * 5 + 0.5).toFixed(1)),
      });
    });
  });
  
  return items;
}

export const inventory: InventoryItem[] = generateInventory();

// Maintenance logs
export const maintenanceLogs: MaintenanceLog[] = [
  {
    id: 'ML-001',
    machineId: 'VEN-AIR-01',
    type: 'refill',
    date: '2026-02-14T09:30:00',
    description: 'Full restock of beverages and snacks. Replaced expired Pringles batch.',
    technicianName: 'Joseph Mwanga',
    technicianPhone: '+255 712 345 678',
    downtimeHours: 0.5,
    repairCost: 0,
    status: 'completed',
  },
  {
    id: 'ML-002',
    machineId: 'VEN-AIR-02',
    type: 'service',
    date: '2026-02-08T14:00:00',
    description: 'Routine maintenance - cleaned coin mechanism, calibrated card reader, updated firmware.',
    technicianName: 'David Kimaro',
    technicianPhone: '+255 754 987 654',
    downtimeHours: 2,
    repairCost: 150000,
    status: 'completed',
  },
  {
    id: 'ML-003',
    machineId: 'VEN-SLP-01',
    type: 'breakdown',
    date: '2026-02-03T11:15:00',
    description: 'Cooling unit malfunction. Compressor replaced. Temperature now stable at 4°C.',
    technicianName: 'David Kimaro',
    technicianPhone: '+255 754 987 654',
    downtimeHours: 8,
    repairCost: 450000,
    status: 'completed',
  },
  {
    id: 'ML-004',
    machineId: 'VEN-AIR-01',
    type: 'service',
    date: '2026-02-10T10:00:00',
    description: 'Preventive maintenance - lubricated dispensing mechanism, tested all slots.',
    technicianName: 'Joseph Mwanga',
    technicianPhone: '+255 712 345 678',
    downtimeHours: 1,
    repairCost: 50000,
    status: 'completed',
  },
  {
    id: 'ML-005',
    machineId: 'VEN-SLP-01',
    type: 'refill',
    date: '2026-02-12T08:45:00',
    description: 'Restocked water and energy drinks. Low stock on snacks noted.',
    technicianName: 'Joseph Mwanga',
    technicianPhone: '+255 712 345 678',
    downtimeHours: 0.5,
    repairCost: 0,
    status: 'completed',
  },
  {
    id: 'ML-006',
    machineId: 'VEN-AIR-02',
    type: 'inspection',
    date: '2026-02-18T09:00:00',
    description: 'Scheduled quarterly inspection - full system diagnostic.',
    technicianName: 'David Kimaro',
    technicianPhone: '+255 754 987 654',
    downtimeHours: 0,
    repairCost: 0,
    status: 'scheduled',
  },
  {
    id: 'ML-007',
    machineId: 'VEN-AIR-01',
    type: 'breakdown',
    date: '2026-02-15T11:00:00',
    description: 'Bill acceptor jammed. Technician dispatched.',
    technicianName: 'Joseph Mwanga',
    technicianPhone: '+255 712 345 678',
    downtimeHours: 0,
    repairCost: 0,
    status: 'in-progress',
  },
];

// Alerts
export const alerts: Alert[] = [
  { id: 'A001', type: 'stock', severity: 'critical', message: 'Red Bull 250ml critically low (2 units) in VEN-AIR-02', machineId: 'VEN-AIR-02', timestamp: '2026-02-15T12:30:00', read: false },
  { id: 'A002', type: 'maintenance', severity: 'warning', message: 'Bill acceptor jam reported at VEN-AIR-01', machineId: 'VEN-AIR-01', timestamp: '2026-02-15T11:00:00', read: false },
  { id: 'A003', type: 'stock', severity: 'warning', message: 'Pringles Original below reorder threshold in VEN-SLP-01', machineId: 'VEN-SLP-01', timestamp: '2026-02-15T10:15:00', read: false },
  { id: 'A004', type: 'revenue', severity: 'info', message: 'VEN-AIR-02 exceeded monthly target by 6.3%!', machineId: 'VEN-AIR-02', timestamp: '2026-02-15T09:00:00', read: false },
  { id: 'A005', type: 'stock', severity: 'warning', message: 'Kilimanjaro Water running low across all machines', machineId: 'VEN-AIR-01', timestamp: '2026-02-15T08:30:00', read: true },
  { id: 'A006', type: 'security', severity: 'critical', message: 'Revenue discrepancy detected: TZS 45,000 unaccounted at VEN-SLP-01', machineId: 'VEN-SLP-01', timestamp: '2026-02-14T22:00:00', read: false },
  { id: 'A007', type: 'maintenance', severity: 'info', message: 'Scheduled inspection for VEN-AIR-02 on Feb 18', machineId: 'VEN-AIR-02', timestamp: '2026-02-14T16:00:00', read: true },
  { id: 'A008', type: 'stock', severity: 'warning', message: 'Lays Classic expiring in 3 months - consider promotion', machineId: 'VEN-AIR-01', timestamp: '2026-02-14T14:00:00', read: true },
];

// Revenue data for charts
export const dailyRevenue = [
  { date: 'Feb 9', revenue: 285000, profit: 142000 },
  { date: 'Feb 10', revenue: 312000, profit: 156000 },
  { date: 'Feb 11', revenue: 298000, profit: 149000 },
  { date: 'Feb 12', revenue: 345000, profit: 172000 },
  { date: 'Feb 13', revenue: 378000, profit: 189000 },
  { date: 'Feb 14', revenue: 420000, profit: 210000 },
  { date: 'Feb 15', revenue: 195000, profit: 97000 },
];

export const weeklyRevenue = [
  { week: 'W1 Jan', revenue: 1850000, profit: 925000 },
  { week: 'W2 Jan', revenue: 2100000, profit: 1050000 },
  { week: 'W3 Jan', revenue: 1980000, profit: 990000 },
  { week: 'W4 Jan', revenue: 2250000, profit: 1125000 },
  { week: 'W1 Feb', revenue: 2400000, profit: 1200000 },
  { week: 'W2 Feb', revenue: 2233000, profit: 1116000 },
];

export const monthlyRevenue = [
  { month: 'Nov 25', revenue: 4200000, profit: 2100000 },
  { month: 'Dec 25', revenue: 6800000, profit: 3400000 },
  { month: 'Jan 26', revenue: 8180000, profit: 4090000 },
  { month: 'Feb 26', revenue: 8550000, profit: 4275000 },
];

export const revenueByMachine = [
  { name: 'VEN-AIR-01', revenue: 2850000, target: 3000000 },
  { name: 'VEN-AIR-02', revenue: 3720000, target: 3500000 },
  { name: 'VEN-SLP-01', revenue: 1980000, target: 2500000 },
];

export const paymentMethodBreakdown = [
  { method: 'M-Pesa', value: 42, color: '#10b981' },
  { method: 'Cash', value: 28, color: '#0ea5e9' },
  { method: 'Card', value: 18, color: '#8b5cf6' },
  { method: 'Airtel Money', value: 8, color: '#f59e0b' },
  { method: 'Tigo Pesa', value: 4, color: '#ef4444' },
];

export const topProducts = [
  { name: 'Kilimanjaro Water 500ml', units: 342, revenue: 273600 },
  { name: 'Coca-Cola 500ml', units: 287, revenue: 430500 },
  { name: 'Red Bull 250ml', units: 198, revenue: 792000 },
  { name: 'Pringles Original 40g', units: 156, revenue: 390000 },
  { name: 'Snickers Bar', units: 134, revenue: 268000 },
];

// Expansion analytics
export const expansionData = [
  {
    machineId: 'VEN-AIR-01',
    roi: 34.2,
    monthlyNetMargin: 1820000,
    stabilityScore: 87,
    expansionReady: true,
    monthsActive: 3,
    totalInvestment: 5500000,
    totalReturn: 7380000,
  },
  {
    machineId: 'VEN-AIR-02',
    roi: 42.8,
    monthlyNetMargin: 2485000,
    stabilityScore: 94,
    expansionReady: true,
    monthsActive: 2.5,
    totalInvestment: 5800000,
    totalReturn: 8290000,
  },
  {
    machineId: 'VEN-SLP-01',
    roi: 18.5,
    monthlyNetMargin: 1210000,
    stabilityScore: 72,
    expansionReady: false,
    monthsActive: 1,
    totalInvestment: 4800000,
    totalReturn: 5688000,
  },
];

// Helper functions
export function formatTZS(amount: number): string {
  return `TZS ${amount.toLocaleString()}`;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'active': return 'text-emerald-400';
    case 'maintenance': return 'text-amber-400';
    case 'offline': return 'text-red-400';
    default: return 'text-gray-400';
  }
}

export function getStatusBg(status: string): string {
  switch (status) {
    case 'active': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    case 'maintenance': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'offline': return 'bg-red-500/20 text-red-400 border-red-500/30';
    default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  }
}

export function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'warning': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'info': return 'bg-sky-500/20 text-sky-400 border-sky-500/30';
    default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  }
}

export function getPaymentIcon(method: string): string {
  switch (method) {
    case 'cash': return 'Banknote';
    case 'card': return 'CreditCard';
    case 'mpesa': return 'Smartphone';
    case 'airtel': return 'Phone';
    case 'tigopesa': return 'Wallet';
    default: return 'CircleDollarSign';
  }
}

export function getPaymentLabel(method: string): string {
  switch (method) {
    case 'cash': return 'Cash';
    case 'card': return 'Card';
    case 'mpesa': return 'M-Pesa';
    case 'airtel': return 'Airtel Money';
    case 'tigopesa': return 'Tigo Pesa';
    default: return method;
  }
}
