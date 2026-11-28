import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LanguageService } from '../../../../core/i18n/language.service';
import { TranslationKey } from '../../../../core/i18n/translations';
import { BranchRecord, PurchaseInvoiceRecord, SupplierRecord } from '../../../../core/models/procurement.model';
import { ProcurementApi } from '../../../../core/services/procurement-api';

type ProcurementTab = 'suppliers' | 'purchaseInvoices' | 'branches';
type Editing = SupplierRecord | PurchaseInvoiceRecord | BranchRecord | null;

@Component({ selector: 'app-procurement-workspace', standalone: true, imports: [ReactiveFormsModule], templateUrl: './procurement-workspace.html', styleUrl: './procurement-workspace.scss', changeDetection: ChangeDetectionStrategy.OnPush })
export class ProcurementWorkspace {
  protected readonly language = inject(LanguageService);
  private readonly api = inject(ProcurementApi);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  readonly suppliers = signal<SupplierRecord[]>([]);
  readonly purchaseInvoices = signal<PurchaseInvoiceRecord[]>([]);
  readonly branches = signal<BranchRecord[]>([]);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly forbidden = signal(false);
  readonly saving = signal(false);
  readonly tab = signal<ProcurementTab>('suppliers');
  readonly formOpen = signal(false);
  readonly itemFormOpen = signal(false);
  readonly editing = signal<Editing>(null);
  readonly selectedInvoice = signal<PurchaseInvoiceRecord | null>(null);
  readonly errorKey = signal<TranslationKey | null>(null);
  readonly searchTerm = signal('');
  readonly form = this.fb.nonNullable.group({
    supplierCode: ['', [Validators.required, Validators.maxLength(30)]], supplierName: ['', [Validators.required]], phoneNumber: [''], email: ['', Validators.email], address: [''], city: [''], taxNumber: [''], commercialRegister: [''], supplierNotes: [''],
    purchaseInvoiceNumber: ['', [Validators.required, Validators.maxLength(30)]], supplierId: [0, [Validators.required, Validators.min(1)]], projectId: [0], issueDate: [this.today()], dueDate: [''], supplierInvoiceNumber: [''], invoiceNotes: [''],
    branchCode: ['', [Validators.required, Validators.maxLength(30)]], branchName: ['', [Validators.required]], branchAddress: [''], branchCity: [''],
  });
  readonly itemForm = this.fb.nonNullable.group({ description: ['', [Validators.required, Validators.maxLength(500)]], quantity: [1, [Validators.required, Validators.min(.01)]], unitPrice: [0, [Validators.required, Validators.min(0)]], discountAmount: [0, [Validators.min(0)]], taxAmount: [0, [Validators.min(0)] ] });

