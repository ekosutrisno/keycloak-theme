import { Trans } from "react-i18next";
import type { Permission } from "@/api/representations";

/** "Shared with <b>alice</b> and <b>2</b> others", from Keycloak's plural message. */
export function SharedWith({ permissions = [] }: { permissions?: Permission[] }) {
  return (
    <p
      className="text-sm text-muted-foreground"
      data-testid={`shared-with-${permissions.length ? permissions.map((p) => p.username).join(",") : "none"}`}
    >
      <Trans
        i18nKey="resourceSharedWith"
        count={permissions.length}
        values={{ username: permissions[0]?.username, other: permissions.length - 1 }}
        components={{
          0: <strong className="font-medium text-foreground" />,
          1: <strong className="font-medium text-foreground" />,
        }}
      />
    </p>
  );
}
