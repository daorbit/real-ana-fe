import { Link } from "react-router-dom";
import { Button } from "@mantine/core";
import { Plus } from "lucide-react";
import { ADD_SITE_PATH } from "@/features/workspace/paths";
import { ConnectStart } from "@/features/integrations/components/serviceAccount/ConnectStart";

export function SearchNoSiteStart({ canEdit }: { canEdit: boolean }) {
  return (
    <ConnectStart
      logo="/brands/google-search-console.svg"
      title="See how people find you on Google"
      text={
        canEdit
          ? "Add your website first. Then connect Google Search Console to see the searches that bring visitors in, where you rank and which pages Google has indexed."
          : "This workspace has no website yet. Once an editor adds one and Search Console is connected, its search data shows up here for everyone."
      }
      action={
        canEdit ? (
          <Button component={Link} to={ADD_SITE_PATH} size="md" leftSection={<Plus size={16} />}>
            Add your website
          </Button>
        ) : undefined
      }
    />
  );
}
