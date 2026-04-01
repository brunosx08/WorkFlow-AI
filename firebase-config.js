// =============================================
// WORKFLOW AI — firebase-config.js
// Configuração do Firebase
// =============================================
//
// INSTRUÇÕES DE CONFIGURAÇÃO:
// 1. Acesse https://console.firebase.google.com/
// 2. Crie um novo projeto (ex: "workflow-ai")
// 3. Vá em "Configurações do projeto" > "Seus apps" > adicione um app Web
// 4. Copie o objeto firebaseConfig gerado e cole abaixo substituindo os valores
// 5. No Firebase Console, ative:
//    - Authentication > E-mail/senha
//    - Firestore Database (modo de teste por enquanto)
// 6. No Firestore, crie as seguintes regras de segurança:
//    rules_version = '2';
//    service cloud.firestore {
//      match /databases/{database}/documents {
//        match /users/{userId}/{document=**} {
//          allow read, write: if request.auth != null && request.auth.uid == userId;
//        }
//      }
//    }
// =============================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth }        from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore }   from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ⚠️  SUBSTITUA PELOS SEUS DADOS DO FIREBASE:
const firebaseConfig = {
  apiKey:            "SUA_API_KEY_AQUI",
  authDomain:        "SEU_PROJETO.firebaseapp.com",
  projectId:         "SEU_PROJETO_ID",
  storageBucket:     "SEU_PROJETO.appspot.com",
  messagingSenderId: "SEU_SENDER_ID",
  appId:             "SEU_APP_ID"
};

// Inicializar Firebase
const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

// Exportar para uso nos outros módulos
export { auth, db };
