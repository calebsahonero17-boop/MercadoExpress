import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Handshake, Smartphone, Factory, Globe, Verified, UserPlus, Upload, DollarSign, Truck, Search, Wallet, MapPin, QrCode, Landmark, ShieldCheck, CheckCircle } from 'lucide-react';
import Button from '../components/ui/Button';

// Reusable FeatureCard component for advantages
const FeatureCard = ({ icon, title, description }) => (
  <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col items-center text-center border border-blue-100 animate-fade-in">
    <div className="text-blue-600 mb-4 text-2xl sm:text-3xl md:text-4xl">{icon}</div>
    <h3 className="text-md sm:text-lg font-bold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600 text-xs sm:text-sm">{description}</p>
  </div>
);

// Reusable StepCard component for processes
const StepCard = ({ num, icon, title, description }) => (
  <div className="relative p-4 sm:p-6 bg-white rounded-lg shadow-md border border-indigo-100 animate-slide-up">
    <div className="absolute -top-3 -left-3 bg-indigo-500 text-white rounded-full h-7 w-7 sm:h-8 sm:w-8 flex items-center justify-center text-xs sm:text-base font-bold shadow-md">
      {num}
    </div>
    <div className="text-indigo-600 mb-3 text-xl sm:text-2xl flex justify-center">{icon}</div>
    <h3 className="text-md sm:text-lg font-bold text-gray-800 mb-2 text-center">{title}</h3>
    <p className="text-gray-600 text-xs sm:text-sm text-center">{description}</p>
  </div>
);

