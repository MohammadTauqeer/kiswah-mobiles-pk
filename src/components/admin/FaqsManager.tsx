"use client";

import { Edit, Plus, Trash2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { FAQEntryDTO } from "@/services/faq.service";

interface FaqsManagerProps {
  initialFaqs: FAQEntryDTO[];
}

export function FaqsManager({
  initialFaqs,
}: FaqsManagerProps): React.ReactElement {
  const [items, setItems] = React.useState<FAQEntryDTO[]>(initialFaqs);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<FAQEntryDTO | null>(null);
  const [saving, setSaving] = React.useState(false);

  const [category, setCategory] = React.useState("Delivery & Pickup");
  const [question, setQuestion] = React.useState("");
  const [answer, setAnswer] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState(0);
  const [isPublished, setIsPublished] = React.useState(true);

  function openCreate(): void {
    setEditing(null);
    setCategory("Delivery & Pickup");
    setQuestion("");
    setAnswer("");
    setSortOrder(items.length + 1);
    setIsPublished(true);
    setDialogOpen(true);
  }

  function openEdit(faq: FAQEntryDTO): void {
    setEditing(faq);
    setCategory(faq.category);
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setSortOrder(faq.sortOrder);
    setIsPublished(faq.isPublished);
    setDialogOpen(true);
  }

  async function refreshList(): Promise<void> {
    const res = await fetch("/api/admin/faqs");
    if (res.ok) {
      const json = (await res.json()) as { faqs: FAQEntryDTO[] };
      setItems(json.faqs);
    }
  }

  async function handleSave(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        category,
        question,
        answer,
        sortOrder: Number(sortOrder) || 0,
        isPublished,
      };
      const url = editing
        ? `/api/admin/faqs/${editing.id}`
        : "/api/admin/faqs";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        toast.error(json.message ?? "Unable to save FAQ.");
        return;
      }
      toast.success(editing ? "FAQ updated." : "FAQ created.");
      setDialogOpen(false);
      await refreshList();
    } catch {
      toast.error("Network error saving FAQ.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(faq: FAQEntryDTO): Promise<void> {
    if (!window.confirm(`Delete FAQ "${faq.question}"?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/faqs/${faq.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { message?: string };
        toast.error(json.message ?? "Unable to delete FAQ.");
        return;
      }
      toast.success("FAQ deleted.");
      await refreshList();
    } catch {
      toast.error("Network error deleting FAQ.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Customer Help Center
          </p>
          <h1 className="text-2xl font-bold text-[#FAFAFA]">
            FAQs ({items.length})
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Manage Storefront FAQ entries for Karachi delivery, Store Pickup,
            payments, and PTA warranties.
          </p>
        </div>

        <Button type="button" variant="emerald" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Add FAQ
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-10 text-center text-sm text-[#A1A1AA]">
              No FAQs found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Question & Answer</TableHead>
                  <TableHead>Sort</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((faq) => (
                  <TableRow key={faq.id}>
                    <TableCell>
                      <Badge variant="default" className="text-[10px]">
                        {faq.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-lg">
                      <div className="font-medium text-[#FAFAFA]">
                        {faq.question}
                      </div>
                      <div className="mt-1 line-clamp-2 text-xs text-[#A1A1AA]">
                        {faq.answer}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {faq.sortOrder}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={faq.isPublished ? "emerald" : "secondary"}
                      >
                        {faq.isPublished ? "Published" : "Hidden"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(faq)}
                          aria-label="Edit FAQ"
                        >
                          <Edit className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(faq)}
                          aria-label="Delete FAQ"
                          className="text-[#FCA5A5] hover:text-[#EF4444]"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="dark max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit FAQ" : "Add FAQ Entry"}</DialogTitle>
            <DialogDescription>
              Published FAQs appear immediately on `/faqs`.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="faq-cat">Category *</Label>
                <Input
                  id="faq-cat"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="faq-sort">Sort Order</Label>
                <Input
                  id="faq-sort"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="faq-q">Question *</Label>
              <Input
                id="faq-q"
                required
                minLength={5}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="faq-a">Answer *</Label>
              <Textarea
                id="faq-a"
                required
                minLength={10}
                rows={4}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="size-4 accent-[#10B981]"
              />
              Publish on Storefront
            </label>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="emerald" disabled={saving}>
                {saving ? "Saving..." : "Save FAQ"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
