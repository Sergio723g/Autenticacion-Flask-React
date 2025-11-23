import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { User, Lock, LogOut, Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

/**
 * --- SIMULACIÓN DE BACKEND ---
 * (Desactivada por defecto para usar tu Python local)
 */
const mockBackend = {
  users: [],
  signup: async (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (mockBackend.users.find(u => u.email === email)) {
          reject({ msg: "El usuario ya existe" });
        } else {
          mockBackend.users.push({ email, password });
          resolve({ msg: "Usuario creado" });
        }
      }, 800);
    });
  },
  login: async (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = mockBackend.users.find(u => u.email === email && u.password === password);
        if (user) {
          resolve({ token: "mock-jwt-token-12345", user_id: 1 });
        } else {
          reject({ msg: "Credenciales inválidas" });
        }
      }, 800);
    });
  }
};

/**
 * --- SERVICIO DE API ---
 * Configurado para conectar con Flask en el puerto 5000
 */
const api = {
  // CAMBIO IMPORTANTE: false para usar tu servidor Python real
  useMock: false, 
  baseUrl: 'http://127.0.0.1:5000',

  signup: async (email, password) => {
    if (api.useMock) return mockBackend.signup(email, password);
    
    try {
      const response = await fetch(`${api.baseUrl}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      if (!response.ok) throw data;
      return data;
    } catch (error) {
      throw { msg: error.msg || "Error de conexión con el servidor" };
    }
  },

  login: async (email, password) => {
    if (api.useMock) return mockBackend.login(email, password);

    try {
      const response = await fetch(`${api.baseUrl}/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      if (!response.ok) throw data;
      return data;
    } catch (error) {
      throw { msg: error.msg || "Error de conexión con el servidor" };
    }
  }
};

// --- COMPONENTES ---

const Navbar = () => {
  const navigate = useNavigate();
  const token = sessionStorage.getItem("token");

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="bg-slate-900 text-white p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold flex items-center gap-2">
          <ShieldCheck className="text-emerald-400" /> AuthSystem
        </Link>
        <div className="flex gap-4 items-center">
          {!token ? (
            <>
              <Link to="/login" className="hover:text-emerald-400 transition">Iniciar Sesión</Link>
              <Link to="/signup" className="bg-emerald-500 hover:bg-emerald-600 px-4 py-2 rounded-lg transition font-medium">
                Registrarse
              </Link>
            </>
          ) : (
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/40 text-red-300 px-4 py-2 rounded-lg transition"
            >
              <LogOut size={18} /> Cerrar Sesión
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

const Home = () => (
  <div className="min-h-[80vh] flex flex-col justify-center items-center text-center p-6 bg-slate-50">
    <div className="bg-white p-10 rounded-2xl shadow-xl max-w-lg w-full">
      <ShieldCheck size={64} className="mx-auto text-emerald-500 mb-6" />
      <h1 className="text-4xl font-bold text-slate-800 mb-4">Bienvenido</h1>
      <p className="text-slate-600 mb-8 text-lg">
        Este es un sistema seguro de autenticación. Por favor regístrate o inicia sesión para ver el contenido privado.
      </p>
      <div className="flex gap-4 justify-center">
        <Link to="/login" className="bg-slate-800 text-white px-6 py-3 rounded-lg hover:bg-slate-700 transition font-medium">
          Acceder
        </Link>
        <Link to="/signup" className="border-2 border-emerald-500 text-emerald-600 px-6 py-3 rounded-lg hover:bg-emerald-50 transition font-medium">
          Crear Cuenta
        </Link>
      </div>
    </div>
  </div>
);

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.signup(email, password);
      navigate("/login", { state: { msg: "¡Cuenta creada! Por favor inicia sesión." } });
    } catch (err) {
      setError(err.msg || "Error al registrarse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex justify-center items-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-slate-800">Crear Cuenta</h2>
        
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 flex items-center gap-2">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-600 mb-2 font-medium">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-400" size={20} />
              <input 
                type="email" 
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-600 mb-2 font-medium">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-400" size={20} />
              <input 
                type="password" 
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                placeholder="******"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-lg transition flex justify-center items-center gap-2 disabled:opacity-70"
          >
            {loading ? "Registrando..." : <>Registrarse <ArrowRight size={20} /></>}
          </button>
        </form>
        <p className="text-center mt-6 text-slate-500">
          ¿Ya tienes cuenta? <Link to="/login" className="text-emerald-600 hover:underline font-medium">Inicia Sesión</Link>
        </p>
      </div>
    </div>
  );
};

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const successMsg = location.state?.msg;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await api.login(email, password);
      sessionStorage.setItem("token", data.token);
      navigate("/private");
    } catch (err) {
      setError(err.msg || "Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex justify-center items-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-slate-800">Iniciar Sesión</h2>
        
        {successMsg && (
          <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4">
            <p>{successMsg}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 flex items-center gap-2">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-600 mb-2 font-medium">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-400" size={20} />
              <input 
                type="email" 
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-600 mb-2 font-medium">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-400" size={20} />
              <input 
                type="password" 
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                placeholder="******"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-lg transition flex justify-center items-center gap-2 disabled:opacity-70"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <p className="text-center mt-6 text-slate-500">
          ¿No tienes cuenta? <Link to="/signup" className="text-blue-600 hover:underline font-medium">Regístrate</Link>
        </p>
      </div>
    </div>
  );
};

const Private = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    setIsAuthenticated(true);
    
    // Opcional: Obtener datos reales del usuario
    // fetch('http://127.0.0.1:5000/private', { headers: { Authorization: `Bearer ${token}` } })
    //   .then(res => res.json())
    //   .then(data => setUserData(data.user));

  }, [navigate]);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-[80vh] flex flex-col items-center pt-20 bg-slate-50 p-6">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-slate-900 p-8 text-white">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <User className="text-emerald-400" size={32} /> Área Privada
          </h1>
          <p className="text-slate-400">Solo usuarios con token válido pueden ver esto.</p>
        </div>
        <div className="p-10 space-y-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6">
            <h3 className="text-xl font-bold text-emerald-800 mb-2">¡Autenticación Exitosa!</h3>
            <p className="text-emerald-700">
              Si puedes leer esto, tu <code>sessionStorage</code> contiene un token válido generado por Flask.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
              <h4 className="font-bold text-slate-700 mb-2">Dashboard</h4>
              <p className="text-slate-500 text-sm">Conectado a la base de datos SQLite.</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
              <h4 className="font-bold text-slate-700 mb-2">Configuración</h4>
              <p className="text-slate-500 text-sm">Gestiona tus preferencias aquí.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Layout = () => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/private" element={<Private />} />
      </Routes>
    </div>
  );
};

export default function App() {
  return (
    // CAMBIO IMPORTANTE: BrowserRouter para routing real
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}