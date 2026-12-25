// Invented data. Nothing here belongs to a real customer.
// Temporary stand-in for the mock banking API.
export type Movement = {
  id: string;
  productId: string;
  date: string; // DD-MM-YYYY
  description: string;
  amount: number; // CVE, negative = money out
};

export type Card = {
  id: string;
  type: string;
  name: string;
  last4: string;
  balance: number;
  active: boolean;
  purchaseLimit: number;
  withdrawalLimit: number;
};

export const DEMO_DATE = '25-12-2026';
export const customer = { name: 'Ana Tavares' };
export const account = { id: 'conta', name: 'Conta à Ordem', balance: 48250 };

export const initialCards: Card[] = [
  { id: 'prepago', type: 'Pré-pago', name: 'Cartão Pré-pago', last4: '4821', balance: 6340, active: true, purchaseLimit: 30000, withdrawalLimit: 20000 },
  { id: 'debito', type: 'Débito', name: 'Cartão de Débito', last4: '1097', balance: 48250, active: true, purchaseLimit: 60000, withdrawalLimit: 40000 },
];

export const movements: Movement[] = [
  { id: 'c1', productId: 'conta', date: '23-12-2026', description: 'Compra supermercado', amount: -4870 },
  { id: 'c2', productId: 'conta', date: '22-12-2026', description: 'Remessa recebida', amount: 21603 },
  { id: 'c3', productId: 'conta', date: '18-12-2026', description: 'Pagamento eletricidade', amount: -3215 },
  { id: 'c4', productId: 'conta', date: '15-12-2026', description: 'Transferência para João Lopes', amount: -5000 },
  { id: 'p1', productId: 'prepago', date: '20-12-2026', description: 'Carregamento do cartão', amount: 5000 },
  { id: 'p2', productId: 'prepago', date: '19-12-2026', description: 'Compra online', amount: -1285 },
  { id: 'p3', productId: 'prepago', date: '19-12-2026', description: 'Comissão de transação', amount: -200 },
  { id: 'd1', productId: 'debito', date: '23-12-2026', description: 'Compra supermercado', amount: -4870 },
  { id: 'd2', productId: 'debito', date: '18-12-2026', description: 'Pagamento eletricidade', amount: -3215 },
];

export const remittance = { origin_country: 'Portugal', gross_amount: 200, gross_currency: 'EUR', fee_amount: 450, net_amount: 21603, status_label: 'Recebida' };
export const transfer = { beneficiary_name: 'João Lopes', amount: 5000, submitted_date: '15-12-2026', status_label: 'Concluída' };
