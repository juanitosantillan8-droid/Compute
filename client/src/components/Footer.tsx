export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-white">
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-gray-500">
          Sistema de Inventario de Computadoras &copy; {currentYear}
        </p>
      </div>
    </footer>
  );
}
