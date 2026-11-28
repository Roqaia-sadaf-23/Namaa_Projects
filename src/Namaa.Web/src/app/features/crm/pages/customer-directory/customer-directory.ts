import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomerContactRecord, CustomerRecord, SaveCustomerContactRequest } from '../../../../core/models/customer.model';
import { CustomerApi } from '../../../../core/services/customer-api';
import { LanguageService } from '../../../../core/i18n/language.service';
import { TranslationKey } from '../../../../core/i18n/translations';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-customer-directory', standalone: true, imports: [ReactiveFormsModule, RouterLink], templateUrl: './customer-directory.html',
  styleUrl: './customer-directory.scss', changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerDirectory {
  protected readonly language = inject(LanguageService);
  private readonly api = inject(CustomerApi);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  readonly customers = signal<CustomerRecord[]>([]);
  readonly contacts = signal<CustomerContactRecord[]>([]);
  readonly selectedCustomer = signal<CustomerRecord | null>(null);
  readonly editingCustomer = signal<CustomerRecord | null>(null);
  readonly editingContact = signal<CustomerContactRecord | null>(null);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly forbidden = signal(false);
  readonly saving = signal(false);
  readonly formOpen = signal(false);
  readonly contactFormOpen = signal(false);
  readonly searchTerm = signal('');
  readonly formError = signal<TranslationKey | null>(null);
  readonly contactError = signal<TranslationKey | null>(null);
  readonly filteredCustomers = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    return this.customers().filter((customer) => !query || [customer.customerCode, customer.name, customer.email ?? '', customer.city ?? ''].some((value) => value.toLocaleLowerCase().includes(query)));
  });

  readonly form = this.fb.nonNullable.group({
    customerCode: ['', [Validators.required, Validators.maxLength(30)]], name: ['', [Validators.required, Validators.maxLength(200)]],
    customerType: ['Company', [Validators.required, Validators.maxLength(50)]], email: ['', [Validators.email, Validators.maxLength(254)]],
    phoneNumber: ['', Validators.maxLength(30)], address: ['', Validators.maxLength(500)], city: ['', Validators.maxLength(100)],
    taxNumber: ['', Validators.maxLength(50)], commercialRegister: ['', Validators.maxLength(50)], source: ['', Validators.maxLength(100)], notes: ['', Validators.maxLength(2000)],
  });
  readonly contactForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(200)]], jobTitle: ['', Validators.maxLength(100)],
    email: ['', [Validators.email, Validators.maxLength(254)]], phoneNumber: ['', Validators.maxLength(30)], isPrimary: [false],
  }, { validators: (group) => group.get('email')?.value?.trim() || group.get('phoneNumber')?.value?.trim() ? null : { contactRequired: true } });

  constructor() { this.load(); }
  load(): void {
    this.loading.set(true); this.failed.set(false); this.forbidden.set(false);
    this.api.getCustomers().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (customers) => { this.customers.set(customers); this.loading.set(false); },
      error: (error: HttpErrorResponse) => { this.forbidden.set(error.status === 403); this.failed.set(true); this.loading.set(false); },
    });
  }
  setSearch(value: string): void { this.searchTerm.set(value); }
  setSearchFromEvent(event: Event): void { this.setSearch((event.target as HTMLInputElement).value); }
  closeContactForm(): void { if (!this.saving()) this.contactFormOpen.set(false); }
  openCreate(): void {
    this.editingCustomer.set(null); this.formError.set(null); this.form.reset({ customerCode: '', name: '', customerType: 'Company', email: '', phoneNumber: '', address: '', city: '', taxNumber: '', commercialRegister: '', source: '', notes: '' }); this.formOpen.set(true);
  }
  openEdit(customer: CustomerRecord): void {
    this.editingCustomer.set(customer); this.formError.set(null);
    this.form.reset({ customerCode: customer.customerCode, name: customer.name, customerType: customer.customerType, email: customer.email ?? '', phoneNumber: customer.phoneNumber ?? '', address: customer.address ?? '', city: customer.city ?? '', taxNumber: customer.taxNumber ?? '', commercialRegister: customer.commercialRegister ?? '', source: customer.source ?? '', notes: customer.notes ?? '' });
    this.form.controls.customerCode.disable(); this.formOpen.set(true);
  }
  closeForm(): void { if (!this.saving()) { this.formOpen.set(false); this.form.controls.customerCode.enable(); } }
  saveCustomer(): void {
    if (this.form.invalid || this.saving()) { this.form.markAllAsTouched(); return; }
    const value = this.form.getRawValue(); const current = this.editingCustomer(); this.saving.set(true); this.formError.set(null);
    const request = current ? this.api.updateCustomer(current.id, {
      name: value.name.trim(), customerType: value.customerType.trim(), email: this.optional(value.email), phoneNumber: this.optional(value.phoneNumber), address: this.optional(value.address), city: this.optional(value.city),
      taxNumber: this.optional(value.taxNumber), commercialRegister: this.optional(value.commercialRegister), source: this.optional(value.source), notes: this.optional(value.notes), rowVersion: current.rowVersion,
    }) : this.api.createCustomer({ customerCode: value.customerCode.trim(), name: value.name.trim(), customerType: value.customerType.trim() });
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => { this.customers.update((rows) => current ? rows.map((row) => row.id === saved.id ? saved : row) : [saved, ...rows]); this.saving.set(false); this.formOpen.set(false); this.form.controls.customerCode.enable(); },
      error: (error: HttpErrorResponse) => { this.formError.set(error.status === 409 ? 'crm.conflict' : 'crm.saveError'); this.saving.set(false); },
    });
  }
  openContacts(customer: CustomerRecord): void {
    this.selectedCustomer.set(customer); this.contacts.set([]); this.contactFormOpen.set(false); this.contactError.set(null);
    this.api.getContacts(customer.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (contacts) => this.contacts.set(contacts), error: () => this.contactError.set('crm.contactLoadError') });
  }
  openAddContact(): void { this.editingContact.set(null); this.contactError.set(null); this.contactForm.reset({ fullName: '', jobTitle: '', email: '', phoneNumber: '', isPrimary: false }); this.contactFormOpen.set(true); }
  openEditContact(contact: CustomerContactRecord): void { this.editingContact.set(contact); this.contactError.set(null); this.contactForm.reset({ fullName: contact.fullName, jobTitle: contact.jobTitle ?? '', email: contact.email ?? '', phoneNumber: contact.phoneNumber ?? '', isPrimary: contact.isPrimary }); this.contactFormOpen.set(true); }
  saveContact(): void {
    const customer = this.selectedCustomer();
    if (!customer) return;
    if (this.contactForm.invalid || this.saving()) { this.contactForm.markAllAsTouched(); return; }
    const value = this.contactForm.getRawValue(); const current = this.editingContact();
    const request: SaveCustomerContactRequest = { fullName: value.fullName.trim(), jobTitle: this.optional(value.jobTitle), email: this.optional(value.email), phoneNumber: this.optional(value.phoneNumber), isPrimary: value.isPrimary };
    this.saving.set(true); this.contactError.set(null);
    const save = current ? this.api.updateContact(customer.id, current.id, request) : this.api.addContact(customer.id, request);
    save.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => { this.contacts.update((rows) => current ? rows.map((row) => row.id === saved.id ? saved : row) : [saved, ...rows]); this.contactFormOpen.set(false); this.saving.set(false); },
      error: () => { this.contactError.set('crm.contactSaveError'); this.saving.set(false); },
    });
  }
  closeContacts(): void { this.selectedCustomer.set(null); this.contacts.set([]); }
  t(key: TranslationKey): string { return this.language.translate(key); }
  formatDate(value: string): string { return new Intl.DateTimeFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium' }).format(new Date(value)); }
  isCustomerInvalid(name: 'customerCode' | 'name' | 'customerType' | 'email'): boolean { const control = this.form.controls[name]; return control.invalid && (control.touched || control.dirty); }
  private optional(value: string): string | null { const normalized = value.trim(); return normalized || null; }
}
