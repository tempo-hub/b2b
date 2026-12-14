export interface AdminTransactionItem {
  id: string;
  walletId: string;
  userId: string;
  agentName: string;
  companyName: string;
  agentEmail: string;
  agentMobile: string;
  type: "CREDIT" | "DEBIT";
  amountPaise: number;
  balanceAfterPaise: number;
  refId: string | null;
  createdAt: string;
}