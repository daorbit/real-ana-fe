import { CodeHighlight, CodeHighlightAdapterProvider } from "@mantine/code-highlight";
import { highlightAdapter } from "@/app/highlightAdapter";
import classes from "./richText.module.css";

export function AnswerCode({ code, language, animate }: { code: string; language: string; animate: boolean }) {
  return (
    <CodeHighlightAdapterProvider adapter={highlightAdapter}>
      <CodeHighlight
        code={code}
        language={language}
        radius="md"
        my={8}
        withCopyButton
        className={animate ? `${classes.codeBlock} ${classes.fadeIn}` : classes.codeBlock}
      />
    </CodeHighlightAdapterProvider>
  );
}
