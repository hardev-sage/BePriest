import type { Tag } from "@/types/tag";

interface Props {
  tags: Tag[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  max?: number;
}

export function TagSelector({ tags, selectedIds, onChange, max }: Props) {
  function toggle(id: string) {
    if (selectedIds.includes(id)) onChange(selectedIds.filter((x) => x !== id));
    else if (!max || selectedIds.length < max) onChange([...selectedIds, id]);
  }
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Tags">
      {tags.map((tag) => (
        <button
          key={tag.id}
          type="button"
          className="chip chip-toggle"
          aria-pressed={selectedIds.includes(tag.id)}
          onClick={() => toggle(tag.id)}
        >
          {tag.name}
        </button>
      ))}
    </div>
  );
}
