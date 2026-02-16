// Machine Images
export const machineImages = [];

export const heroImage = "";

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
  status: "active" | "maintenance" | "offline";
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
  paymentMethod: "cash" | "card" | "mpesa" | "airtel" | "tigopesa";
  sellingPrice: number;
  costPrice: number;
  profit: number;
}

export interface MaintenanceLog {
  id: string;
  machineId: string;
  type: "refill" | "service" | "breakdown" | "inspection";
  date: string;
  description: string;
  technicianName: string;
  technicianPhone: string;
  downtimeHours: number;
  repairCost: number;
  status: "completed" | "in-progress" | "scheduled";
  photos?: string[];
}

export interface Alert {
  id: string;
  type: "stock" | "maintenance" | "revenue" | "security";
  severity: "critical" | "warning" | "info";
  message: string;
  machineId: string;
  timestamp: string;
  read: boolean;
}

// Products catalog
export const products: Product[] = [];

// Machines
export const machines: Machine[] = [];

// Generate transactions
export const transactions: Transaction[] = [];

// Generate inventory
export const inventory: InventoryItem[] = [];

// Maintenance logs
export const maintenanceLogs: MaintenanceLog[] = [];

// Alerts
export const alerts: Alert[] = [];

// Revenue data for charts
export const dailyRevenue = [];

export const weeklyRevenue = [];

export const monthlyRevenue = [];

export const revenueByMachine = [];

export const paymentMethodBreakdown = [];

export const topProducts = [];

// Expansion analytics
export const expansionData = [];

// Helper functions
export function formatTZS(amount: number): string {
  return `TZS 0`;
}

export function getStatusColor(status: string): string {
  return "text-gray-400";
}

export function getStatusBg(status: string): string {
  return "bg-gray-500/20 text-gray-400 border-gray-500/30";
}

export function getSeverityColor(severity: string): string {
  return "bg-gray-500/20 text-gray-400 border-gray-500/30";
}

export function getPaymentIcon(method: string): string {
  return "CircleDollarSign";
}

export function getPaymentLabel(method: string): string {
  return method;
}