function QuienesSomosPagina() {
  const navigate = useNavigate();
  const competitiveAdvantages = [
    {
      icon: <Smartphone />,
      title: "Diseño Mobile-First",
      description: "Optimizado para celulares, usado por el 85% de nuestros usuarios para una experiencia fluida."
    },
    {
      icon: <Factory />,
      title: "Productos Locales",
      description: "Segunda mano, artesanías y productos 100% bolivianos. Apoya la economía local."
    },
    {
      icon: <Globe />,
      title: "Comunidad Boliviana",
      description: "Interfaz en español adaptada a nuestros mercados, conectando a nuestra gente."
    },
    {
      icon: <Verified />,
      title: "Verificación CI",
      description: "Máxima seguridad con la cédula de identidad boliviana, garantizando transacciones confiables."
    },
    {
      icon: <Handshake />,
      title: "Impacto Social",
      description: "Apoyamos el crecimiento de microemprendedores del país, generando oportunidades."
    },
  ];

  const sellerProcessSteps = [
    { num: "01", icon: <UserPlus />, title: "Regístrate", description: "Crea tu cuenta gratis con tu CI boliviano en pocos minutos." },
    { num: "02", icon: <Upload />, title: "Publica", description: "Sube fotos de tus productos con descripciones simples y atractivas." },
    { num: "03", icon: <DollarSign />, title: "Recibe Pagos", description: "Cobra fácilmente con QR de Tigo Money, Yape, Alto Ke o Simple QR." },
    { num: "04", icon: <Truck />, title: "Entrega", description: "Coordina la entrega directamente con el comprador de forma eficiente." },
  ];

  const buyerProcessSteps = [
    { num: "01", icon: <Search />, title: "Explora", description: "Busca por categorías y encuentra tesoros locales y productos únicos." },
    { num: "02", icon: <Wallet />, title: "Paga con QR", description: "Usa tu app preferida para un pago rápido, seguro y sin complicaciones." },
    { num: "03", icon: <MapPin />, title: "Recibe", description: "Coordina la entrega directamente con el vendedor y disfruta tu compra." },
  ];

  const paymentMethods = [
    { icon: <QrCode />, title: "Tigo Money QR", description: "Pago instantáneo con tu celular Tigo." },
    { icon: <Landmark />, title: "Yape Bolivia", description: "Transferencias rápidas y seguras desde BCP." },
    { icon: <QrCode />, title: "Alto Ke QR", description: "Sistema de pago popular del BancoSol." },
    { icon: <QrCode />, title: "Simple QR", description: "Una solución universal para todos los bancos." },
    { icon: <QrCode />, title: "QR Universal", description: "Un solo código para todos los métodos de pago." },
    { icon: <ShieldCheck />, title: "Verificación CI", description: "Seguridad adicional con cédula de identidad." },
    { icon: <CheckCircle />, title: "Confirmación Instantánea", description: "Notificación inmediata de pago recibido." },
  ];

  return (
    <div className="bg-gray-50 text-gray-800 min-h-screen">
      <header className="relative bg-blue-200 h-56 sm:h-64 flex items-center justify-center shadow-lg px-4">
        <div className="relative z-10 text-gray-800 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 sm:mb-4 animate-fade-in-down">Conoce Mercado Express</h1>
          <p className="text-lg sm:text-xl max-w-2xl mx-auto animate-fade-in-up animation-delay-200">
            Tu plataforma de confianza para conectar con lo mejor de Bolivia.
          </p>
        </div>
      </header>
      
      <section className="py-16 sm:py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 sm:mb-12 animate-fade-in">
            🏆 Ventajas Competitivas
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-3xl mx-auto mb-12 sm:mb-16 animate-fade-in animation-delay-400">
            ¿Por qué elegir Mercado Express? Ventajas únicas que hacen la diferencia.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {competitiveAdvantages.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </div>
        </div>
      </section>
      
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 sm:mb-12 animate-fade-in">
            🚀 Proceso Simplificado para Vendedores
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-3xl mx-auto mb-12 sm:mb-16 animate-fade-in">
            En 4 pasos simples comenzá a vender y alcanzá miles de compradores.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {sellerProcessSteps.map((step, index) => (
              <StepCard key={index} {...step} />
            ))}
          </div>
        </div>
      </section>
      
      <section className="py-16 sm:py-20 bg-gradient-to-br from-green-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 sm:mb-12 animate-fade-in">
            🛍️ ¿Eres Comprador?
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-3xl mx-auto mb-12 sm:mb-16 animate-fade-in">
            Descubre productos únicos cerca de ti en 3 simples pasos.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {buyerProcessSteps.map((step, index) => (
              <StepCard key={index} {...step} />
            ))}
          </div>
          <div className="mt-12 sm:mt-16 animate-fade-in">
            <Button size="lg" variant="primary" onClick={() => navigate('/comprar')}>
              Explorar Productos Ahora
            </Button>
          </div>
        </div>
      </section>
      
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 sm:mb-12 animate-fade-in">
            💳 Pagos Locales
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-3xl mx-auto mb-12 sm:mb-16 animate-fade-in">
            Integración completa con los sistemas de pago QR más populares de Bolivia.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {paymentMethods.map((method, index) => (
              <FeatureCard key={index} {...method} />
            ))}
          </div>
          <div className="mt-12 sm:mt-16 p-6 sm:p-8 bg-blue-50 rounded-lg shadow-inner animate-fade-in">
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-800 mb-4">Pago Seguro y Verificado</h3>
            <p className="text-sm sm:text-base md:text-lg text-blue-700 max-w-2xl mx-auto">
              Cada transacción incluye la verificación de la Cédula de Identidad para tu tranquilidad.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-6 sm:gap-8 mt-6 sm:mt-8">
              <div className="flex items-center text-blue-600">
                <QrCode size={40} className="mr-3" />
                <span className="font-semibold">QR Universal</span>
              </div>
              <div className="flex items-center text-blue-600">
                <ShieldCheck size={40} className="mr-3" />
                <span className="font-semibold">CI Verificado</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="py-16 sm:py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 sm:mb-8 animate-fade-in">¡Únete a Nuestra Comunidad!</h3>
          <p className="text-base sm:text-lg md:text-xl max-w-3xl mx-auto mb-10 sm:mb-12 animate-fade-in">
            Descubre productos increíbles o empieza a vender hoy mismo.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 animate-fade-in">
            <Button size="lg" variant="light" onClick={() => navigate('/comprar')}>
              Explorar Productos
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/registro')}>
              ¡Quiero Vender!
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default QuienesSomosPagina;