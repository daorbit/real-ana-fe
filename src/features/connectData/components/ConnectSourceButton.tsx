import { Link } from "react-router-dom";
import { Button } from "@mantine/core";
import { SourceLogo } from "@/features/connectData/components/SourceLogo";
import { SOURCES, connectPath, type SourceId } from "@/features/connectData/lib/sources";

const LOGO_SIZE = 16;

export function ConnectSourceButton({ source }: { source: SourceId }) {
  const name = SOURCES.find((item) => item.id === source)?.name;

  return (
    <Button
      component={Link}
      to={connectPath(source)}
      variant="default"
      h={36}
      px="sm"
      leftSection={<SourceLogo source={source} size={LOGO_SIZE} />}
      aria-label={`Connect ${name}`}
    >
      Connect
    </Button>
  );
}
