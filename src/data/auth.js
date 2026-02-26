// src/data/auth.js
// Autenticação Google com fallback popup → redirect.

import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import { auth } from "./firebase";

const provider = new GoogleAuthProvider();

/**
 * Escuta alterações de autenticação.
 */
export function listenAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Login com fallback:
 * 1) tenta popup
 * 2) se falhar (popup bloqueado), usa redirect
 */
export async function entrarComGoogle() {
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    console.warn("Popup falhou, a tentar redirect...", error);
    await signInWithRedirect(auth, provider);
  }
}

/**
 * Trata o resultado do redirect (se tiver sido usado).
 */
export async function tratarRedirect() {
  try {
    await getRedirectResult(auth);
  } catch (error) {
    console.error("Erro no redirect:", error);
  }
}

/**
 * Logout
 */
export async function sair() {
  await signOut(auth);
}