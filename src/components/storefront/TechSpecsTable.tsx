import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ProductSpec } from "@/schemas/catalog.schema";

interface TechSpecsTableProps {
  specs: ProductSpec[];
}

export function TechSpecsTable({
  specs,
}: TechSpecsTableProps): React.ReactElement {
  return (
    <section aria-labelledby="tech-specs-heading" className="space-y-3">
      <h2
        id="tech-specs-heading"
        className="text-xl font-bold text-foreground"
      >
        Technical Specifications
      </h2>
      {specs.length === 0 ? (
        <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
          Standard manufacturer specifications apply. Contact our Korangi
          Crossing store for compatibility details.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-1/3">Specification</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {specs.map((spec) => (
                <TableRow key={`${spec.label}-${spec.value}`}>
                  <TableCell className="font-medium text-muted-foreground">
                    {spec.label}
                  </TableCell>
                  <TableCell className="text-foreground">{spec.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