  constructor() { this.load(); }
  load(): void {
    this.loading.set(true); this.failed.set(false); this.forbidden.set(false);
    let pending = 3;
    const done = () => { pending -= 1; if (pending === 0) this.loading.set(false); };
    this.api.getSuppliers().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.suppliers.set(rows); done(); }, error: (error: HttpErrorResponse) => { this.fail(error); done(); } });
    this.api.getPurchaseInvoices().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.purchaseInvoices.set(rows); done(); }, error: (error: HttpErrorResponse) => { this.fail(error); done(); } });
    this.api.getBranches().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.branches.set(rows); done(); }, error: (error: HttpErrorResponse) => { this.fail(error); done(); } });
  }
  selectTab(tab: ProcurementTab): void { this.tab.set(tab); this.searchTerm.set(''); this.formOpen.set(false); this.editing.set(null); }
  setSearchFromEvent(event: Event): void { this.searchTerm.set((event.target as HTMLInputElement).value); }
  filteredSuppliers(): SupplierRecord[] { const q = this.query(); return this.suppliers().filter((row) => !q || [row.supplierCode, row.name, row.email ?? '', row.city ?? ''].some((v) => v.toLocaleLowerCase().includes(q))); }
  filteredInvoices(): PurchaseInvoiceRecord[] { const q = this.query(); return this.purchaseInvoices().filter((row) => !q || row.purchaseInvoiceNumber.toLocaleLowerCase().includes(q) || (row.supplierInvoiceNumber ?? '').toLocaleLowerCase().includes(q)); }
  filteredBranches(): BranchRecord[] { const q = this.query(); return this.branches().filter((row) => !q || [row.branchCode, row.name, row.city ?? ''].some((v) => v.toLocaleLowerCase().includes(q))); }
  openCreate(): void { this.editing.set(null); this.errorKey.set(null); this.reset(); this.formOpen.set(true); }
  openEdit(row: SupplierRecord | PurchaseInvoiceRecord | BranchRecord): void {
    this.editing.set(row); this.errorKey.set(null); this.reset();
    if ('supplierCode' in row) { this.form.patchValue({ supplierCode: row.supplierCode, supplierName: row.name, phoneNumber: row.phoneNumber ?? '', email: row.email ?? '', address: row.address ?? '', city: row.city ?? '', taxNumber: row.taxNumber ?? '', commercialRegister: row.commercialRegister ?? '', supplierNotes: row.notes ?? '' }); this.form.controls.supplierCode.disable(); }
    else if ('purchaseInvoiceNumber' in row) { this.form.patchValue({ purchaseInvoiceNumber: row.purchaseInvoiceNumber, supplierId: row.supplierId, projectId: row.projectId ?? 0, issueDate: this.dateInput(row.issueDate), dueDate: this.dateInput(row.dueDate), supplierInvoiceNumber: row.supplierInvoiceNumber ?? '', invoiceNotes: row.notes ?? '' }); this.form.controls.purchaseInvoiceNumber.disable(); this.form.controls.supplierId.disable(); this.form.controls.projectId.disable(); }
    else { this.form.patchValue({ branchCode: row.branchCode, branchName: row.name, branchAddress: row.address ?? '', branchCity: row.city ?? '' }); this.form.controls.branchCode.disable(); }
    this.formOpen.set(true);
  }
  closeForm(): void { if (!this.saving()) { this.formOpen.set(false); this.enableImmutable(); } }
  save(): void {
    if (this.saving()) return;
    const row = this.editing(); const v = this.form.getRawValue(); this.errorKey.set(null);
    if (this.tab() === 'suppliers') {
      if (this.form.controls.supplierCode.invalid || this.form.controls.supplierName.invalid || this.form.controls.email.invalid) { this.form.markAllAsTouched(); return; }
      const req = row && 'supplierCode' in row ? this.api.updateSupplier(row.id, { name: v.supplierName.trim(), phoneNumber: this.optional(v.phoneNumber), email: this.optional(v.email), address: this.optional(v.address), city: this.optional(v.city), taxNumber: this.optional(v.taxNumber), commercialRegister: this.optional(v.commercialRegister), notes: this.optional(v.supplierNotes), rowVersion: row.rowVersion }) : this.api.createSupplier({ supplierCode: v.supplierCode.trim(), name: v.supplierName.trim() });
      this.persist(req, (saved: SupplierRecord) => this.suppliers.update((rows) => row ? rows.map((item) => item.id === saved.id ? saved : item) : [saved, ...rows]));
    } else if (this.tab() === 'purchaseInvoices') {
      if (this.form.controls.purchaseInvoiceNumber.invalid || this.form.controls.supplierId.invalid) { this.form.markAllAsTouched(); return; }
      const req = row && 'purchaseInvoiceNumber' in row ? this.api.updatePurchaseInvoice(row.id, { issueDate: v.issueDate, dueDate: this.optional(v.dueDate), supplierInvoiceNumber: this.optional(v.supplierInvoiceNumber), notes: this.optional(v.invoiceNotes), rowVersion: row.rowVersion }) : this.api.createPurchaseInvoice({ supplierId: v.supplierId, purchaseInvoiceNumber: v.purchaseInvoiceNumber.trim(), issueDate: v.issueDate, projectId: this.optionalId(v.projectId), supplierInvoiceNumber: this.optional(v.supplierInvoiceNumber), dueDate: this.optional(v.dueDate), notes: this.optional(v.invoiceNotes) });
      this.persist(req, (saved: PurchaseInvoiceRecord) => this.purchaseInvoices.update((rows) => row ? rows.map((item) => item.id === saved.id ? saved : item) : [saved, ...rows]));
    } else {
      if (this.form.controls.branchCode.invalid || this.form.controls.branchName.invalid) { this.form.markAllAsTouched(); return; }
      const req = row && 'branchCode' in row ? this.api.updateBranch(row.id, { name: v.branchName.trim(), address: this.optional(v.branchAddress), city: this.optional(v.branchCity), rowVersion: row.rowVersion }) : this.api.createBranch({ branchCode: v.branchCode.trim(), name: v.branchName.trim(), address: this.optional(v.branchAddress), city: this.optional(v.branchCity) });
      this.persist(req, (saved: BranchRecord) => this.branches.update((rows) => row ? rows.map((item) => item.id === saved.id ? saved : item) : [saved, ...rows]));
    }
  }
  addItem(invoice: PurchaseInvoiceRecord): void { this.selectedInvoice.set(invoice); this.errorKey.set(null); this.itemForm.reset({ description: '', quantity: 1, unitPrice: 0, discountAmount: 0, taxAmount: 0 }); this.itemFormOpen.set(true); }
  saveItem(): void { const invoice = this.selectedInvoice(); const v = this.itemForm.getRawValue(); if (!invoice) return; if (this.itemForm.invalid) { this.itemForm.markAllAsTouched(); return; } this.saving.set(true); this.api.addPurchaseInvoiceItem(invoice.id, { description: v.description.trim(), quantity: v.quantity, unitPrice: v.unitPrice, discountAmount: v.discountAmount, taxAmount: v.taxAmount, lineTotal: null, rowVersion: invoice.rowVersion }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.itemFormOpen.set(false); this.saving.set(false); this.load(); }, error: (error: HttpErrorResponse) => { this.errorKey.set(error.status === 409 ? 'procurement.conflict' : 'procurement.actionError'); this.saving.set(false); } }); }
  postInvoice(row: PurchaseInvoiceRecord): void { this.api.postPurchaseInvoice(row.id, row.rowVersion, new Date().toISOString()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (saved) => this.purchaseInvoices.update((rows) => rows.map((item) => item.id === saved.id ? saved : item)), error: () => this.load() }); }
  cancelInvoice(row: PurchaseInvoiceRecord): void { this.api.cancelPurchaseInvoice(row.id, row.rowVersion).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (saved) => this.purchaseInvoices.update((rows) => rows.map((item) => item.id === saved.id ? saved : item)), error: () => this.load() }); }
  money(value: number): string { return new Intl.NumberFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', { style: 'currency', currency: 'SAR', maximumFractionDigits: 2 }).format(value); }
  date(value: string): string { return new Intl.DateTimeFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium' }).format(new Date(value)); }
  t(key: TranslationKey): string { return this.language.translate(key); }
  private persist<T>(request: import('rxjs').Observable<T>, apply: (value: T) => void): void { this.saving.set(true); request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (value) => { apply(value); this.saving.set(false); this.formOpen.set(false); this.enableImmutable(); }, error: (error: HttpErrorResponse) => { this.errorKey.set(error.status === 409 ? 'procurement.conflict' : 'procurement.saveError'); this.saving.set(false); } }); }
  private fail(error: HttpErrorResponse): void { this.failed.set(true); this.forbidden.set(this.forbidden() || error.status === 403); }
  private query(): string { return this.searchTerm().trim().toLocaleLowerCase(); }
  private today(): string { return new Date().toISOString().slice(0, 10); }
  private dateInput(value: string | null): string { return value?.slice(0, 10) ?? ''; }
  private optional(value: string): string | null { return value.trim() || null; }
  private optionalId(value: number): number | null { return value > 0 ? value : null; }
  private enableImmutable(): void { this.form.controls.supplierCode.enable(); this.form.controls.branchCode.enable(); this.form.controls.purchaseInvoiceNumber.enable(); this.form.controls.supplierId.enable(); this.form.controls.projectId.enable(); }
  private reset(): void { this.enableImmutable(); this.form.reset({ supplierCode: '', supplierName: '', phoneNumber: '', email: '', address: '', city: '', taxNumber: '', commercialRegister: '', supplierNotes: '', purchaseInvoiceNumber: '', supplierId: 0, projectId: 0, issueDate: this.today(), dueDate: '', supplierInvoiceNumber: '', invoiceNotes: '', branchCode: '', branchName: '', branchAddress: '', branchCity: '' }); }
}
