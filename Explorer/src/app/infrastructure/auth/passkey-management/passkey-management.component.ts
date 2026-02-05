import { Component, OnInit } from '@angular/core';
import { PasskeyService } from '../passkey.service';
import { PasskeyCredential } from '../model/passkey.model';
import { AuthService } from '../auth.service';

@Component({
  selector: 'xp-passkey-management',
  templateUrl: './passkey-management.component.html',
  styleUrls: ['./passkey-management.component.css']
})
export class PasskeyManagementComponent implements OnInit {
  passkeys: PasskeyCredential[] = [];
  passkeySupported = false;
  loading = false;
  registering = false;
  newDeviceName = '';
  editingId: number | null = null;
  editName = '';

  constructor(
    private passkeyService: PasskeyService,
    private authService: AuthService
  ) {
    this.passkeySupported = this.passkeyService.isPasskeySupported();
  }

  ngOnInit(): void {
    this.loadPasskeys();
  }

  loadPasskeys(): void {
    this.loading = true;
    this.passkeyService.getUserPasskeys().subscribe({
      next: (passkeys) => {
        this.passkeys = passkeys;
        this.loading = false;
      },
      error: (e) => {
        console.error(e);
        this.loading = false;
      }
    });
  }

  async registerNewPasskey(): Promise<void> {
    this.registering = true;
    try {
      await this.passkeyService.registerPasskey(
        this.newDeviceName || undefined,
        this.authService.user$
      );
      this.newDeviceName = '';
      this.loadPasskeys();
    } catch (e: any) {
      console.error(e);
      if (e.name !== 'NotAllowedError') {
        alert('Failed to register passkey');
      }
    } finally {
      this.registering = false;
    }
  }

  startEditing(passkey: PasskeyCredential): void {
    this.editingId = passkey.id;
    this.editName = passkey.deviceName || '';
  }

  cancelEditing(): void {
    this.editingId = null;
    this.editName = '';
  }

  saveRename(passkey: PasskeyCredential): void {
    if (!this.editName.trim()) return;
    this.passkeyService.renamePasskey(passkey.id, this.editName.trim()).subscribe({
      next: (updated) => {
        const idx = this.passkeys.findIndex(p => p.id === passkey.id);
        if (idx >= 0) this.passkeys[idx] = updated;
        this.editingId = null;
        this.editName = '';
      },
      error: (e) => {
        console.error(e);
        alert('Failed to rename passkey');
      }
    });
  }

  deletePasskey(passkey: PasskeyCredential): void {
    if (!confirm('Are you sure you want to delete this passkey?')) return;
    this.passkeyService.deletePasskey(passkey.id).subscribe({
      next: () => {
        this.passkeys = this.passkeys.filter(p => p.id !== passkey.id);
      },
      error: (e) => {
        console.error(e);
        alert('Failed to delete passkey');
      }
    });
  }
}
