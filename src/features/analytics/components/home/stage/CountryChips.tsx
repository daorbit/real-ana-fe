import { FlagImage } from "@/features/analytics/components/home/FlagImage";
import { isCountry } from "@/features/analytics/lib/homeMetrics";
import { num } from "@/shared/lib";
import { countryShortName } from "@/shared/lib/countries";
import classes from "@/features/analytics/components/home/stage/homeStage.module.css";

const MAX_CHIPS = 30;

type Props = {
  countries: Map<string, number>;
  focus: string | null;
  onChoose: (code: string | null) => void;
};

export function CountryChips({ countries, focus, onChoose }: Props) {
  const rows = [...countries]
    .filter(([code]) => isCountry(code))
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_CHIPS);

  return (
    <div className={classes.chips} role="group" aria-label="Zoom to a country">
      <button type="button" aria-pressed={!focus} onClick={() => onChoose(null)}>
        World
      </button>
      {rows.map(([code, count]) => (
        <button key={code} type="button" aria-pressed={focus === code} onClick={() => onChoose(code)}>
          <FlagImage code={code} />
          {countryShortName(code)} <b>{num(count)}</b>
        </button>
      ))}
    </div>
  );
}
