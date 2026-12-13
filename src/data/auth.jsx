import { useEffect, useState } from "react";
import {
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth, modoDemo } from "../firebase";
import { AuthContext } from "./authContext";

const MENSAGENS = {
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/invalid-email": "E-mail inválido.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos.",
  "auth/network-request-failed": "Sem conexão com o servidor.",
};

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(modoDemo ? { email: "demonstração" } : null);
  const [carregando, setCarregando] = useState(!modoDemo);

  useEffect(() => {
    if (modoDemo) return undefined;
    return onAuthStateChanged(auth, (atual) => {
      setUsuario(atual);
      setCarregando(false);
    });
  }, []);

  const entrar = async (email, senha) => {
    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithEmailAndPassword(auth, email, senha);
    } catch (err) {
      throw new Error(MENSAGENS[err.code] ?? "Não foi possível entrar. Tente novamente.");
    }
  };

  const sair = () => (modoDemo ? Promise.resolve() : signOut(auth));

  return (
    <AuthContext.Provider value={{ usuario, carregando, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  );
}
