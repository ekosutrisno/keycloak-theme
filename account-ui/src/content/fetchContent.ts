import type { CallOptions } from "@/api/request";
import type { Feature } from "@/environment";
import { joinPath } from "@/utils/joinPath";

export type RootMenuItem = {
  id?: string;
  label: string;
  path: string;
  isVisible?: keyof Feature;
  /** A custom page module in the theme's resources (see ContentComponent). */
  modulePath?: string;
};

export type MenuItemWithChildren = {
  label: string;
  children: MenuItem[];
  isVisible?: keyof Feature;
};

export type MenuItem = RootMenuItem | MenuItemWithChildren;

/** The navigation, from the theme's content.json (as in Keycloak's console). */
export async function fetchContentJson({ signal, context }: CallOptions): Promise<MenuItem[]> {
  const response = await fetch(joinPath(context.environment.resourceUrl, "content.json"), {
    signal,
  });
  return (await response.json()) as MenuItem[];
}

export const isVisible = (item: MenuItem, features: Feature) =>
  item.isVisible ? features[item.isVisible] : true;
