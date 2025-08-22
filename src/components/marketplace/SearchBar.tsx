
import React from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, ScanLine } from 'lucide-react';

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

const SearchBar = ({ searchTerm, onSearchChange }: SearchBarProps) => {
  return (
    <div className="relative flex items-center gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          type="text"
          placeholder="Buscar NFT Gift Cards, categorias, vendedores..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 h-12 text-lg border-2 focus:border-primary"
        />
      </div>
      <Button variant="outline" size="lg" className="h-12">
        <Filter className="h-4 w-4 mr-2" />
        Filtros
      </Button>
      <Button variant="outline" size="lg" className="h-12">
        <ScanLine className="h-4 w-4 mr-2" />
        Scanner
      </Button>
    </div>
  );
};

export default SearchBar;
