import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  Layers, 
  Users, 
  ChevronLeft, 
  ChevronRight, 
  LogOut, 
  Plus, 
  ArrowUpCircle, 
  ArrowDownCircle,
  Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types
interface Modulo {
  id: number;
  nombre: string;
  icon: string;
  path: string;
}

interface Submodulo {
  id: number;
  modulo_id: number;
  nombre: string;
  path: string;
}

interface UserPermissions {
  user: { username: string; role_id: number };
  modulos: Modulo[];
  submodulos: Submodulo[];
}

const IconMap: Record<string, any> = {
  Wallet,
  Layers,
  Users
};

export default function App() {
  const [permissions, setPermissions] = useState<UserPermissions | null>(null);
  const [activeModulo, setActiveModulo] = useState<Modulo | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'dashboard' | 'caja' | 'bandejas'>('dashboard');

  useEffect(() => {
    fetch('/api/auth/permissions')
      .then(res => res.json())
      .then(data => {
        setPermissions(data);
        if (data.modulos.length > 0) {
          setActiveModulo(data.modulos[0]);
        }
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#212121] text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D32F2F]"></div>
      </div>
    );
  }

  const activeSubmodulos = permissions?.submodulos.filter(s => s.modulo_id === activeModulo?.id) || [];

  return (
    <div className="flex h-screen bg-gray-100 font-sans text-[#212121]">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: sidebarCollapsed ? '80px' : '260px' }}
        className="bg-[#212121] text-white flex flex-col shadow-xl z-20"
      >
        <div className="p-6 flex items-center justify-between border-b border-white/10">
          {!sidebarCollapsed && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-bold text-xl tracking-tight text-[#D32F2F]"
            >
              AVÍCOLA RENZOS
            </motion.span>
          )}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1 hover:bg-white/10 rounded-lg transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        <nav className="flex-1 mt-6 px-3 space-y-2">
          {permissions?.modulos.map((mod) => {
            const Icon = IconMap[mod.icon] || Wallet;
            const isActive = activeModulo?.id === mod.id;
            return (
              <button
                key={mod.id}
                onClick={() => {
                  setActiveModulo(mod);
                  if (mod.nombre === 'Caja') setView('caja');
                  if (mod.nombre === 'Bandejas') setView('bandejas');
                }}
                className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-[#D32F2F] text-white shadow-lg shadow-[#D32F2F]/20' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={22} className={isActive ? 'text-white' : ''} />
                {!sidebarCollapsed && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="ml-4 font-medium"
                  >
                    {mod.nombre}
                  </motion.span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button className="w-full flex items-center p-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors">
            <LogOut size={22} />
            {!sidebarCollapsed && <span className="ml-4 font-medium">Cerrar Sesión</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 justify-between shadow-sm">
          <div className="flex items-center space-x-8">
            <h2 className="text-lg font-semibold text-gray-800">{activeModulo?.nombre}</h2>
            <div className="h-6 w-[1px] bg-gray-300"></div>
            <nav className="flex space-x-6">
              {activeSubmodulos.map((sub) => (
                <button 
                  key={sub.id}
                  className="text-sm font-medium text-gray-500 hover:text-[#D32F2F] transition-colors relative group"
                >
                  {sub.nombre}
                  <span className="absolute -bottom-[22px] left-0 w-0 h-[2px] bg-[#D32F2F] transition-all group-hover:w-full"></span>
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-bold text-gray-900">{permissions?.user.username}</p>
              <p className="text-xs text-gray-500">Administrador</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#D32F2F] flex items-center justify-center text-white font-bold">
              {permissions?.user.username[0].toUpperCase()}
            </div>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 overflow-y-auto p-8 bg-gray-50">
          <AnimatePresence mode="wait">
            {view === 'caja' && <CajaView key="caja" />}
            {view === 'bandejas' && <BandejasView key="bandejas" />}
            {view === 'dashboard' && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                <StatCard title="Saldo en Caja" value="$12,450.00" icon={<Wallet className="text-emerald-500" />} />
                <StatCard title="Bandejas en Stock" value="450" icon={<Layers className="text-blue-500" />} />
                <StatCard title="Usuarios Activos" value="3" icon={<Users className="text-purple-500" />} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold mt-1 text-gray-900">{value}</h3>
      </div>
      <div className="p-3 bg-gray-50 rounded-xl">
        {icon}
      </div>
    </div>
  );
}

function CajaView() {
  const [movimientos, setMovimientos] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/caja').then(res => res.json()).then(setMovimientos);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-gray-900">Gestión de Caja</h3>
        <button className="bg-[#D32F2F] text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:bg-[#b71c1c] transition-colors shadow-lg shadow-[#D32F2F]/20">
          <Plus size={20} />
          <span>Nuevo Movimiento</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Tipo</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Monto</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Descripción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {movimientos.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-600">{new Date(m.fecha).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    m.tipo === 'ingreso' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {m.tipo === 'ingreso' ? <ArrowUpCircle size={14} className="mr-1" /> : <ArrowDownCircle size={14} className="mr-1" />}
                    {m.tipo.toUpperCase()}
                  </span>
                </td>
                <td className={`px-6 py-4 text-sm font-bold ${m.tipo === 'ingreso' ? 'text-emerald-600' : 'text-red-600'}`}>
                  {m.tipo === 'ingreso' ? '+' : '-'}${m.monto.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{m.descripcion}</td>
              </tr>
            ))}
            {movimientos.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">No hay movimientos registrados</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function BandejasView() {
  const [movimientos, setMovimientos] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/bandejas').then(res => res.json()).then(setMovimientos);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-gray-900">Control de Bandejas</h3>
        <button className="bg-[#212121] text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:bg-black transition-colors shadow-lg">
          <Plus size={20} />
          <span>Registrar Entrada/Salida</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Tipo</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Cantidad</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Cliente/Proveedor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {movimientos.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-600">{new Date(m.fecha).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    m.tipo === 'entrada' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'
                  }`}>
                    {m.tipo.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-bold text-gray-900">{m.cantidad} uds.</td>
                <td className="px-6 py-4 text-sm text-gray-600">{m.cliente_proveedor}</td>
              </tr>
            ))}
            {movimientos.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">No hay registros de bandejas</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
