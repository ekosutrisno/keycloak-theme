import { type ComponentType, lazy, Suspense, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useEnvironment } from "@/root/KeycloakContext";
import { GenericPageSkeleton } from "@/components/page/skeletons";
import type { ContentComponentParams } from "@/routes";
import { joinPath } from "@/utils/joinPath";
import { usePromise } from "@/utils/usePromise";
import { fetchContentJson, type MenuItem } from "./fetchContent";

function findModule(items: MenuItem[], componentId: string): string | undefined {
  for (const item of items) {
    if ("path" in item && item.path.endsWith(componentId) && item.modulePath) {
      return item.modulePath;
    }
    if ("children" in item) {
      const found = findModule(item.children, componentId);
      if (found) return found;
    }
  }
  return undefined;
}

/**
 * A custom page listed in content.json with a `modulePath`: an ES module in the
 * theme's resources whose default export is a React component. This console bundles
 * its own React 19, so the module must bring its own UI (it can't import PatternFly).
 */
export default function ContentComponent() {
  const context = useEnvironment();
  const { componentId } = useParams<ContentComponentParams>();
  const [items, setItems] = useState<MenuItem[]>();
  usePromise((signal) => fetchContentJson({ signal, context }), setItems);

  const modulePath = useMemo(
    () => (items && componentId ? findModule(items, componentId) : undefined),
    [items, componentId],
  );
  const Element = useMemo(
    () =>
      modulePath
        ? lazy<ComponentType>(
            () => import(/* @vite-ignore */ joinPath(context.environment.resourceUrl, modulePath)),
          )
        : undefined,
    [modulePath, context.environment.resourceUrl],
  );

  if (!items) return <GenericPageSkeleton />;
  if (!Element) return null;
  return (
    <Suspense fallback={<GenericPageSkeleton />}>
      <Element />
    </Suspense>
  );
}
