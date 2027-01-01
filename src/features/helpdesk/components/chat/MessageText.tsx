import classes from "./MessageItem.module.css";

const URL_PATTERN = /(https?:\/\/[^\s<>()\x22\x27]+)/g;

export function MessageText({ text }: { text: string }) {
  return (
    <p className={classes.text}>
      {text.split(URL_PATTERN).map((part, index) =>
        index % 2 ? (
          <a key={index} href={part} target="_blank" rel="noopener noreferrer" className={classes.link}>
            {part}
          </a>
        ) : (
          part
        )
      )}
    </p>
  );
}
