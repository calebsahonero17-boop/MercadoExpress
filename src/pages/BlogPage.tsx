import React from 'react';

const BlogPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Blog</h1>
      <p>Contenido del blog...</p>
      <button onClick={() => onNavigate('home')} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded">
        Ir a Inicio
      </button>
    </div>
  );
};

export default BlogPage;