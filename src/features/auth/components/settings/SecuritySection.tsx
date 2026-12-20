import { AccountActivityPanel } from "./AccountActivityPanel";
import { DeleteAccountPanel } from "./DeleteAccountPanel";
import { PasswordPanel } from "./PasswordPanel";
import { ScreenLockPanel } from "./ScreenLockPanel";
import { SecurityGroup } from "./SecurityGroup";
import { SessionsPanel } from "./SessionsPanel";
import { TwoFactorPanel } from "./TwoFactorPanel";
import classes from "./Security.module.css";

export function SecuritySection() {
  return (
    <div className={classes.stack}>
      <SecurityGroup>
        <PasswordPanel />
        <TwoFactorPanel />
        <ScreenLockPanel />
      </SecurityGroup>
      <SessionsPanel />
      <AccountActivityPanel />
      <DeleteAccountPanel />
    </div>
  );
}
