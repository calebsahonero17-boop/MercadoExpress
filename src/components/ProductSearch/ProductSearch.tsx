import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Menu } from 'lucide-react'; // Import Menu icon
import { useNavigate } from 'react-router-dom';
import { Spinner } from '../ui/Spinner';
import { debounce } from '../../lib/utils';
import { supabase } from '../../lib/supabase'; // Import Supabase client

// Define the Product interface matching Supabase RPC return type
interface Product {
  id: string; // UUID
  nombre: string; // TEXT
  descripcion: string; // TEXT
  precio: number; // NUMERIC
  categoria: string; // UUID of category
  categoria_nombre: string; // TEXT name of category
  stock: number; // INTEGER
  url_imagen: string; // TEXT
  imagenes_adicionales: string[] | null; // TEXT[] (can be null)
  condicion: string | null; // TEXT (can be null)
  activo: boolean; // BOOLEAN
  destacado: boolean; // BOOLEAN
  vendedor_id: string; // UUID
  fecha_creacion: string; // TIMESTAMP WITH TIME ZONE
  fecha_actualizacion: string; // TIMESTAMP WITH TIME ZONE
}


// Define props for the ProductSearch component
interface ProductSearchProps {
  onProductSelect?: (productId: string) => void;
  // Optional: onSearchSubmit to trigger a full search page navigation
  onSearchSubmit?: (query: string) => void; 
  onMenuToggle: () => void; // New prop for toggling the menu
}

const ProductSearch: React.FC<ProductSearchProps> = ({ onProductSelect, onSearchSubmit, onMenuToggle }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Debounce search term effect
  useEffect(() => {
    const fetchProducts = async () => {
      if (searchTerm.trim().length === 0) {
        setSearchResults([]);
        setIsLoading(false);
        setShowResults(false);
        return;
      }

      setIsLoading(true);
      const { data, error } = await supabase.rpc('buscar_productos', {
        texto_busqueda: searchTerm.trim().toLowerCase(),
        // Add other filters if needed, e.g., categoria_id_filtro: 'some_uuid'
      });

      if (error) {
        console.error('Error fetching products:', error);
        setSearchResults([]);
      } else {
        setSearchResults(data || []);
      }
      setIsLoading(false);
      setShowResults(searchTerm.trim().length > 0);
    };

    const debouncedFetch = debounce(fetchProducts, 300);
    debouncedFetch();

    return () => {
      // Cleanup for debounce (if necessary)
      // The debounce utility handles internal cleanup, so no explicit clearTimeout needed here unless refactoring debounce
    };
  }, [searchTerm]);

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleClearSearch = () => {
    setSearchTerm('');
    setSearchResults([]);
    setShowResults(false);
  };

  const handleProductClick = (product: Product) => {
    if (onProductSelect) {
      onProductSelect(product.id);
    } else {
      navigate(`/producto/${product.id}`); // Default navigation
    }
    handleClearSearch(); // Clear search after selection
  };

  const handleSearchIconClick = () => {
    if (onSearchSubmit && searchTerm.trim()) {
      onSearchSubmit(searchTerm.trim());
    } else if (searchTerm.trim()) {
      navigate(`/comprar?search=${encodeURIComponent(searchTerm.trim())}`);
    }
    handleClearSearch();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSearchIconClick();
    }
  };

  const renderProductItem = (product: Product) => (
    <li
      key={product.id}
      className="flex items-center p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-100 transition-colors duration-200 ease-in-out border-b border-gray-300 dark:border-gray-700 last:border-b-0"
      onClick={() => handleProductClick(product)}
    >
      <img
        src={product.url_imagen || '/iconito.png'} // Fallback placeholder image
        alt={product.nombre} // Use product.nombre
        className="w-10 h-10 object-cover rounded-md mr-3 flex-shrink-0"
        onError={(e) => { (e.target as HTMLImageElement).src = '/iconito.png'; }} // Handle broken images
      />
      <div className="flex-grow overflow-hidden">
        <p className="text-gray-900 dark:text-gray-900 font-medium text-sm truncate">{product.nombre}</p>
        <p className="text-gray-700 dark:text-gray-700 text-xs">Bs {product.precio.toFixed(2)}</p>
      </div>
    </li>
  );

  const renderResultsContent = () => {
    if (isLoading) {
      return (
        <div className="p-4 text-center text-gray-600 dark:text-gray-900">
          <Spinner />
        </div>
      );
    }

    if (searchTerm.trim().length === 0) {
      return null; // Do not show panel if search term is empty
    }

    if (searchResults.length === 0) {
      return (
        <p className="p-4 text-gray-500 dark:text-gray-900 text-sm">
          No se encontraron resultados para "{searchTerm}".
        </p>
      );
    }

    return (
      <ul className="divide-y divide-gray-100 dark:divide-gray-700">
        {searchResults.map(renderProductItem)}
      </ul>
    );
  };

  return (
    <div className="relative flex-grow md:max-w-none lg:max-w-none xl:max-w-none" ref={searchRef}>
      <div className="flex items-center w-full bg-white dark:bg-white border border-gray-300 dark:border-gray-700 rounded-full shadow-sm focus-within:ring-2 focus-within:ring-gray-500 focus-within:border-gray-500 transition-all duration-300 ease-in-out">
        {/* Menu Toggle Button */}
        <button
          onClick={onMenuToggle}
          className="p-2 text-black dark:text-black focus:outline-none"
          aria-label="Abrir menú"
        >
          <Menu className="h-5 w-5" />
        </button>
        <input
          type="text"
          placeholder="Buscar productos..."
          className="w-full py-2 pl-2 pr-2 text-gray-900 dark:text-gray-900 bg-transparent focus:outline-none placeholder-gray-500 dark:placeholder-gray-700 text-sm md:text-base" /* Adjusted pl-4 to pl-2 due to new menu button */
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => searchTerm.trim().length > 0 && setShowResults(true)} // Show results if there's text on focus
          onKeyDown={handleKeyDown}
          aria-label="Buscar productos"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showResults}
        />
        {searchTerm && (
          <button
            onClick={handleClearSearch}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white focus:outline-none"
            aria-label="Limpiar búsqueda"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          onClick={handleSearchIconClick}
          className="p-2 text-blue-500 dark:text-blue-500 hover:text-blue-600 dark:hover:text-blue-600 focus:outline-none"
          aria-label="Ejecutar búsqueda"
        >
          <Search className="h-5 w-5" />
        </button>
      </div>

      {showResults && searchTerm.trim().length > 0 && ( // Only show if results should be visible and search term is not empty
        <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-white border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-[80vh] overflow-y-auto custom-scrollbar animate-fade-in sm:left-auto sm:right-auto sm:w-full">
          {renderResultsContent()}
        </div>
      )}
    </div>
  );
};

export default ProductSearch;
