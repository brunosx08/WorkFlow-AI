// =============================================
// WORKFLOW AI — auth.js
// Autenticação: login, cadastro e sessão
// =============================================

import { auth } from './firebase-config.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// ---- Verificar se usuário já está logado ----
// Se já estiver logado na página de login, redireciona para o dashboard
onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = 'dashboard.html';
  }
});

// ---- Alternar entre abas LOGIN e CADASTRO ----
window.switchTab = function(tab) {
  const tabLogin  = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const formLogin  = document.getElementById('form-login');
  const formSignup = document.getElementById('form-signup');

  if (tab === 'login') {
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    formLogin.classList.add('active');
    formSignup.classList.remove('active');
  } else {
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    formSignup.classList.add('active');
    formLogin.classList.remove('active');
  }
};

// ---- CADASTRO DE USUÁRIO ----
window.signupUser = async function() {
  const email    = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;
  const confirm  = document.getElementById('signup-confirm').value;
  const errorEl  = document.getElementById('signup-error');
  const successEl= document.getElementById('signup-success');
  const btn      = document.querySelector('#form-signup .btn');

  // Resetar mensagens
  errorEl.classList.add('hidden');
  successEl.classList.add('hidden');

  // Validações básicas
  if (!email || !password || !confirm) {
    showError(errorEl, 'Preencha todos os campos.');
    return;
  }

  if (password.length < 6) {
    showError(errorEl, 'A senha deve ter pelo menos 6 caracteres.');
    return;
  }

  if (password !== confirm) {
    showError(errorEl, 'As senhas não coincidem.');
    return;
  }

  // Estado de loading
  setLoading(btn, true);

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    // Sucesso — o onAuthStateChanged vai redirecionar automaticamente
    successEl.textContent = 'Conta criada! Redirecionando...';
    successEl.classList.remove('hidden');
  } catch (err) {
    setLoading(btn, false);
    showError(errorEl, translateFirebaseError(err.code));
  }
};

// ---- LOGIN DE USUÁRIO ----
window.loginUser = async function() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl  = document.getElementById('login-error');
  const btn      = document.querySelector('#form-login .btn');

  // Resetar mensagem de erro
  errorEl.classList.add('hidden');

  // Validações
  if (!email || !password) {
    showError(errorEl, 'Preencha e-mail e senha.');
    return;
  }

  // Estado de loading
  setLoading(btn, true);

  try {
    await signInWithEmailAndPassword(auth, email, password);
    // onAuthStateChanged vai redirecionar automaticamente
  } catch (err) {
    setLoading(btn, false);
    showError(errorEl, translateFirebaseError(err.code));
  }
};

// ---- HELPERS ----

// Mostra mensagem de erro
function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

// Altera estado do botão para loading
function setLoading(btn, loading) {
  const text   = btn.querySelector('.btn-text');
  const loader = btn.querySelector('.btn-loader');
  if (loading) {
    text.classList.add('hidden');
    loader.classList.remove('hidden');
    btn.disabled = true;
  } else {
    text.classList.remove('hidden');
    loader.classList.add('hidden');
    btn.disabled = false;
  }
}

// Traduz códigos de erro do Firebase para português
function translateFirebaseError(code) {
  const errors = {
    'auth/email-already-in-use':  'Este e-mail já está em uso.',
    'auth/invalid-email':          'E-mail inválido.',
    'auth/weak-password':          'Senha muito fraca. Use pelo menos 6 caracteres.',
    'auth/user-not-found':         'Usuário não encontrado.',
    'auth/wrong-password':         'Senha incorreta.',
    'auth/invalid-credential':     'E-mail ou senha incorretos.',
    'auth/too-many-requests':      'Muitas tentativas. Tente novamente mais tarde.',
    'auth/network-request-failed': 'Erro de conexão. Verifique sua internet.',
  };
  return errors[code] || `Erro: ${code}`;
}

// Permitir login/cadastro com Enter
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const loginActive = document.getElementById('form-login').classList.contains('active');
    if (loginActive) {
      window.loginUser();
    } else {
      window.signupUser();
    }
  }
});
