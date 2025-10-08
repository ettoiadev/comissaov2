export interface Payment {
  id: string;
  amount: number;
  date: Date;
}

export interface Sale {
  id: string;
  orderNumber: string;
  saleValue: number;
  commissionPercentage: number;
  commissionValue: number;
  dateAdded: Date;
  payments: Payment[];
}
