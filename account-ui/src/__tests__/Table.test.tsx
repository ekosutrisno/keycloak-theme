import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

afterEach(cleanup);

function renderTable(props: { stackBelow?: number; titleColumn?: number } = {}) {
  return render(
    <Table aria-label="Resources" {...props}>
      <TableHeader>
        <TableRow>
          <TableHead />
          <TableHead>Name</TableHead>
          <TableHead>Application</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>toggle</TableCell>
          <TableCell>Album</TableCell>
          <TableCell>Photoz</TableCell>
          <TableCell>actions</TableCell>
        </TableRow>
        <TableRow>
          <TableCell />
          <TableCell colSpan={3}>expanded</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
}

const cell = (text: string) => screen.getByText(text).closest("td")!;

describe("Table cards", () => {
  it("names each cell after its column, so a stacked row reads as a card", () => {
    renderTable();
    expect(cell("Album").hasAttribute("data-primary")).toBe(true);
    expect(cell("Album").dataset.label).toBeUndefined();
    expect(cell("Photoz").dataset.label).toBe("Application");
    // Unnamed: the toggle before the title stays beside it, the actions come last.
    expect(cell("toggle").dataset.label).toBeUndefined();
    expect(cell("toggle").hasAttribute("data-trailing")).toBe(false);
    expect(cell("actions").hasAttribute("data-trailing")).toBe(true);
    // A cell spanning columns belongs to no single heading.
    expect(cell("expanded").dataset.label).toBeUndefined();
  });

  it("can title the card with another column", () => {
    renderTable({ titleColumn: 2 });
    expect(cell("Photoz").hasAttribute("data-primary")).toBe(true);
    expect(cell("Album").dataset.label).toBe("Name");
  });

  it("stacks only when its container is narrower than stackBelow", () => {
    // jsdom lays nothing out: the container is 0px wide.
    renderTable({ stackBelow: 512 });
    expect(screen.getByRole("table").hasAttribute("data-stacked")).toBe(true);
    cleanup();
    renderTable({ stackBelow: 0 });
    expect(screen.getByRole("table").hasAttribute("data-stacked")).toBe(false);
  });
});
