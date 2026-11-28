export type InvoiceStatus = 0 | 1 | 2 | 3 | 4;
export type PaymentMethod = 0 | 1 | 2 | 3;

export interface InvoiceItemRecord {
  id: number; invoiceId: number; lineNumber: number; description: string; quantity: number; unitPrice: number;
  discountAmount: number; taxAmount: number; lineTotal: number; serviceId: number | null; parentRowVersion: string;
}
export interface InvoiceRecord {
  id: number; projectId: number | null; invoiceNumber: string; status: InvoiceStatus; issueDate: string; dueDate: string | null;
  subTotal: number; discountAmount: number; taxAmount: number; totalAmount: number; notes: string | null; createdByUserId: number;
  customerId: number | null; createdAt: string; updatedAt: string | null; rowVersion: string; items: InvoiceItemRecord[];
}
export interface CreateInvoiceRequest { invoiceNumber: string; issueDate: string; dueDate: string | null; projectId: number | null; customerId: number | null; notes: string | null; }
export interface UpdateInvoiceRequest { issueDate: string; dueDate: string | null; notes: string | null; rowVersion: string; }
export interface AddInvoiceItemRequest { description: string; quantity: number; unitPrice: number; discountAmount: number; taxAmount: number; serviceId: number | null; rowVersion: string; }

export interface ExpenseRecord {
  id: number; projectId: number | null; expenseNumber: string; expenseDate: string; category: string; description: string;
  amount: number; createdByUserId: number; createdAt: string; updatedAt: string | null; rowVersion: string;
}
export interface CreateExpenseRequest { expenseNumber: string; expenseDate: string; category: string; description: string; amount: number; projectId: number | null; }
export interface UpdateExpenseRequest { expenseDate: string; category: string; description: string; amount: number; projectId: number | null; rowVersion: string; }

export interface PaymentRecord {
  id: number; invoiceId: number | null; customerId: number | null; paymentNumber: string; paymentDate: string;
  paymentMethod: PaymentMethod; amount: number; referenceNumber: string | null; notes: string | null; receivedByUserId: number;
  status: string; postedAt: string | null; postedByUserId: number | null; createdAt: string; rowVersion: string;
}
export interface CreatePaymentRequest { paymentNumber: string; paymentDate: string; paymentMethod: PaymentMethod; amount: number; invoiceId: number | null; customerId: number | null; referenceNumber: string | null; notes: string | null; }
export interface UpdatePaymentRequest { paymentDate: string; paymentMethod: PaymentMethod; amount: number; referenceNumber: string | null; notes: string | null; rowVersion: string; }

export interface AccountRecord { id: number; accountCode: string; accountName: string; parentAccountId: number | null; accountType: string; isPostingAllowed: boolean; isActive: boolean; description: string | null; createdAt: string; updatedAt: string | null; rowVersion: string; }
export interface CreateAccountRequest { accountCode: string; accountName: string; accountType: string; isPostingAllowed: boolean; description: string | null; parentAccountId: number | null; }
export interface UpdateAccountRequest { accountName: string; accountType: string; isPostingAllowed: boolean; description: string | null; parentAccountId: number | null; rowVersion: string; }

export interface JournalEntryLineRecord { id: number; journalEntryId: number; lineNumber: number; accountId: number; branchId: number | null; costCenterId: number | null; projectId: number | null; description: string | null; debit: number; credit: number; parentRowVersion: string; }
export interface JournalEntryRecord { id: number; entryNumber: string; entryDate: string; description: string | null; status: string; sourceType: string | null; sourceId: number | null; createdByUserId: number; createdAt: string; updatedAt: string | null; postedByUserId: number | null; postedAt: string | null; rowVersion: string; lines: JournalEntryLineRecord[]; }
export interface CreateJournalEntryRequest { entryNumber: string; entryDate: string; description: string | null; sourceType: string | null; sourceId: number | null; }
export interface AddJournalEntryLineRequest { accountId: number; debit: number; credit: number; branchId: number | null; costCenterId: number | null; projectId: number | null; description: string | null; rowVersion: string; }
export type VoucherMethod = 'Cash' | 'BankTransfer' | 'Card' | 'Cheque' | 'Other';
export interface VoucherAllocationRecord { id: number; paymentVoucherId: number; purchaseInvoiceId: number; allocatedAmount: number; createdAt: string; parentRowVersion: string; }
export interface PaymentVoucherRecord { id: number; voucherNumber: string; supplierId: number | null; beneficiaryName: string | null; projectId: number | null; voucherDate: string; paymentMethod: string; amount: number; referenceNumber: string | null; status: string; notes: string | null; paidByUserId: number; postedByUserId: number | null; postedAt: string | null; createdAt: string; updatedAt: string | null; rowVersion: string; allocations: VoucherAllocationRecord[]; }
export interface CreatePaymentVoucherRequest { voucherNumber: string; voucherDate: string; paymentMethod: VoucherMethod; amount: number; supplierId: number | null; beneficiaryName: string | null; projectId: number | null; referenceNumber: string | null; notes: string | null; }
export interface CostCenterRecord { id: number; costCenterCode: string; name: string; parentCostCenterId: number | null; branchId: number | null; description: string | null; isActive: boolean; createdAt: string; updatedAt: string | null; rowVersion: string; }
export interface CreateCostCenterRequest { costCenterCode: string; name: string; description: string | null; parentCostCenterId: number | null; branchId: number | null; }
export interface UpdateCostCenterRequest { name: string; description: string | null; parentCostCenterId: number | null; branchId: number | null; rowVersion: string; }
