import { TextInput } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { PhoneInput } from "@/shared/ui/PhoneInput";
import type { ProfileForm } from "./useProfileForm";
import classes from "./Profile.module.css";

const nameRequired = (s: string) => (s.trim() ? null : "settings.firstNameRequired");

export function ProfileFields({ form }: { form: ProfileForm }) {
  const { t } = useTranslation();
  const {
    firstName,
    setFirstName,
    lastName,
    setLastName,
    phoneCountry,
    setPhoneCountry,
    phoneLocal,
    setPhoneLocal,
    errors,
    clearIfValid,
    validateOnBlur,
    errText,
  } = form;

  return (
    <div className={classes.fields}>
      <TextInput
        label={t("settings.firstName")}
        autoComplete="given-name"
        value={firstName}
        onChange={(e) => {
          const v = e.currentTarget.value;
          setFirstName(v);
          clearIfValid("firstName", nameRequired, v);
        }}
        onBlur={(e) => validateOnBlur("firstName", nameRequired, e.currentTarget.value)}
        error={errText(errors.firstName)}
      />
      <TextInput
        label={t("settings.lastName")}
        autoComplete="family-name"
        value={lastName}
        onChange={(e) => setLastName(e.currentTarget.value)}
      />
      <PhoneInput
        label={t("settings.mobile")}
        country={phoneCountry}
        onCountry={setPhoneCountry}
        local={phoneLocal}
        onLocal={setPhoneLocal}
        error={errText(errors.mobile)}
      />
    </div>
  );
}
