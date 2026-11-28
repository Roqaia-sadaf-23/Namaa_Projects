export interface CustomerRecord {
  id: number;
  customerCode: string;
  name: string;
  customerType: string;
  email: string | null;
  phoneNumber: string | null;
  address: string | null;
  city: string | null;
  taxNumber: string | null;
  commercialRegister: string | null;
  source: string | null;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  rowVersion: string;
}

export interface CreateCustomerRequest { customerCode: string; name: string; customerType: string; }
export interface UpdateCustomerRequest {
  name: string;
  customerType: string;
  email: string | null;
  phoneNumber: string | null;
  address: string | null;
  city: string | null;
  taxNumber: string | null;
  commercialRegister: string | null;
  source: string | null;
  notes: string | null;
  rowVersion: string;
}

export interface CustomerContactRecord {
  id: number;
  customerId: number;
  fullName: string;
  jobTitle: string | null;
  email: string | null;
  phoneNumber: string | null;
  isPrimary: boolean;
  createdAt: string;
}

export interface SaveCustomerContactRequest {
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  jobTitle: string | null;
  isPrimary: boolean;
}
