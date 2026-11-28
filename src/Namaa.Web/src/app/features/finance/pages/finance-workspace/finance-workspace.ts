import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FinanceApi } from '../../../../core/services/finance-api';
import { AccountRecord, CostCenterRecord, ExpenseRecord, InvoiceRecord, JournalEntryRecord, PaymentMethod, PaymentRecord, PaymentVoucherRecord, VoucherMethod } from '../../../../core/models/finance.model';
import { LanguageService } from '../../../../core/i18n/language.service';
import { TranslationKey } from '../../../../core/i18n/translations';

type FinanceTab = 'invoices' | 'expenses' | 'payments' | 'accounts' | 'journalEntries' | 'paymentVouchers' | 'costCenters';
type EditingRecord = InvoiceRecord | ExpenseRecord | PaymentRecord | AccountRecord | CostCenterRecord | null;

@Component({
  selector: 'app-finance-workspace', standalone: true, imports: [ReactiveFormsModule], templateUrl: './finance-workspace.html',
  styleUrl: './finance-workspace.scss', changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinanceWorkspace {
  protected readonly language = inject(LanguageService);
  private readonly api = inject(FinanceApi);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  readonly invoices = signal<InvoiceRecord[]>([]);
  readonly expenses = signal<ExpenseRecord[]>([]);
  readonly payments = signal<PaymentRecord[]>([]);
  readonly accounts = signal<AccountRecord[]>([]);
  readonly journalEntries = signal<JournalEntryRecord[]>([]);
  readonly paymentVouchers = signal<PaymentVoucherRecord[]>([]);
  readonly costCenters = signal<CostCenterRecord[]>([]);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly forbidden = signal(false);
  readonly tab = signal<FinanceTab>('invoices');
  readonly formOpen = signal(false);
  readonly itemFormOpen = signal(false);
  readonly journalLineFormOpen = signal(false);
  readonly editing = signal<EditingRecord>(null);
  readonly selectedInvoice = signal<InvoiceRecord | null>(null);
  readonly selectedJournal = signal<JournalEntryRecord | null>(null);
  readonly saving = signal(false);
  readonly formError = signal<TranslationKey | null>(null);
  readonly itemError = signal<TranslationKey | null>(null);
  readonly searchTerm = signal('');
  readonly form = this.fb.nonNullable.group({
    invoiceNumber: ['', [Validators.required, Validators.maxLength(30)]], issueDate: [this.today()], dueDate: [''], projectId: [0], customerId: [0], notes: [''],
    expenseNumber: ['', [Validators.required, Validators.maxLength(30)]], expenseDate: [this.today()], category: ['', [Validators.required, Validators.maxLength(100)]], description: ['', [Validators.required, Validators.maxLength(1000)]], amount: [0, [Validators.required, Validators.min(0.01)]],
    paymentNumber: ['', [Validators.required, Validators.maxLength(30)]], paymentDate: [this.today()], paymentMethod: [0], invoiceId: [0], referenceNumber: [''], paymentNotes: [''],
    accountCode: ['', [Validators.required, Validators.maxLength(30)]], accountName: ['', [Validators.required, Validators.maxLength(200)]], accountType: ['', [Validators.required, Validators.maxLength(50)]], postingAllowed: [true], parentAccountId: [0], accountDescription: [''],
    entryNumber: ['', [Validators.required, Validators.maxLength(30)]], entryDate: [this.today()], entryDescription: [''], sourceType: [''], sourceId: [0],
    voucherNumber: ['', [Validators.required, Validators.maxLength(30)]], voucherDate: [this.today()], voucherMethod: ['Cash' as VoucherMethod], voucherAmount: [0, [Validators.required, Validators.min(.01)]], voucherSupplierId: [0], beneficiaryName: [''], voucherProjectId: [0], voucherReference: [''], voucherNotes: [''],
    costCenterCode: ['', [Validators.required, Validators.maxLength(30)]], costCenterName: ['', [Validators.required]], costCenterDescription: [''], parentCostCenterId: [0], branchId: [0],
  });
  readonly itemForm = this.fb.nonNullable.group({ description: ['', [Validators.required, Validators.maxLength(500)]], quantity: [1, [Validators.required, Validators.min(0.01)]], unitPrice: [0, [Validators.required, Validators.min(0)]], discountAmount: [0, [Validators.min(0)]], taxAmount: [0, [Validators.min(0)]], serviceId: [0] });
  readonly journalLineForm = this.fb.nonNullable.group({ accountId: [0, [Validators.required, Validators.min(1)]], debit: [0, [Validators.min(0)]], credit: [0, [Validators.min(0)]], branchId: [0], costCenterId: [0], projectId: [0], description: [''] });
  readonly voucherAllocationForm = this.fb.nonNullable.group({ purchaseInvoiceId: [0, [Validators.required, Validators.min(1)]], allocatedAmount: [0, [Validators.required, Validators.min(.01)] ] });
  readonly paymentMethods: readonly PaymentMethod[] = [0, 1, 2, 3];
  readonly voucherMethods: readonly VoucherMethod[] = ['Cash', 'BankTransfer', 'Card', 'Cheque', 'Other'];

  constructor() { this.load(); }
  load(): void {
    this.loading.set(true); this.failed.set(false); this.forbidden.set(false);
    let pending = 7;
    const finish = () => { pending -= 1; if (pending === 0) this.loading.set(false); };
    this.api.getInvoices().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.invoices.set(rows); finish(); }, error: (error: HttpErrorResponse) => { this.setFailure(error); finish(); } });
    this.api.getExpenses().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.expenses.set(rows); finish(); }, error: (error: HttpErrorResponse) => { this.setFailure(error); finish(); } });
    this.api.getPayments().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.payments.set(rows); finish(); }, error: (error: HttpErrorResponse) => { this.setFailure(error); finish(); } });
    this.api.getAccounts().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.accounts.set(rows); finish(); }, error: (error: HttpErrorResponse) => { this.setFailure(error); finish(); } });
    this.api.getJournalEntries().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.journalEntries.set(rows); finish(); }, error: (error: HttpErrorResponse) => { this.setFailure(error); finish(); } });
    this.api.getPaymentVouchers().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.paymentVouchers.set(rows); finish(); }, error: (error: HttpErrorResponse) => { this.setFailure(error); finish(); } });
    this.api.getCostCenters().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.costCenters.set(rows); finish(); }, error: (error: HttpErrorResponse) => { this.setFailure(error); finish(); } });
  }
  selectTab(tab: FinanceTab): void { this.tab.set(tab); this.searchTerm.set(''); this.formOpen.set(false); }
  setSearch(value: string): void { this.searchTerm.set(value); }
  setSearchFromEvent(event: Event): void { this.setSearch((event.target as HTMLInputElement).value); }
  filteredInvoices(): InvoiceRecord[] { const q = this.searchTerm().trim().toLocaleLowerCase(); return this.invoices().filter((row) => !q || row.invoiceNumber.toLocaleLowerCase().includes(q)); }
  filteredExpenses(): ExpenseRecord[] { const q = this.searchTerm().trim().toLocaleLowerCase(); return this.expenses().filter((row) => !q || [row.expenseNumber, row.category, row.description].some((v) => v.toLocaleLowerCase().includes(q))); }
  filteredPayments(): PaymentRecord[] { const q = this.searchTerm().trim().toLocaleLowerCase(); return this.payments().filter((row) => !q || row.paymentNumber.toLocaleLowerCase().includes(q) || (row.referenceNumber ?? '').toLocaleLowerCase().includes(q)); }
  filteredAccounts(): AccountRecord[] { const q = this.searchTerm().trim().toLocaleLowerCase(); return this.accounts().filter((row) => !q || row.accountCode.toLocaleLowerCase().includes(q) || row.accountName.toLocaleLowerCase().includes(q)); }
  filteredJournalEntries(): JournalEntryRecord[] { const q = this.searchTerm().trim().toLocaleLowerCase(); return this.journalEntries().filter((row) => !q || row.entryNumber.toLocaleLowerCase().includes(q) || (row.description ?? '').toLocaleLowerCase().includes(q)); }
  filteredVouchers(): PaymentVoucherRecord[] { const q = this.searchTerm().trim().toLocaleLowerCase(); return this.paymentVouchers().filter((row) => !q || row.voucherNumber.toLocaleLowerCase().includes(q) || (row.beneficiaryName ?? '').toLocaleLowerCase().includes(q)); }
  filteredCostCenters(): CostCenterRecord[] { const q = this.searchTerm().trim().toLocaleLowerCase(); return this.costCenters().filter((row) => !q || row.costCenterCode.toLocaleLowerCase().includes(q) || row.name.toLocaleLowerCase().includes(q)); }
  openCreate(): void {
    this.editing.set(null); this.formError.set(null); this.resetForm(); this.formOpen.set(true);
  }
  openEditInvoice(row: InvoiceRecord): void {
    this.editing.set(row); this.formError.set(null); this.resetForm();
    this.form.patchValue({ invoiceNumber: row.invoiceNumber, issueDate: this.dateInput(row.issueDate), dueDate: this.dateInput(row.dueDate), projectId: row.projectId ?? 0, customerId: row.customerId ?? 0, notes: row.notes ?? '' });
    this.form.controls.invoiceNumber.disable(); this.form.controls.projectId.disable(); this.form.controls.customerId.disable(); this.formOpen.set(true);
  }
  openEditExpense(row: ExpenseRecord): void {
    this.editing.set(row); this.formError.set(null); this.resetForm();
    this.form.patchValue({ expenseNumber: row.expenseNumber, expenseDate: this.dateInput(row.expenseDate), category: row.category, description: row.description, amount: row.amount, projectId: row.projectId ?? 0 });
    this.form.controls.expenseNumber.disable(); this.formOpen.set(true);
  }
  openEditPayment(row: PaymentRecord): void {
    this.editing.set(row); this.formError.set(null); this.resetForm();
    this.form.patchValue({ paymentNumber: row.paymentNumber, paymentDate: this.dateInput(row.paymentDate), paymentMethod: row.paymentMethod, amount: row.amount, invoiceId: row.invoiceId ?? 0, customerId: row.customerId ?? 0, referenceNumber: row.referenceNumber ?? '', paymentNotes: row.notes ?? '' });
    this.form.controls.paymentNumber.disable(); this.form.controls.invoiceId.disable(); this.form.controls.customerId.disable(); this.formOpen.set(true);
  }
  openEditAccount(row: AccountRecord): void {
    this.editing.set(row); this.formError.set(null); this.resetForm();
    this.form.patchValue({ accountCode: row.accountCode, accountName: row.accountName, accountType: row.accountType, postingAllowed: row.isPostingAllowed, parentAccountId: row.parentAccountId ?? 0, accountDescription: row.description ?? '' });
    this.form.controls.accountCode.disable(); this.formOpen.set(true);
  }
  openEditCostCenter(row: CostCenterRecord): void { this.editing.set(row); this.formError.set(null); this.resetForm(); this.form.patchValue({ costCenterCode: row.costCenterCode, costCenterName: row.name, costCenterDescription: row.description ?? '', parentCostCenterId: row.parentCostCenterId ?? 0, branchId: row.branchId ?? 0 }); this.form.controls.costCenterCode.disable(); this.formOpen.set(true); }
  closeForm(): void { if (!this.saving()) { this.formOpen.set(false); this.enableImmutableControls(); } }
  save(): void {
    if (this.saving()) return;
    const current = this.editing(); const value = this.form.getRawValue(); this.formError.set(null);
    if (this.tab() === 'invoices') {
      if (!value.invoiceNumber.trim()) { this.form.controls.invoiceNumber.markAsTouched(); return; }
      const request = current && 'invoiceNumber' in current
        ? this.api.updateInvoice(current.id, { issueDate: value.issueDate, dueDate: this.optional(value.dueDate), notes: this.optional(value.notes), rowVersion: current.rowVersion })
        : this.api.createInvoice({ invoiceNumber: value.invoiceNumber.trim(), issueDate: value.issueDate, dueDate: this.optional(value.dueDate), projectId: this.optionalId(value.projectId), customerId: this.optionalId(value.customerId), notes: this.optional(value.notes) });
      this.persist(request, (saved: InvoiceRecord) => this.invoices.update((rows) => current ? rows.map((row) => row.id === saved.id ? saved : row) : [saved, ...rows]));
    } else if (this.tab() === 'expenses') {
      if (this.form.controls.expenseNumber.invalid || this.form.controls.category.invalid || this.form.controls.description.invalid || this.form.controls.amount.invalid) { this.form.controls.expenseNumber.markAsTouched(); this.form.controls.category.markAsTouched(); this.form.controls.description.markAsTouched(); this.form.controls.amount.markAsTouched(); return; }
      const request = current && 'expenseNumber' in current
        ? this.api.updateExpense(current.id, { expenseDate: value.expenseDate, category: value.category.trim(), description: value.description.trim(), amount: value.amount, projectId: this.optionalId(value.projectId), rowVersion: current.rowVersion })
        : this.api.createExpense({ expenseNumber: value.expenseNumber.trim(), expenseDate: value.expenseDate, category: value.category.trim(), description: value.description.trim(), amount: value.amount, projectId: this.optionalId(value.projectId) });
      this.persist(request, (saved: ExpenseRecord) => this.expenses.update((rows) => current ? rows.map((row) => row.id === saved.id ? saved : row) : [saved, ...rows]));
    } else if (this.tab() === 'payments') {
      if (this.form.controls.paymentNumber.invalid || this.form.controls.amount.invalid) { this.form.controls.paymentNumber.markAsTouched(); this.form.controls.amount.markAsTouched(); return; }
      const method = value.paymentMethod as PaymentMethod;
      const request = current && 'paymentNumber' in current
        ? this.api.updatePayment(current.id, { paymentDate: value.paymentDate, paymentMethod: method, amount: value.amount, referenceNumber: this.optional(value.referenceNumber), notes: this.optional(value.paymentNotes), rowVersion: current.rowVersion })
        : this.api.createPayment({ paymentNumber: value.paymentNumber.trim(), paymentDate: value.paymentDate, paymentMethod: method, amount: value.amount, invoiceId: this.optionalId(value.invoiceId), customerId: this.optionalId(value.customerId), referenceNumber: this.optional(value.referenceNumber), notes: this.optional(value.paymentNotes) });
      this.persist(request, (saved: PaymentRecord) => this.payments.update((rows) => current ? rows.map((row) => row.id === saved.id ? saved : row) : [saved, ...rows]));
    } else if (this.tab() === 'accounts') {
      if (this.form.controls.accountCode.invalid || this.form.controls.accountName.invalid || this.form.controls.accountType.invalid) { this.form.controls.accountCode.markAsTouched(); this.form.controls.accountName.markAsTouched(); this.form.controls.accountType.markAsTouched(); return; }
      const request = current && 'accountCode' in current
        ? this.api.updateAccount(current.id, { accountName: value.accountName.trim(), accountType: value.accountType.trim(), isPostingAllowed: value.postingAllowed, description: this.optional(value.accountDescription), parentAccountId: this.optionalId(value.parentAccountId), rowVersion: current.rowVersion })
        : this.api.createAccount({ accountCode: value.accountCode.trim(), accountName: value.accountName.trim(), accountType: value.accountType.trim(), isPostingAllowed: value.postingAllowed, description: this.optional(value.accountDescription), parentAccountId: this.optionalId(value.parentAccountId) });
      this.persist(request, (saved: AccountRecord) => this.accounts.update((rows) => current ? rows.map((row) => row.id === saved.id ? saved : row) : [saved, ...rows]));
    } else if (this.tab() === 'journalEntries') {
      if (this.form.controls.entryNumber.invalid) { this.form.controls.entryNumber.markAsTouched(); return; }
      this.persist(this.api.createJournalEntry({ entryNumber: value.entryNumber.trim(), entryDate: value.entryDate, description: this.optional(value.entryDescription), sourceType: this.optional(value.sourceType), sourceId: this.optionalId(value.sourceId) }), (saved: JournalEntryRecord) => this.journalEntries.update((rows) => [saved, ...rows]));
    } else if (this.tab() === 'paymentVouchers') {
      if (this.form.controls.voucherNumber.invalid || this.form.controls.voucherAmount.invalid) { this.form.controls.voucherNumber.markAsTouched(); this.form.controls.voucherAmount.markAsTouched(); return; }
      this.persist(this.api.createPaymentVoucher({ voucherNumber: value.voucherNumber.trim(), voucherDate: value.voucherDate, paymentMethod: value.voucherMethod, amount: value.voucherAmount, supplierId: this.optionalId(value.voucherSupplierId), beneficiaryName: this.optional(value.beneficiaryName), projectId: this.optionalId(value.voucherProjectId), referenceNumber: this.optional(value.voucherReference), notes: this.optional(value.voucherNotes) }), (saved: PaymentVoucherRecord) => this.paymentVouchers.update((rows) => [saved, ...rows]));
    } else {
      if (this.form.controls.costCenterCode.invalid || this.form.controls.costCenterName.invalid) { this.form.controls.costCenterCode.markAsTouched(); this.form.controls.costCenterName.markAsTouched(); return; }
      const request = current && 'costCenterCode' in current ? this.api.updateCostCenter(current.id, { name: value.costCenterName.trim(), description: this.optional(value.costCenterDescription), parentCostCenterId: this.optionalId(value.parentCostCenterId), branchId: this.optionalId(value.branchId), rowVersion: current.rowVersion }) : this.api.createCostCenter({ costCenterCode: value.costCenterCode.trim(), name: value.costCenterName.trim(), description: this.optional(value.costCenterDescription), parentCostCenterId: this.optionalId(value.parentCostCenterId), branchId: this.optionalId(value.branchId) });
      this.persist(request, (saved: CostCenterRecord) => this.costCenters.update((rows) => current ? rows.map((row) => row.id === saved.id ? saved : row) : [saved, ...rows]));
    }
  }
  openAddItem(invoice: InvoiceRecord): void { this.selectedInvoice.set(invoice); this.itemError.set(null); this.itemForm.reset({ description: '', quantity: 1, unitPrice: 0, discountAmount: 0, taxAmount: 0, serviceId: 0 }); this.itemFormOpen.set(true); }
  saveItem(): void {
    const invoice = this.selectedInvoice(); const value = this.itemForm.getRawValue();
    if (!invoice) return;
    if (this.itemForm.invalid) { this.itemForm.markAllAsTouched(); return; }
    this.saving.set(true); this.itemError.set(null);
    this.api.addInvoiceItem(invoice.id, { description: value.description.trim(), quantity: value.quantity, unitPrice: value.unitPrice, discountAmount: value.discountAmount, taxAmount: value.taxAmount, serviceId: this.optionalId(value.serviceId), rowVersion: invoice.rowVersion }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { this.itemFormOpen.set(false); this.selectedInvoice.set(null); this.saving.set(false); this.load(); },
      error: () => { this.itemError.set('finance.actionError'); this.saving.set(false); },
    });
  }
  issueInvoice(row: InvoiceRecord): void { this.runAction(this.api.issueInvoice(row.id, row.rowVersion), 'invoice', row.id); }
  cancelInvoice(row: InvoiceRecord): void { this.runAction(this.api.cancelInvoice(row.id, row.rowVersion), 'invoice', row.id); }
  postPayment(row: PaymentRecord): void { this.runAction(this.api.postPayment(row.id, row.rowVersion, new Date().toISOString()), 'payment', row.id); }
  cancelPayment(row: PaymentRecord): void { this.runAction(this.api.cancelPayment(row.id, row.rowVersion), 'payment', row.id); }
  openAddJournalLine(entry: JournalEntryRecord): void { this.selectedJournal.set(entry); this.itemError.set(null); this.journalLineForm.reset({ accountId: 0, debit: 0, credit: 0, branchId: 0, costCenterId: 0, projectId: 0, description: '' }); this.journalLineFormOpen.set(true); }
  saveJournalLine(): void {
    const entry = this.selectedJournal(); const value = this.journalLineForm.getRawValue();
    if (!entry) return;
    if (this.journalLineForm.invalid || !((value.debit > 0 && value.credit === 0) || (value.credit > 0 && value.debit === 0))) { this.journalLineForm.markAllAsTouched(); this.itemError.set('finance.journalLineAmountError'); return; }
    this.saving.set(true); this.itemError.set(null);
    this.api.addJournalEntryLine(entry.id, { accountId: value.accountId, debit: value.debit, credit: value.credit, branchId: this.optionalId(value.branchId), costCenterId: this.optionalId(value.costCenterId), projectId: this.optionalId(value.projectId), description: this.optional(value.description), rowVersion: entry.rowVersion }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.journalLineFormOpen.set(false); this.selectedJournal.set(null); this.saving.set(false); this.load(); }, error: (error: HttpErrorResponse) => { this.itemError.set(error.status === 409 ? 'finance.conflict' : 'finance.actionError'); this.saving.set(false); } });
  }
  postJournal(entry: JournalEntryRecord): void { this.api.postJournalEntry(entry.id, entry.rowVersion, new Date().toISOString()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (saved) => this.journalEntries.update((rows) => rows.map((row) => row.id === saved.id ? saved : row)), error: () => this.load() }); }
  openVoucherAllocation(voucher: PaymentVoucherRecord): void { this.selectedJournal.set(null); this.selectedInvoice.set(null); this.selectedVoucher.set(voucher); this.itemError.set(null); this.voucherAllocationForm.reset({ purchaseInvoiceId: 0, allocatedAmount: 0 }); this.voucherAllocationOpen.set(true); }
  readonly selectedVoucher = signal<PaymentVoucherRecord | null>(null);
  readonly voucherAllocationOpen = signal(false);
  saveVoucherAllocation(): void { const voucher = this.selectedVoucher(); const value = this.voucherAllocationForm.getRawValue(); if (!voucher) return; if (this.voucherAllocationForm.invalid) { this.voucherAllocationForm.markAllAsTouched(); return; } this.saving.set(true); this.api.addVoucherAllocation(voucher.id, value.purchaseInvoiceId, value.allocatedAmount, voucher.rowVersion).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.voucherAllocationOpen.set(false); this.saving.set(false); this.load(); }, error: (error: HttpErrorResponse) => { this.itemError.set(error.status === 409 ? 'finance.conflict' : 'finance.actionError'); this.saving.set(false); } }); }
  postVoucher(row: PaymentVoucherRecord): void { this.api.postVoucher(row.id, row.rowVersion, new Date().toISOString()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (saved) => this.paymentVouchers.update((rows) => rows.map((item) => item.id === saved.id ? saved : item)), error: () => this.load() }); }
  cancelVoucher(row: PaymentVoucherRecord): void { this.api.cancelVoucher(row.id, row.rowVersion).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (saved) => this.paymentVouchers.update((rows) => rows.map((item) => item.id === saved.id ? saved : item)), error: () => this.load() }); }
  voucherMethodLabel(value: VoucherMethod): TranslationKey { return ({ Cash: 'finance.voucherMethod.cash', BankTransfer: 'finance.voucherMethod.bank', Card: 'finance.voucherMethod.card', Cheque: 'finance.voucherMethod.cheque', Other: 'finance.voucherMethod.other' } as const)[value]; }
  sumDebit(entry: JournalEntryRecord): number { return entry.lines.reduce((sum, line) => sum + line.debit, 0); }
  sumCredit(entry: JournalEntryRecord): number { return entry.lines.reduce((sum, line) => sum + line.credit, 0); }
  isBalanced(entry: JournalEntryRecord): boolean { return entry.lines.length > 0 && Math.abs(this.sumDebit(entry) - this.sumCredit(entry)) < 0.000001; }
  invoiceStatus(status: number): TranslationKey { return (['finance.invoiceStatus.draft', 'finance.invoiceStatus.issued', 'finance.invoiceStatus.partial', 'finance.invoiceStatus.paid', 'finance.invoiceStatus.cancelled'] as const)[status] ?? 'finance.unknownStatus'; }
  paymentMethod(method: number): TranslationKey { return (['finance.paymentMethod.cash', 'finance.paymentMethod.card', 'finance.paymentMethod.bank', 'finance.paymentMethod.other'] as const)[method] ?? 'finance.paymentMethod.other'; }
  formatCurrency(value: number): string { return new Intl.NumberFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', { style: 'currency', currency: 'SAR', maximumFractionDigits: 2 }).format(value); }
  formatDate(value: string): string { return new Intl.DateTimeFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium' }).format(new Date(value)); }
  t(key: TranslationKey): string { return this.language.translate(key); }
  private persist<T>(request: import('rxjs').Observable<T>, apply: (value: T) => void): void {
    this.saving.set(true);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (value) => { apply(value); this.saving.set(false); this.formOpen.set(false); this.enableImmutableControls(); }, error: (error: HttpErrorResponse) => { this.formError.set(error.status === 409 ? 'finance.conflict' : 'finance.saveError'); this.saving.set(false); } });
  }
  private runAction<T extends InvoiceRecord | PaymentRecord>(request: import('rxjs').Observable<T>, kind: 'invoice' | 'payment', id: number): void {
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (updated) => kind === 'invoice' ? this.invoices.update((rows) => rows.map((row) => row.id === id ? updated as InvoiceRecord : row)) : this.payments.update((rows) => rows.map((row) => row.id === id ? updated as PaymentRecord : row)), error: () => this.load() });
  }
  private setFailure(error: HttpErrorResponse): void { this.failed.set(true); this.forbidden.set(this.forbidden() || error.status === 403); }
  private today(): string { return new Date().toISOString().slice(0, 10); }
  private dateInput(value: string | null): string { return value ? value.slice(0, 10) : ''; }
  private optional(value: string): string | null { const normalized = value.trim(); return normalized || null; }
  private optionalId(value: number): number | null { return value > 0 ? value : null; }
  private resetForm(): void { this.enableImmutableControls(); this.form.reset({ invoiceNumber: '', issueDate: this.today(), dueDate: '', projectId: 0, customerId: 0, notes: '', expenseNumber: '', expenseDate: this.today(), category: '', description: '', amount: 0, paymentNumber: '', paymentDate: this.today(), paymentMethod: 0, invoiceId: 0, referenceNumber: '', paymentNotes: '', accountCode: '', accountName: '', accountType: '', postingAllowed: true, parentAccountId: 0, accountDescription: '', entryNumber: '', entryDate: this.today(), entryDescription: '', sourceType: '', sourceId: 0, voucherNumber: '', voucherDate: this.today(), voucherMethod: 'Cash', voucherAmount: 0, voucherSupplierId: 0, beneficiaryName: '', voucherProjectId: 0, voucherReference: '', voucherNotes: '', costCenterCode: '', costCenterName: '', costCenterDescription: '', parentCostCenterId: 0, branchId: 0 }); }
  private enableImmutableControls(): void { this.form.controls.invoiceNumber.enable(); this.form.controls.expenseNumber.enable(); this.form.controls.paymentNumber.enable(); this.form.controls.paymentMethod.enable(); this.form.controls.invoiceId.enable(); this.form.controls.customerId.enable(); this.form.controls.projectId.enable(); this.form.controls.accountCode.enable(); this.form.controls.costCenterCode.enable(); }
}
