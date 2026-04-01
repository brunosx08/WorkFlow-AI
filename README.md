# WorkFlow AI 🚀
### Assistente de Gestão para Pequenas Empresas

Sistema web completo com Firebase para controle de vendas, clientes e tarefas.

---

## 📁 Estrutura de Arquivos

```
workflow-ai/
├── index.html          → Página inicial (landing page)
├── login.html          → Login e Cadastro
├── dashboard.html      → Painel principal
├── css/
│   ├── style.css       → Estilos globais, landing e auth
│   └── dashboard.css   → Estilos do dashboard
├── js/
│   ├── firebase-config.js  → Configuração do Firebase ⚠️
│   ├── auth.js             → Autenticação (login/cadastro/logout)
│   ├── dashboard.js        → Lógica e UI do painel
│   ├── sales.js            → Módulo de vendas
│   ├── clients.js          → Módulo de clientes
│   ├── tasks.js            → Módulo de tarefas
│   ├── charts.js           → Gráficos com Chart.js
│   └── app.js              → Orquestração geral
└── README.md
```

---

## ⚙️ Como Configurar o Firebase

### Passo 1 — Criar um projeto no Firebase

1. Acesse [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Clique em **"Criar um projeto"**
3. Dê um nome (ex: `workflow-ai`) e siga as instruções
4. Desative o Google Analytics (opcional) e clique em **"Criar projeto"**

### Passo 2 — Registrar um App Web

1. Na tela inicial do projeto, clique no ícone **`</>`** (Web)
2. Dê um apelido ao app (ex: `WorkFlow AI Web`) e clique em **"Registrar app"**
3. Você verá um bloco `firebaseConfig` com suas chaves — **copie-o**

### Passo 3 — Colar as configurações no projeto

Abra o arquivo `js/firebase-config.js` e substitua os valores:

```javascript
const firebaseConfig = {
  apiKey:            "sua-api-key",
  authDomain:        "seu-projeto.firebaseapp.com",
  projectId:         "seu-projeto-id",
  storageBucket:     "seu-projeto.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abcdef"
};
```

### Passo 4 — Ativar a Autenticação

1. No menu lateral do Firebase Console, vá em **"Authentication"**
2. Clique em **"Começar"**
3. Selecione **"E-mail/senha"** → clique em **"Ativar"** → Salvar

### Passo 5 — Criar o Banco de Dados (Firestore)

1. No menu lateral, vá em **"Firestore Database"**
2. Clique em **"Criar banco de dados"**
3. Escolha **"Iniciar no modo de teste"** (pode ajustar depois)
4. Selecione a região mais próxima (ex: `southamerica-east1`)

### Passo 6 — Configurar as Regras de Segurança

No Firestore, vá em **"Regras"** e cole o seguinte:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

> Isso garante que cada usuário só pode ver e editar seus próprios dados.

Clique em **"Publicar"**.

---

## ▶️ Como Rodar o Projeto

### Opção 1 — Extensão Live Server (VS Code) ✅ Recomendado

1. Instale a extensão **Live Server** no VS Code
2. Abra a pasta `workflow-ai/` no VS Code
3. Clique com o botão direito em `index.html` → **"Open with Live Server"**
4. O projeto abrirá em `http://127.0.0.1:5500`

### Opção 2 — Python (sem instalação)

```bash
# Python 3
cd workflow-ai/
python -m http.server 8000
```
Acesse: `http://localhost:8000`

### Opção 3 — Node.js / npx

```bash
cd workflow-ai/
npx serve .
```

> ⚠️ **Importante:** Abra sempre via servidor local (http://), nunca diretamente pelo arquivo (file://), pois módulos ES6 não funcionam com `file://`.

---

## 🔐 Funcionalidades de Segurança

- Autenticação com Firebase Authentication (email + senha)
- Cada usuário só visualiza e edita seus próprios dados
- Dados organizados em `users/{userId}/vendas|clientes|tarefas`
- Regras Firestore impedem acesso cruzado entre usuários
- Sessão persistente (usuário continua logado após fechar o navegador)

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Uso |
|------------|-----|
| HTML5 / CSS3 / JS (ES Modules) | Frontend completo |
| Firebase Authentication | Login, cadastro, logout |
| Firebase Firestore | Banco de dados em tempo real |
| Chart.js 4 | Gráfico de vendas |
| Google Fonts (Syne + DM Sans) | Tipografia |

---

## 📌 Próximos Passos (Evoluções Sugeridas)

- [ ] Exportar relatórios em PDF ou Excel
- [ ] Filtros por período nas vendas
- [ ] Campo de notas/observações nos clientes
- [ ] Notificações para tarefas com prazo
- [ ] Modo claro/escuro
- [ ] Dashboard multi-empresa
- [ ] Login com Google (OAuth)
- [ ] PWA (Progressive Web App) para uso offline

---

## 👨‍💻 Projeto

Desenvolvido como projeto escolar/portfólio.
Construído com HTML, CSS, JavaScript puro e Firebase.
