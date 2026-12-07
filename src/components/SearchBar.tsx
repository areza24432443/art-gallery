"use client";

type SearchBarProps = {
  searchText: string;
  onSearchChange: (value: string) => void;
};

export default function SearchBar({
  searchText,
  onSearchChange,
}: SearchBarProps) {
  return (
    <input
      type="text"
      placeholder="Search artworks..."
      value={searchText}
      onChange={(event) =>
        onSearchChange(event.target.value)
      }
      className="w-full border rounded-lg px-4 py-3"
    />
  );
}