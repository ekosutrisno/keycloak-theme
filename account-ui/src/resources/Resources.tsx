import { useTranslation } from "react-i18next";
import { Page } from "@/components/page/Page";
import { Section } from "@/components/page/Section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResourcesTab } from "./ResourcesTab";

export default function Resources() {
  const { t } = useTranslation();
  return (
    <Page title={t("resources")} description={t("resourceIntroMessage")}>
      <Tabs defaultValue="mine">
        <TabsList>
          <TabsTrigger value="mine" data-testid="myResources">
            {t("myResources")}
          </TabsTrigger>
          <TabsTrigger value="shared" data-testid="sharedWithMe">
            {t("sharedWithMe")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="mine">
          <Section>
            <ResourcesTab />
          </Section>
        </TabsContent>
        <TabsContent value="shared">
          <Section>
            <ResourcesTab isShared />
          </Section>
        </TabsContent>
      </Tabs>
    </Page>
  );
}
