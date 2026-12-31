import { AccountDeparture } from '@/core/domain/account/AccountDeparture';
import type { AuthUser, PasswordChangeForm } from '@/core/domain/auth/model';
import { validatePasswordChange } from '@/core/domain/auth/validation';
import type { Household } from '@/core/domain/household/model';
import { fail, ok, type Result } from '@/core/shared/errors';
import type { AccountPorts, AccountUseCasesInterface } from './interface';

export class AccountUseCases implements AccountUseCasesInterface {
  readonly #ports: AccountPorts;

  constructor(ports: AccountPorts) {
    this.#ports = ports;
  }

  async changePassword(form: PasswordChangeForm): Promise<Result<void>> {
    const valid = validatePasswordChange(form);
    if (!valid.ok) {
      return valid;
    }
    const confirmed = await this.#confirm(form.current);
    return confirmed.ok ? this.#ports.auth.changePassword(valid.value) : confirmed;
  }

  async sendPasswordLink(): Promise<Result<string>> {
    const email = this.#ports.currentUser()?.email;
    if (!email) {
      return fail('auth-failed');
    }
    const sent = await this.#ports.auth.sendPasswordReset(email);
    return sent.ok ? ok(email) : sent;
  }

  async prepareRemoval(): Promise<void> {
    if (this.#ports.currentUser()?.hasPassword === false) {
      await this.#ports.auth.prepareGoogleConfirmation();
    }
  }

  async remove(password: string): Promise<Result<void>> {
    const user = this.#ports.currentUser();
    if (!user) {
      return fail('auth-failed');
    }
    if (user.hasPassword && !password) {
      return fail('auth-password-empty');
    }
    const flushed = await this.#ports.flush();
    if (!flushed.ok) {
      return flushed;
    }
    const confirmed = await this.#confirm(user.hasPassword ? password : null);
    if (!confirmed.ok) {
      return confirmed;
    }
    this.#ports.store.close();
    const erased = await this.#eraseData(user);
    const removed = erased.ok ? await this.#ports.auth.deleteAccount() : erased;
    if (!removed.ok) {
      this.#ports.store.open(user.id, user.email);
    }
    return removed;
  }

  async #confirm(password: string | null): Promise<Result<void>> {
    const confirmed = await this.#ports.auth.confirmIdentity(password);
    return !confirmed.ok && confirmed.error.code === 'auth-invalid-credentials'
      ? fail('auth-password-wrong')
      : confirmed;
  }

  async #eraseData({ id, email }: AuthUser): Promise<Result<void>> {
    const homes = await this.#ports.households.listFor(id);
    if (!homes.ok) {
      return homes;
    }
    for (const home of homes.value) {
      const left = await this.#leave(home, id);
      if (!left.ok) {
        return left;
      }
    }
    return email ? this.#ports.friends.forget(email.toLowerCase()) : ok(undefined);
  }

  async #leave(household: Household, userId: string): Promise<Result<void>> {
    const { kind, successor } = new AccountDeparture(household, userId);
    if (successor) {
      return this.#ports.households.handOver(household, successor.id);
    }
    if (kind === 'leave') {
      return this.#ports.households.removeMember(household, userId);
    }
    const ended = await this.#ports.friends.endAll(household.id);
    const withdrawn = ended.ok ? await this.#ports.links.withdrawAll(household.id) : ended;
    return withdrawn.ok ? this.#ports.households.erase(household.id) : withdrawn;
  }
}
