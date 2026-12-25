import classes from "@/features/analytics/components/home/homeBoard.module.css";

export function FlagImage({ code }: { code: string }) {
  if (!/^[a-z]{2}$/i.test(code)) return <span className={classes.flag} aria-hidden />;
  return <img src={`/flags/${code.toLowerCase()}.svg`} alt="" loading="lazy" className={classes.flag} />;
}
