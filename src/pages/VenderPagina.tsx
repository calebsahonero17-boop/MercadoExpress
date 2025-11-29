import React, { useState, useEffect, useRef } from 'react';
import { Upload, Users, TrendingUp, ArrowLeft, Camera, Tag, MapPin, Shield, LogIn, UserPlus, X, Plus, Loader, Edit, Crown, FileText, Package, CheckSquare, List } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom'; // Importar useNavigate
import { useSupabaseAuth } from '../contexts/SupabaseAuthContext';
import { useToast } from '../contexts/ToastContext';
import { Button, Card } from '../components/ui';
import { subirImagenes } from '../lib/storage';
import { supabase } from '../lib/supabase';
import { Spinner } from '../components/ui/Spinner';
import { useCategories } from '../hooks/useProducts';
import { Product, Category } from '../types/product';

// --- Definición de Límites por Plan ---
const PLAN_LIMITS = {
  'Vendedor Básico': 3,
  'Vendedor Premium': 7,
};

// --- Componente para mostrar cuando se alcanza el límite ---
const LimitReachedComponent = ({ onNavigate, userPlan, productCount, limit }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <Card variant="elevated" padding="md" className="max-w-xs sm:max-w-sm md:max-w-md w-full text-center"> {/* Smaller Card padding, responsive max-width */}
      <Crown className="w-12 h-12 text-yellow-500 mx-auto mb-3" /> {/* Smaller icon, reduced mb */}
      <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Límite de Productos Alcanzado</h2> {/* Smaller text for mobile */}
      <p className="text-sm sm:text-base text-gray-600 mb-4"> {/* Smaller text for mobile, reduced mb */}
        Has publicado {productCount} de {limit} productos permitidos en tu Plan <span className="font-bold capitalize">{userPlan}</span>.
      </p>
      {userPlan !== 'Vendedor Premium' && (
        <p className="text-sm sm:text-base text-gray-600 mb-4">¡Actualiza a Premium para publicar más productos y acceder a más beneficios!</p>
      )}
      {userPlan === 'Vendedor Premium' && (
        <p className="text-sm sm:text-base text-gray-600 mb-4">Has alcanzado el límite máximo de productos para tu plan actual.</p>
      )}

      {userPlan !== 'Vendedor Premium' && (
        <Button variant="primary" fullWidth icon={Crown} onClick={() => onNavigate('suscripcion')} className="py-2 text-sm">
          Mejorar a Premium
        </Button>
      )}
      {userPlan === 'Vendedor Premium' && (
        <Button variant="outline" fullWidth icon={Crown} onClick={() => onNavigate('suscripcion')} className="py-2 text-sm">
          Gestionar mi Plan
        </Button>
      )}
    </Card>
  </div>
);

