interface PickerTile {
  label: string;
  tone: "end" | "mid" | "plain";
  onTap: () => void;
}

interface PickerGridProps {
  tiles: PickerTile[];
  columns: 4 | 7;
}

const TONES = {
  end: "bg-lb-blue text-white",
  mid: "bg-lb-blue-soft text-lb-blue-ink",
  plain: "border-2 border-lb-line bg-white text-lb-ink",
};

export function PickerGrid({ tiles, columns }: PickerGridProps) {
  return (
    <div className={`grid gap-1.5 ${columns === 4 ? "grid-cols-4" : "grid-cols-7"}`}>
      {tiles.map((tile) => (
        <button
          key={tile.label}
          type="button"
          onClick={tile.onTap}
          className={`${columns === 4 ? "h-12" : "h-10"} rounded-xl font-body text-sm font-black ${TONES[tile.tone]}`}
        >
          {tile.label}
        </button>
      ))}
    </div>
  );
}
