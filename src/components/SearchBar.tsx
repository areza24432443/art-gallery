type SearchBarProps = {
  searchTerm: string;

  setSearchTerm: (
    value: string
  ) => void;
};

export default function SearchBar({
  searchTerm,
  setSearchTerm,
}: SearchBarProps) {
  return (
    <input
      type="text"
      value={searchTerm}
      onChange={(event) =>
        setSearchTerm(
          event.target.value
        )
      }
      placeholder="Search products or artists..."
      className="w-full border rounded-lg px-4 py-3"
    />
  );
}