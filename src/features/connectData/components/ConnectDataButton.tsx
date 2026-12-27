import { Link } from "react-router-dom";
import { Button, type ButtonProps } from "@mantine/core";
import { Plug } from "lucide-react";
import { CONNECT_DATA_PATH } from "@/features/connectData/lib/sources";

export function ConnectDataButton(props: Pick<ButtonProps, "h" | "px" | "fullWidth">) {
  return (
    <Button component={Link} to={CONNECT_DATA_PATH} leftSection={<Plug size={15} />} {...props}>
      Connect data
    </Button>
  );
}
