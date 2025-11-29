import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  FiX, FiUser, FiLogOut, FiHome, FiTag,
  FiShoppingBag, FiHelpCircle, FiInfo, FiMail, FiChevronDown, FiChevronUp,
  FiSettings, FiBriefcase, FiPackage, FiMessageSquare, FiMenu, FiLogIn, FiUserPlus // Added FiLogIn and FiUserPlus
} from 'react-icons/fi';
import { Store } from 'lucide-react';
import Button from './ui/Button';
import { useSupabaseAuth } from '../contexts/SupabaseAuthContext';
import { useToast } from '../contexts/ToastContext';
import { usePermisos } from '../hooks/usePermisos';
import { useContextoMensajesNoLeidos } from '../contexts/ContextoMensajesNoLeidos';
import AvatarIniciales from './ui/AvatarIniciales';

import { useCategories } from '../hooks/useProducts';
import { Spinner } from './ui/Spinner';
import ProductSearch from './ProductSearch/ProductSearch';


// --- Componente de Acordeón para el menú móvil ---

const AccordionItem = ({ title, children, isOpen, onToggle }) => (
  <div className="border-b border-gray-300 dark:border-gray-700"> {/* Dark mode border */}
    <button
      onClick={onToggle}
      className="flex justify-between items-center w-full py-3 text-left text-black dark:text-white" // Primary text color
    >
      <span className="font-semibold text-sm text-black dark:text-black">{title}</span> {/* Primary text color */}
      {isOpen ? <FiChevronUp size={18} className="text-black dark:text-black" /> : <FiChevronDown size={18} className="text-black dark:text-black" />} {/* Primary icon color */}
    </button>
    <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[1000px]' : 'max-h-0'}`}>
      <div className="pt-2 pb-4 pl-0 flex flex-col items-start">
        {children}
      </div>
    </div>
  </div>
);


// --- Componente Header Principal ---

