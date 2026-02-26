// src/data/firestore.js
// Camada de acesso ao Firestore.
// Mantém a UI separada da lógica de dados.

import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";

/**
 * Converte "YYYY-MM-DD" em "YYYY-MM"
 */
function monthIdFromISO(dateISO) {
  return String(dateISO).slice(0, 7);
}

/**
 * Perfil do utilizador (nickname obrigatório na UI).
 * Lê /users/{uid}
 */
export async function lerPerfil(uid) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data();
}

/**
 * Guarda/atualiza o nickname em /users/{uid}
 */
export async function guardarNickname(uid, nickname) {
  const ref = doc(db, "users", uid);

  await setDoc(
    ref,
    {
      nickname: nickname.trim(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Adiciona um movimento (rendimento ou despesa) no mês correspondente.
 * Estrutura:
 * users/{uid}/months/{YYYY-MM}/entries/{entryId}
 */
export async function adicionarMovimento(uid, movimento) {
  const monthId = monthIdFromISO(movimento.dateISO);

  // Documento do mês (para organização)
  const monthRef = doc(db, "users", uid, "months", monthId);
  const monthSnap = await getDoc(monthRef);

  // Garante que o doc do mês existe
  if (!monthSnap.exists()) {
    await setDoc(monthRef, { createdAt: serverTimestamp() });
  }

  // Subcoleção entries
  const entriesRef = collection(db, "users", uid, "months", monthId, "entries");

  await addDoc(entriesRef, {
    ...movimento,
    createdAt: serverTimestamp(),
  });
}

/**
 * Lista movimentos de um mês, ordenados por data (desc).
 */
export async function listarMovimentos(uid, monthId) {
  const ref = collection(db, "users", uid, "months", monthId, "entries");
  const q = query(ref, orderBy("dateISO", "desc"));

  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
}