export const BRAND = {
  name: "Tawakkal Tech",
  tagline: "Mobile Phones & Accessories",
  primaryColor: "#10B981",
} as const;

export const PHONE_BRANDS = [
  "Apple",
  "Samsung",
  "Xiaomi",
  "Oppo",
  "Vivo",
  "Google Pixel",
  "OnePlus",
  "Realme",
  "Huawei",
  "Infinix",
  "Tecno",
] as const;

export const PRODUCT_CONDITIONS = [
  { value: "BRAND_NEW", label: "Brand New" },
  { value: "OPEN_BOX", label: "Open Box" },
  { value: "USED", label: "Used" },
  { value: "PTA_APPROVED", label: "PTA Approved" },
  { value: "NON_PTA", label: "Non PTA" },
] as const;

export const PAYMENT_METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "BANK", label: "Bank" },
  { value: "CARD", label: "Card" },
  { value: "JAZZCASH", label: "JazzCash" },
  { value: "EASYPAISA", label: "EasyPaisa" },
  { value: "CREDIT", label: "Credit" },
] as const;

export const EXPENSE_CATEGORIES = [
  { value: "SHOP_RENT", label: "Shop Rent" },
  { value: "SALARIES", label: "Salaries" },
  { value: "ELECTRICITY", label: "Electricity" },
  { value: "INTERNET", label: "Internet" },
  { value: "MARKETING", label: "Marketing" },
  { value: "TRANSPORTATION", label: "Transportation" },
  { value: "REPAIRS", label: "Repairs" },
  { value: "MISCELLANEOUS", label: "Miscellaneous" },
] as const;

export const USER_ROLES = [
  { value: "SUPER_ADMIN", label: "Super Admin" },
  { value: "OWNER", label: "Owner" },
  { value: "MANAGER", label: "Manager" },
  { value: "ACCOUNTANT", label: "Accountant" },
  { value: "SALESPERSON", label: "Salesperson" },
  { value: "CASHIER", label: "Cashier" },
] as const;

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/inventory", label: "Inventory", icon: "Package" },
  { href: "/sales", label: "Sales", icon: "ShoppingCart" },
  { href: "/purchases", label: "Purchases", icon: "Truck" },
  { href: "/customers", label: "Customers", icon: "Users" },
  { href: "/suppliers", label: "Suppliers", icon: "Building2" },
  { href: "/expenses", label: "Expenses", icon: "Receipt" },
  { href: "/accounting", label: "Accounting", icon: "BookOpen" },
  { href: "/cash-bank", label: "Cash & Bank", icon: "Wallet" },
  { href: "/warranty", label: "Warranty", icon: "Shield" },
  { href: "/repairs", label: "Repairs", icon: "Wrench" },
  { href: "/reports", label: "Reports", icon: "BarChart3" },
  { href: "/notifications", label: "Notifications", icon: "Bell" },
  { href: "/settings", label: "Settings", icon: "Settings" },
] as const;
