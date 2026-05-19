"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Pencil, Check, X } from "lucide-react";
import { updateCollection, deleteCollection } from "@/actions/collections";

interface CollectionHeaderProps {
  collection: { id: number; name: string; description: string | null };
}

export function CollectionHeader({ collection }: CollectionHeaderProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(collection.name);
  const [desc, setDesc] = useState(collection.description || "");
  const router = useRouter();

  async function handleSave() {
    await updateCollection(collection.id, { name, description: desc || undefined });
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm("Bu seriyi silmek istediğinize emin misiniz?")) return;
    await deleteCollection(collection.id);
    router.push("/seriler");
  }

  if (editing) {
    return (
      <div className="space-y-3">
        <Input value={name} onChange={(e) => setName(e.target.value)} className="text-2xl font-bold" />
        <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Açıklama..." rows={2} />
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSave} className="gap-1"><Check className="w-3 h-3" /> Kaydet</Button>
          <Button size="sm" variant="outline" onClick={() => setEditing(false)} className="gap-1"><X className="w-3 h-3" /> İptal</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between">
      <div>
        <h1 className="text-3xl font-bold font-heading">{collection.name}</h1>
        {collection.description && <p className="text-muted-foreground mt-1">{collection.description}</p>}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="gap-1">
          <Pencil className="w-3 h-3" /> Düzenle
        </Button>
        <Button variant="outline" size="sm" onClick={handleDelete} className="gap-1 text-destructive hover:text-destructive">
          <Trash2 className="w-3 h-3" /> Sil
        </Button>
      </div>
    </div>
  );
}
