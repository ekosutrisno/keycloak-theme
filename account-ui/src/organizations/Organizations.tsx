import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getUserOrganizations } from "@/api/methods";
import type { OrganizationRepresentation } from "@/api/representations";
import { Page } from "@/components/page/Page";
import { Section } from "@/components/page/Section";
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
import { Spinner } from "@/root/LoadingScreen";
import { usePromise } from "@/utils/usePromise";

export default function Organizations() {
  const { t } = useTranslation();
  const context = useEnvironment();
  const [organizations, setOrganizations] = useState<OrganizationRepresentation[]>();
  usePromise((signal) => getUserOrganizations({ signal, context }), setOrganizations);

  if (!organizations) return <Spinner />;

  return (
    <Page title={t("organizations")} description={t("organizationDescription")}>
      <Section id="organizations">
        {organizations.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="font-medium">{t("emptyUserOrganizations")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("emptyUserOrganizationsInstructions")}
            </p>
          </div>
        ) : (
          <Table aria-label={t("organizations")}>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-5">{t("name")}</TableHead>
                <TableHead>{t("domains")}</TableHead>
                <TableHead className="pe-5">{t("description")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {organizations.map((org) => (
                <TableRow key={org.id ?? org.name}>
                  <TableCell className="ps-5 font-medium">{org.name}</TableCell>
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
                  <TableCell className="pe-5 whitespace-normal text-muted-foreground">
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
