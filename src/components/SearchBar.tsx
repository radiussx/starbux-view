"use client";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function SearchBar({
  value,
  onChange,
}: Props) {
  return (
    <input
      type="text"
      placeholder="Search items..."
      value={value}
      onChange={(e) =>
        onChange(e.target.value)
      }
      className="
        w-full
        border
        rounded-xl
        p-3
        mb-6
        focus:outline-none
        focus:ring-2
        focus:ring-[#006241]
      "
    />
  );
}