function VenderPagina() { // Se elimina onNavigate de las props
  const { isAuthenticated, user } = useSupabaseAuth();
  const toast = useToast();
  const { categories, loading: loadingCategories } = useCategories();
  const navigate = useNavigate(); // Usar el hook de navegación
  const { productId } = useParams();
  const [isEditMode, setIsEditMode] = useState(!!productId);

  // Helper para construir opciones de categoría jerárquicas
  const renderCategoryOptions = (
    allCategories: Category[],
    parentId: string | null = null,
    depth = 0
  ) => {
    return allCategories
      .filter(cat => cat.parent_id === parentId)
      .sort((a, b) => a.nombre.localeCompare(b.nombre)) // Sort by name
      .flatMap(cat => [
        <option key={cat.id} value={cat.id} style={{ paddingLeft: `${10 + depth * 15}px` }}>
            {depth > 0 ? '— ' : ''}{cat.nombre}
        </option>,
        ...renderCategoryOptions(allCategories, cat.id, depth + 1)
      ]);
  };

  // --- ESTADO PARA LÍMITES DE PRODUCTOS ---
  const [productCount, setProductCount] = useState(0);
  const [loadingLimit, setLoadingLimit] = useState(true);
  const [limitReached, setLimitReached] = useState(false);

  // --- Lógica de Hooks y Estado del Formulario ---
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0, percent: 0 });
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    price: '',
    stock: '1',
    description: '',
    condition: '',
    location: ''
  });

  // --- EFECTO PARA VERIFICAR EL LÍMITE DE PRODUCTOS ---
  useEffect(() => {
    const checkProductLimit = async () => {
      if (!user || user.rol !== 'vendedor') {
        setLoadingLimit(false);
        return;
      }
      try {
        const { count, error } = await supabase
          .from('productos')
          .select('id', { count: 'exact', head: true })
          .eq('vendedor_id', user.id);
        if (error) throw error;
        console.log("Product count after check:", count); // Temporary debugging line
        const userPlan = user?.plan_suscripcion || 'Vendedor Básico';
        const limit = PLAN_LIMITS[userPlan] || PLAN_LIMITS['Vendedor Básico'];
        setProductCount(count || 0);
        if (count >= limit) {
          setLimitReached(true);
        }
      } catch (err) {
        console.error("Error checking product limit:", err);
        toast.error("Error al verificar el límite de productos.");
      } finally {
        setLoadingLimit(false);
      }
    };
    checkProductLimit();
  }, [user, toast]);

  // --- EFECTO PARA CARGAR DATOS EN MODO EDICIÓN ---
  useEffect(() => {
    if (isEditMode && productId) {
      const fetchProduct = async () => {
        try {
          const { data: productData, error } = await supabase
            .from('productos')
            .select('*')
            .eq('id', productId)
            .single();

          if (error) throw error;

          if (productData) {
                            setFormData({
                              title: productData.nombre,
                              category: productData.categoria,
                              price: productData.precio.toString(),
                              stock: productData.stock.toString(),
                              description: productData.descripcion,
                              condition: productData.condicion,
                              location: '' // Location is not stored in product data, leave empty
                            });
            
                            // Cargar las imágenes existentes para previsualización
                            const existingImages = [];
                            if (productData.url_imagen) {
                              existingImages.push(productData.url_imagen);
                            }
                            if (productData.imagenes_adicionales) {
                              existingImages.push(...productData.imagenes_adicionales);
                            }
                            setPreviewUrls(existingImages);          }
        } catch (err) {
          console.error("Error fetching product for editing:", err);
          toast.error("No se pudo cargar el producto para editar.");
          navigate('/sell'); // Redirect if product not found or error
        }
      };
      fetchProduct();
    }
  }, [isEditMode, productId, toast, navigate]);

  // --- Lógica de Validación de Perfil Incompleto ---
  const perfilVendedorCompleto = 
    user?.telefono && user.telefono.trim() !== '' &&
    user?.descripcion && user.descripcion.trim() !== '' &&
    user?.ciudad && user.ciudad.trim() !== '' && // Usamos ciudad como ubicacion_publica
    (user?.qr_pago_1_url && user.qr_pago_1_url.trim() !== ''); // Solo se necesita QR1 para el check

  if (isAuthenticated && user && user.rol === 'vendedor' && !perfilVendedorCompleto) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card variant="elevated" padding="md" className="max-w-xs sm:max-w-sm md:max-w-md w-full text-center"> {/* Smaller Card padding, responsive max-w */}
          <Shield className="w-12 h-12 text-orange-400 mx-auto mb-3" /> {/* Smaller icon, reduced mb */}
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Perfil de Vendedor Incompleto</h2> {/* Smaller text for mobile */}
          <p className="text-sm sm:text-base text-gray-600 mb-4">Para poder publicar productos, necesitas completar tu información de contacto y método de pago.</p> {/* Smaller text for mobile, reduced mb */}
          <Button variant="primary" fullWidth icon={Edit} onClick={() => navigate('/perfil/', { state: { startEditingSeller: true } })} className="py-2 text-sm"> {/* Smaller button padding and text */}
            Completar mi Perfil
          </Button>
        </Card>
      </div>
    );
  }

  // --- Lógica para usuarios no autenticados ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 pt-8 pb-16">
        <div className="max-w-xs sm:max-w-sm md:max-w-md mx-auto px-4 sm:px-6"> {/* Responsive max-w */}
          <Card variant="elevated" padding="md" className="text-center animate-scale-in"> {/* Smaller Card padding */}
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">Acceso Requerido</h2> {/* Smaller text for mobile, reduced mb */}
            <p className="text-sm sm:text-base text-gray-600 mb-4 leading-relaxed">Para vender productos, primero necesitas una cuenta.</p> {/* Smaller text for mobile, reduced mb */}
            <Button variant="primary" size="md" fullWidth icon={UserPlus} onClick={() => navigate('/register')} className="py-2 text-sm"> {/* Smaller button size and text */}
              Crear Cuenta Gratis
            </Button>
          </Card>
        </div>
      </div>
    );
  }
  
  // --- PANTALLA DE CARGA MIENTRAS SE VERIFICA EL LÍMITE ---
  if (loadingLimit) {
      return <div className="h-screen flex items-center justify-center"><Spinner message="Verificando tu plan..." /></div>
  }

  // --- PANTALLA SI SE ALCANZÓ EL LÍMITE ---
  if (limitReached) {
      const userPlan = user?.plan_suscripcion || 'Vendedor Básico';
      const limit = PLAN_LIMITS[userPlan] || PLAN_LIMITS.basico;
      return <LimitReachedComponent onNavigate={(page) => navigate(`/${page}`)} userPlan={userPlan} productCount={productCount} limit={limit} />
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newFiles = Array.from(files).filter(file => {

      if (file.size > 10 * 1024 * 1024) return false;
      return true;
    });
    if (uploadedImages.length + newFiles.length > 5) {
      toast.warning('Máximo 5 imágenes permitidas');
      return;
    }
    const newPreviewUrls: string[] = [];
    newFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          newPreviewUrls.push(ev.target.result as string);
          if (newPreviewUrls.length === newFiles.length) {
            setPreviewUrls(prev => [...prev, ...newPreviewUrls]);
          }
        }
      };
      reader.readAsDataURL(file);
    });
    setUploadedImages(prev => [...prev, ...newFiles]);
    toast.success(`${newFiles.length} imagen(es) agregada(s)`);
  };
  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };
  const nextStep = () => setCurrentStep(prev => prev + 1);
  const prevStep = () => setCurrentStep(prev => prev - 1);
  const handleSubmit = async () => {
    if (!user) return;
    setIsPublishing(true);

    try {
      if (isEditMode) {
        // --- LÓGICA DE ACTUALIZACIÓN ---
        const productoActualizado = {
          nombre: formData.title,
          descripcion: formData.description,
          precio: parseFloat(formData.price),
          categoria: formData.category, // Ya es el ID de la categoría
          stock: parseInt(formData.stock, 10) || 1,
          condicion: formData.condition,
        };

        const { error } = await supabase
          .from('productos')
          .update(productoActualizado)
          .eq('id', productId);

        if (error) throw error;
        toast.success(`¡Producto "${formData.title}" actualizado exitosamente!`);
        setTimeout(() => navigate('/mis-productos'), 2000); // Redirigir a la lista de productos

      } else {
        // --- LÓGICA DE CREACIÓN (EXISTENTE) ---
        const urlsImagenes = await subirImagenes(uploadedImages, `prod_${user.id}_${Date.now()}`);
        if (urlsImagenes.length === 0) throw new Error('No se pudo subir ninguna imagen');
        const nuevoProducto = {
          nombre: formData.title,
          descripcion: formData.description,
          precio: parseFloat(formData.price),
          categoria: formData.category, // Ya es el ID de la categoría
          url_imagen: urlsImagenes[0],
          stock: parseInt(formData.stock, 10) || 1,
          activo: true,
          vendedor_id: user.id,
          condicion: formData.condition,
        };
        const { error } = await supabase.from('productos').insert(nuevoProducto);
        if (error) throw error;
        toast.success(`¡Producto "${formData.title}" publicado exitosamente!`);
        setTimeout(() => navigate('/mis-productos'), 2000);
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al procesar el producto');
    } finally {
      setIsPublishing(false);
    }
  };

  const Step = ({ num, title, active }) => (
    <div className="flex items-center">
      {/* Reduced w/h, added text-xs */}
      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${active ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'}`}>{num}</div>
      {/* Reduced ml, text size */}
      <span className={`ml-2 font-medium text-xs sm:text-sm ${active ? 'text-blue-600' : 'text-gray-500'}`}>{title}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="w-full">
        <div className="flex flex-wrap items-center justify-between mb-6 px-4 sm:px-6"> {/* Reduced mb-8 to mb-6 */}
          <button onClick={() => navigate('/')} className="p-1.5 text-gray-600 hover:text-blue-700 mr-3 sm:mr-0 mb-2 sm:mb-0"><ArrowLeft className="w-5 h-5" /></button> {/* Reduced p, mr, icon size */}
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Publicar un Producto</h1> {/* Reduced text size for mobile */}
            <p className="text-xs text-gray-600 mt-1 sm:text-sm">Has publicado {productCount} de {PLAN_LIMITS[user?.plan_suscripcion || 'basico']} productos.</p> {/* Reduced text size for mobile */}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-8 w-full">
            <Step num={1} title="Información" active={currentStep >= 1} />
            <div className="flex-1 h-px bg-gray-200 mx-2 sm:mx-4"></div>
            <Step num={2} title="Fotos" active={currentStep >= 2} />
            <div className="flex-1 h-px bg-gray-200 mx-2 sm:mx-4"></div>
            <Step num={3} title="Publicar" active={currentStep >= 3} />
          </div>

          {currentStep === 1 && (
            <div className="space-y-8">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Título del producto *</label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="Ej: Celular Samsung Galaxy usado" className="w-full pl-12 pr-4 py-2 border text-sm border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow" />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Categoría *</label>
                  <div className="relative">
                    <List className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select name="category" value={formData.category} onChange={handleInputChange} className="w-full pl-12 pr-4 py-2 border text-sm border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow appearance-none" disabled={loadingCategories}>
                      <option value="">{loadingCategories ? 'Cargando categorías...' : 'Seleccionar categoría'}</option>
                      {renderCategoryOptions(categories)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Precio (Bs) *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">Bs</span>
                    <input type="number" name="price" value={formData.price} onChange={handleInputChange} placeholder="150" className="w-full pl-12 pr-4 py-2 border text-sm border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Estado del producto *</label>
                  <div className="relative">
                    <CheckSquare className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select name="condition" value={formData.condition} onChange={handleInputChange} className="w-full pl-12 pr-4 py-2 border text-sm border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow appearance-none">
                      <option value="">Seleccionar estado</option>
                      <option value="nuevo">Nuevo</option>
                      <option value="usado">Usado</option>
                      <option value="reacondicionado">Reacondicionado</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Cantidad de Unidades *</label>
                  <div className="relative">
                    <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} placeholder="1" min="1" className="w-full pl-12 pr-4 py-2 border text-sm border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">Fotos y Descripción</h3> {/* Reduced text size for mobile */}
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Fotos del producto * ({uploadedImages.length}/5)</label> {/* Adjusted label size */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer mb-3" onClick={() => fileInputRef.current?.click()}> {/* Reduced padding */}
                  <Camera className="w-10 h-10 text-gray-400 mx-auto mb-3" /> {/* Reduced icon size */}
                  <p className="text-sm text-gray-600 mb-1">Haz clic para subir fotos</p> {/* Reduced text size */}
                  <p className="text-xs text-gray-500">PNG, JPG hasta 10MB (máximo 5 fotos)</p> {/* Reduced text size */}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept="image/*" className="hidden" />
                {previewUrls.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3"> {/* Reduced gap */}
                    {previewUrls.map((url, index) => (
                      <div key={index} className="relative group">
                        <img src={url} alt={`Preview ${index + 1}`} className="w-full h-24 object-cover rounded-lg border border-gray-300" /> {/* Reduced height */}
                        <button onClick={() => removeImage(index)} className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3 h-3" /></button> {/* Reduced button and icon size */}
                        {index === 0 && (<div className="absolute bottom-1 left-1 bg-blue-500 text-white text-xs px-1.5 py-0.5 rounded">Principal</div>)} {/* Reduced padding */}
                      </div>
                    ))}
                    {uploadedImages.length < 5 && (
                      <div onClick={() => fileInputRef.current?.click()} className="w-full h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"> {/* Reduced height */}
                        <Plus className="w-6 h-6 text-gray-400 mb-1" /> {/* Reduced icon size */}
                        <span className="text-xs text-gray-500">Agregar más</span> {/* Reduced text size */}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Descripción detallada *</label> {/* Adjusted label size */}
                <textarea name="description" value={formData.description} onChange={handleInputChange} rows={4} placeholder="Describe tu producto..." className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm" /> {/* Reduced rows, py, added text-sm */}
              </div>
            </div>
          )}
          {currentStep === 3 && (
            <div className="text-center space-y-4"> {/* Reduced space-y-6 to space-y-4 */}
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto"><Upload className="w-8 h-8 text-green-600" /></div> {/* Reduced w/h, icon size */}
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900">¡Listo para Publicar!</h3> {/* Reduced text size for mobile */}
              <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto">Tu producto será revisado y publicado en menos de 30 minutos.</p> {/* Reduced text size for mobile */}
            </div>
          )}
          <div className="flex flex-wrap justify-between items-center mt-6 pt-4 border-t border-gray-200"> {/* Reduced mt and pt */}
            <Button variant="outline" size="xs" onClick={prevStep} disabled={currentStep === 1} className={`w-full sm:w-auto ${currentStep === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}>Anterior</Button> {/* Reduced size to xs */}
            <div className="flex-1 text-center py-1 sm:py-0"><span className="text-xs text-gray-500">Paso {currentStep} de 3</span></div> {/* Reduced py and text size */}
            <Button variant="primary" size="xs" onClick={currentStep === 3 ? handleSubmit : nextStep} className="min-w-[120px] w-full sm:w-auto" disabled={isPublishing}> {/* Reduced size to xs, min-w */}
              {isPublishing ? <Loader className="w-4 h-4 animate-spin" /> : (currentStep === 3 ? 'Publicar Producto' : 'Siguiente')} {/* Reduced icon size */}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VenderPagina;