function Header() {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState(null);
  
  const { user, isAuthenticated, logout } = useSupabaseAuth();
  const toast = useToast();
  const { esAdmin, esVendedor } = usePermisos(user?.rol);
  const { contadorNoLeidos } = useContextoMensajesNoLeidos();
  const navigate = useNavigate();
  const location = useLocation();
  const hideHamburger = location.pathname === '/iniciar-sesion' || location.pathname === '/registro';

  const { categories, loading: loadingCategories } = useCategories();
  const [dynamicMenuData, setDynamicMenuData] = useState([]);

  useEffect(() => {
    if (categories && categories.length > 0) {
      const parentCategories = categories.filter(cat => cat.parent_id === null);
      const categorySections = parentCategories.map(parent => ({
        title: parent.nombre,
        show: true,
        links: categories
          .filter(child => child.parent_id === parent.id)
          .map(child => ({
            text: child.nombre,
            action: () => handleNavigation(`/comprar?category=${child.slug}`),
            show: true
          }))
      }));
      setDynamicMenuData(categorySections);
    }
  }, [categories]);

  const handleLogout = async () => {
    await logout();
    toast.success('Has cerrado sesión exitosamente.');
    navigate('/iniciar-sesion');
    setIsHamburgerOpen(false);
  };

  const handleNavigation = (path) => {
    navigate(path);
    setIsHamburgerOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isUserMenuOpen && !event.target.closest('#user-menu-dropdown-button')) setIsUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isUserMenuOpen]);

  useEffect(() => {
    document.body.style.overflow = isHamburgerOpen ? 'hidden' : 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [isHamburgerOpen]);


  const toggleAccordion = (index) => {
    setActiveAccordion(activeAccordion === index ? null : index);
  };
  
  const handleProductSelect = (productId: string) => {
    navigate(`/producto/${productId}`);
  };
  
  const handleSearchSubmit = (query: string) => {
    navigate(`/comprar?search=${encodeURIComponent(query)}`);
  };
  
  const handleUserMenuItemClick = (action: () => void) => {
    action(); // Execute the original action (navigation or logout)
    setIsUserMenuOpen(false); // Close the user menu
  };
  


  const staticMenuData = [
    {
      title: 'Mi Cuenta', // Changed to title case
      show: isAuthenticated,
      links: [
        { text: 'Mi Perfil', icon: FiUser, action: () => handleUserMenuItemClick(() => handleNavigation('/perfil')), show: true },
        { text: 'Mis Productos', icon: FiBriefcase, action: () => handleUserMenuItemClick(() => handleNavigation('/mis-productos')), show: esVendedor },
        { text: 'Mis Pedidos', icon: FiPackage, action: () => handleUserMenuItemClick(() => handleNavigation('/mis-pedidos')), show: true },
        { text: 'Admin', icon: FiSettings, action: () => handleUserMenuItemClick(() => handleNavigation('/administracion')), show: esAdmin },
        { text: 'Salir', icon: FiLogOut, action: () => handleUserMenuItemClick(handleLogout), show: true },
      ],
    },
    {
      title: 'Navegación', // Changed to title case
      show: true,
      links: [
        { text: 'Inicio', icon: FiHome, action: () => handleNavigation('/'), show: true },
        { text: 'Vender', icon: FiTag, action: () => handleNavigation(esVendedor ? '/vender' : '/suscripcion'), show: true },
        { text: 'Comprar', icon: FiShoppingBag, action: () => handleNavigation('/comprar'), show: true },
        { text: 'Preguntas', icon: FiHelpCircle, action: () => handleNavigation('/preguntas-frecuentes'), show: true },
        { text: 'Sobre Nosotros', icon: FiInfo, action: () => handleNavigation('/quienes-somos'), show: true },
        { text: 'Contacto', icon: FiMail, action: () => handleNavigation('/contacto'), show: true },
      ],
    },
  ];

  const combinedMenuData = [...staticMenuData, ...dynamicMenuData];

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="mx-auto">
          <div className="flex items-center py-3 px-2 sm:px-4"> {/* Reduced horizontal padding */}
            <Link to="/" className="md:ml-0">
              <img src="/logito.png" alt="Logo" className="h-10 md:h-12" />
            </Link>
            


            {/* Middle section (either ProductSearch or a spacer, always takes flex-grow) */}
            <div className="flex-grow ml-4">
              {!hideHamburger ? ( // If ProductSearch should be visible
                <ProductSearch onProductSelect={handleProductSelect} onSearchSubmit={handleSearchSubmit} onMenuToggle={() => setIsHamburgerOpen(true)} />
              ) : ( // If ProductSearch should be hidden (on login/register pages)
                                  <div className="w-full h-full"> {/* An empty div to ensure flex-grow still works */}</div>              )}
            </div>

                        

                                    {/* Right section: User/Navigation buttons (hidden on mobile) */}

                                    <div className="hidden md:flex items-center space-x-1 md:space-x-2"> {/* Reduced space-x */}
              {isAuthenticated && user ? (
                <>
                  {!esVendedor && (<Button className="bg-[#0041a8] text-white rounded-md shadow-md hover:bg-[#002a7a] px-2 py-1 text-xs" size="sm" icon={Store} onClick={() => navigate('/suscripcion')}>Ser Vendedor</Button>)} {/* Custom smaller size */}
                  <Button variant="ghost" size="icon" onClick={() => navigate('/mensajes')} className="relative rounded-full"><FiMessageSquare className="h-5 w-5" />{contadorNoLeidos > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">{contadorNoLeidos}</span>}</Button>
                  <div className="relative" id="user-menu-dropdown-button">
                    <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">{user.avatar ? <img key={user.avatar} src={`${user.avatar}?t=${new Date().getTime()}`} alt="Mi Perfil" className="w-10 h-10 rounded-full object-cover" /> : <AvatarIniciales nombres={user.nombres} apellidos={user.apellidos} className="w-10 h-10" />}</button>
                    {isUserMenuOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 z-50">
                        {staticMenuData.find(sec => sec.title === 'Mi Cuenta')?.links.filter(link => link.show).map(link => (
                          <button key={link.text} onClick={link.action} className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"><link.icon className="inline-block w-4 h-4 mr-2" /> {link.text}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-6">
                  <Button variant="transparentOutline" size="md" icon={FiUser} onClick={() => navigate('/iniciar-sesion')}>Iniciar Sesión</Button>
                  <Button variant="transparentOutline" size="md" onClick={() => navigate('/registro')}>Registrarse</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* --- Menú Hamburguesa Panel --- */}
      <div className={`fixed inset-0 z-50 ${isHamburgerOpen ? 'block' : 'hidden'}`}>
        <div onClick={() => setIsHamburgerOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-sm" /> {/* Darker backdrop */}
        <div className={`relative top-0 left-0 h-full bg-white dark:bg-white text-black dark:text-white w-[90%] max-w-md transform transition-transform duration-300 ease-in-out ${isHamburgerOpen ? 'translate-x-0' : '-translate-x-full'}`}> {/* Dark mode support, primary text color */}
          <div className="flex justify-between items-center p-4 border-b border-gray-300 dark:border-gray-700"> {/* Dark mode border */}
            <h2 className="text-xl font-bold text-black dark:text-black">Menú</h2> {/* Primary text color */}
            <button onClick={() => setIsHamburgerOpen(false)} className="p-2 rounded-full text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" aria-label="Cerrar menú"><FiX size={24} /></button> {/* Adjust button color */}
          </div>
          <div className="overflow-y-auto h-[calc(100%-65px)]">
            {loadingCategories ? (
              <div className="flex justify-center items-center h-full"><Spinner /></div>
            ) : (
              <>
                {/* --- VISTA MÓVIL (ACORDEÓN) --- */}
                <div className="md:hidden px-4">
                  {combinedMenuData.filter(s => s.show).map((section, index) => (
                    <AccordionItem key={index} title={section.title} isOpen={activeAccordion === index} onToggle={() => toggleAccordion(index)}>
                      {section.links?.filter(l => l.show).map((link, linkIndex) => (
                        <button key={linkIndex} onClick={link.action} className="flex items-center py-1.5 text-gray-900 dark:text-black hover:text-black dark:hover:text-gray-900 transition-colors duration-200 text-xs w-full text-left"> {/* Primary link color */}
                                                  <span className="w-5 flex-shrink-0 text-gray-900 dark:text-black mr-2"> {/* Secondary icon color */}
                                                    {link.icon && <link.icon size={16} />}
                                                  </span>
                                                  <span>{link.text}</span>
                                                </button>
                                              ))}
                                            </AccordionItem>
                                          ))}

                  {/* Mobile Login/Register Buttons (visible only when not authenticated) */}
                  {!isAuthenticated && (
                    <div className="mt-6 flex flex-col gap-3">
                      <Button variant="primary" fullWidth size="sm" icon={FiLogIn} onClick={() => { handleNavigation('/iniciar-sesion'); setIsHamburgerOpen(false); }}>
                        Iniciar Sesión
                      </Button>
                      <Button variant="outline" fullWidth size="sm" icon={FiUserPlus} onClick={() => { handleNavigation('/registro'); setIsHamburgerOpen(false); }}>
                        Registrarse
                      </Button>
                    </div>
                  )}
                </div>
                        
                                        {/* --- VISTA ESCRITORIO (MEGA-MENÚ EN PANEL) --- */}
                                        <div className="hidden md:block p-6">
                                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
                                            {/* Render Static Menu Data (MI CUENTA, NAVEGACIÓN) with pl-4 */}
                                            {staticMenuData.filter(s => s.show).map((section, index) => (
                                              <div key={`static-${index}`} className="mb-4 pl-4"> {/* Applied pl-4 here */}
                                                <h3 className="font-bold text-lg mb-3 text-black dark:text-black border-b border-gray-300 dark:border-gray-700 pb-2">{section.title}</h3>
                                                <ul className="flex flex-col items-start">
                                                  {section.links?.filter(l => l.show).map((link, linkIndex) => (
                                                    <li key={linkIndex} className="mb-2 w-full">
                                                      <button onClick={link.action} className="flex items-center text-gray-900 dark:text-black hover:text-black dark:hover:text-gray-900 transition-colors duration-200 w-full text-left"> {/* Primary link color */}
                                                        <span className="w-6 flex-shrink-0 text-gray-900 dark:text-black"> {/* Secondary icon color */}
                                                          {link.icon && <link.icon size={18} />}
                                                        </span>
                                                        <span>{link.text}</span>
                                                      </button>
                                                    </li>
                                                  ))}
                                                </ul>
                                              </div>
                                            ))}

                                            {/* Render Dynamic Categories (other sections) with their default styling */}
                                            {dynamicMenuData.filter(s => s.show).map((section, index) => (
                                              <div key={`dynamic-${index}`} className="mb-4"> {/* No extra pl here */}
                                                <h3 className="font-bold text-lg mb-3 text-black dark:text-black border-b border-gray-300 dark:border-gray-700 pb-2">{section.title}</h3>
                                                <ul className="flex flex-col items-start">
                                                  {section.links?.filter(l => l.show).map((link, linkIndex) => (
                                                    <li key={linkIndex} className="mb-2 w-full">
                                                      <button onClick={link.action} className="flex items-center text-gray-900 dark:text-black hover:text-black dark:hover:text-gray-900 transition-colors duration-200 w-full text-left ml-[-1.5rem]"> {/* Primary link color */}
                                                        <span className="w-6 flex-shrink-0 text-gray-900 dark:text-black"> {/* Secondary icon color */}
                                                          {link.icon && <link.icon size={18} />}
                                                        </span>
                                                        <span>{link.text}</span>
                                                      </button>
                                                    </li>
                                                  ))}
                                                </ul>
                                              </div>
                                            ))}
                                          </div>
                                        </div>

                                      </>

                                    )}

                                  </div>

                                </div>

                              </div>
    </>
  );
}

export default Header;