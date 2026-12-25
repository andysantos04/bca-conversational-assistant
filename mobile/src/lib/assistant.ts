// Placeholder for the Assistant API. There is no classifier yet: each shortcut
// names its intent directly. Templates come from data/intents.yaml and every
// value in them comes from the mock data.
import intents from '@/data/intents.json';
import { account, DEMO_DATE, movements, remittance, transfer, type Card, type Movement } from '@/data/mock';
import { money } from './format';

export type IntentId = keyof typeof intents;
export type Reply = { text: string; movements?: Movement[] };
type Fields = Record<string, string>;

export const UNAVAILABLE = 'De momento não consigo aceder ao serviço. Tente novamente mais tarde.';
export const FREE_TEXT_NOTICE =
  'Neste protótipo ainda não consigo interpretar texto livre. Escolha um dos atalhos abaixo.';

/** Fill a template. If any field is missing, never show a partial answer. */
export function render(id: IntentId, fields: Fields = {}): string {
  let missing = false;
  const text = intents[id].template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (fields[key] === undefined) missing = true;
    return fields[key] ?? '';
  });
  return missing ? UNAVAILABLE : text;
}

const accountMovements = movements.filter((m) => m.productId === account.id);

export function replyTo(id: IntentId, card?: Card): Reply {
  switch (id) {
    case 'balance.check':
      return { text: render(id, { product_name: account.name, available_balance: money(account.balance), as_of: DEMO_DATE }) };
    case 'transactions.recent': {
      const latest = accountMovements[0];
      return {
        text: render(id, {
          transaction_count: String(accountMovements.length),
          latest_date: latest.date,
          latest_description: latest.description,
          latest_amount: money(latest.amount),
        }),
        movements: accountMovements,
      };
    }
    case 'transactions.search': {
      const spent = accountMovements.filter((m) => m.amount < 0);
      return {
        text: render(id, {
          period_start: '01-12-2026',
          period_end: DEMO_DATE,
          total_spent: money(-spent.reduce((sum, m) => sum + m.amount, 0)),
          filter_label: 'todas as categorias',
          transaction_count: String(spent.length),
        }),
      };
    }
    case 'remittance.status':
      return {
        text: render(id, {
          ...remittance,
          gross_amount: money(remittance.gross_amount),
          fee_amount: money(remittance.fee_amount),
          net_amount: money(remittance.net_amount),
        }),
      };
    case 'transfer.status':
      return { text: render(id, { ...transfer, amount: money(transfer.amount) }) };
    case 'card.limits':
      return {
        text: card
          ? render(id, {
              card_name: card.name,
              card_last4: card.last4,
              daily_purchase_limit: money(card.purchaseLimit),
              daily_withdrawal_limit: money(card.withdrawalLimit),
            })
          : UNAVAILABLE,
      };
    case 'card.block': // call only after the block has been made
      return {
        text: card
          ? render(id, { card_name: card.name, card_last4: card.last4, blocked_at: DEMO_DATE, block_reference: `DEMO-${card.last4}` })
          : UNAVAILABLE,
      };
    case 'fx.rates':
      return { text: render(id, { base_currency: 'EUR', quote_currency: 'CVE', rate: '110,265', rate_date: DEMO_DATE }) };
    case 'account.health':
      return {
        text: render(id, { as_of: DEMO_DATE, available_balance: money(account.balance), pending_debits_total: money(0), alert_count: '0' }),
      };
    case 'escalate.human':
      return { text: `${render(id)}\n\n(Protótipo: não há ninguém ligado a esta conversa.)` };
    default:
      // branch.info and help.howto need the public BCA content, not collected yet.
      return { text: UNAVAILABLE };
  }
}
