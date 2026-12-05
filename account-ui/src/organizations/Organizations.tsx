import { BuildingComplexIcon } from "lucide-react";

import { useTranslation } from "react-i18next";
import { getUserOrganizations } from "@/api/methods";
import type { OrganizationRepresentation } from "@/api/representations";
import { Page } from "@/components/page/Page";
import { EmptyRow, Section } from "@/components/page/Section";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useEnvironment } from "@/root/KeycloakContext";
import { usePromise } from "@/utils/usePromise";
import { OrganizationsLoading, usePageHeader } from "@/components/page/skeletons";
import { useCachedState } from "@/utils/useCachedState";

export default function Organizations() {
  const { t } = useTranslation();
  const context = useEnvironment();
  const [organizations, setOrganizations] =
    useCachedState<OrganizationRepresentation[]>("organizations");
  usePromise((signal) => getUserOrganizations({ signal, context }), setOrganizations);

  const header = usePageHeader("organizations");
  if (!organizations) return <OrganizationsLoading />;

  return (
    <Page {...header}>
      <Section id="organizations" aria-label={t("organizations")}>
        {organizations.length === 0 ? (
          <EmptyRow
            icon={BuildingComplexIcon}
            message={t("emptyUserOrganizations")}
            description={t("emptyUserOrganizationsInstructions")}
          />
        ) : (
          <Table aria-label={t("organizations")}>
            <TableHeader>
              <TableRow>
                <TableHead>{t("name")}</TableHead>
                <TableHead>{t("domains")}</TableHead>
                <TableHead>{t("description")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {organizations.map((org) => (
                <TableRow key={org.id ?? org.name}>
                  <TableCell className="font-medium">{org.name}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {org.domains?.map((domain) => {
                        const name = typeof domain === "string" ? domain : domain.name;
                        return (
                          <Badge key={name} variant="secondary">
                            {name}
                          </Badge>
                        );
                      })}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-normal text-muted-foreground">
                    {org.description}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>
    </Page>
  );
}
