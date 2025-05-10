import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Set the title for the application
document.title = "Sistema de Inventario de Computadoras";

// Add a meta description
const metaDesc = document.createElement('meta');
metaDesc.name = 'description';
metaDesc.content = 'Sistema de gestión de inventario de computadoras con códigos QR para seguimiento de préstamos de equipos';
document.head.appendChild(metaDesc);

// Add Open Graph tags
const ogTitle = document.createElement('meta');
ogTitle.property = 'og:title';
ogTitle.content = 'Sistema de Inventario de Computadoras';
document.head.appendChild(ogTitle);

const ogDesc = document.createElement('meta');
ogDesc.property = 'og:description';
ogDesc.content = 'Sistema de gestión de inventario de computadoras con códigos QR para seguimiento de préstamos de equipos';
document.head.appendChild(ogDesc);

const ogType = document.createElement('meta');
ogType.property = 'og:type';
ogType.content = 'website';
document.head.appendChild(ogType);

createRoot(document.getElementById("root")!).render(<App />);
