import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserRecord } from '../../../../core/models/user.model';
import { UserApi } from '../../../../core/services/user-api';
import { RoleApi } from '../../../../core/services/role-api';
import { AuthService } from '../../../../core/auth/auth.service';
import { HrDirectory } from './hr-directory';

const USERS: UserRecord[] = [
  { id: 5, roleId: 3, fullName: 'Amina Saleh', email: 'amina@example.test', phoneNumber: null, isActive: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: null, rowVersion: 'AQID' },
  { id: 6, roleId: 2, fullName: 'Omar Hassan', email: null, phoneNumber: '+966555000000', isActive: false, createdAt: '2026-02-01T00:00:00Z', updatedAt: null, rowVersion: 'BAUG' },
];

describe('HrDirectory', () => {
  const getUsers = vi.fn();
  const updateUser = vi.fn();

  beforeEach(async () => {
    getUsers.mockReset().mockReturnValue(of(USERS));
    updateUser.mockReset().mockImplementation((id: number, request: Omit<UserRecord, 'id' | 'createdAt' | 'updatedAt'>) => of({ ...USERS.find((user) => user.id === id)!, ...request }));
    await TestBed.configureTestingModule({
      imports: [HrDirectory],
      providers: [provideZonelessChangeDetection(), { provide: UserApi, useValue: { getUsers, updateUser } }, { provide: RoleApi, useValue: { getRoles: () => of([]) } }, { provide: AuthService, useValue: { hasAnyRole: () => false } }],
    }).compileComponents();
  });

  it('derives account counts and filters the directory', () => {
    const fixture = TestBed.createComponent(HrDirectory);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    expect(page.users()).toHaveLength(2);
    expect(page.activeCount()).toBe(1);
    expect(page.inactiveCount()).toBe(1);
    expect(page.roleCount()).toBe(2);
    page.setSearch('omar');
    expect(page.filteredUsers().map((user) => user.id)).toEqual([6]);
  });

  it('submits the concurrency token and unchanged role with edits', () => {
    const fixture = TestBed.createComponent(HrDirectory);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    page.beginEdit(USERS[0]);
    page.form.controls.fullName.setValue('Amina Saleh Updated');
    page.save();
    expect(updateUser).toHaveBeenCalledWith(5, {
      roleId: 3, fullName: 'Amina Saleh Updated', email: 'amina@example.test', phoneNumber: null,
      isActive: true, rowVersion: 'AQID',
    });
    expect(page.saveSuccess()).toBe(true);
  });
});
