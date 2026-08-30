// Etapa 3 - URL base, elementos e estado da aplicação
const API_BASE = "https://jsonplaceholder.typicode.com";

const elementos = {
  listaPosts: document.querySelector("#lista-posts"),
  estadoInterface: document.querySelector("#estado-interface"),
  contadorPosts: document.querySelector("#contador-posts"),
  campoBusca: document.querySelector("#campo-busca"),
  filtroUsuario: document.querySelector("#filtro-usuario"),
  botaoRecarregar: document.querySelector("#botao-recarregar"),
  botoesAba: document.querySelectorAll(".aba-botao"),
  secaoPublicacoes: document.querySelector("#secao-publicacoes"),
  secaoUsuarios: document.querySelector("#secao-usuarios"),
  listaUsuarios: document.querySelector("#lista-usuarios"),
  contadorUsuarios: document.querySelector("#contador-usuarios"),
  estadoUsuarios: document.querySelector("#estado-usuarios"),
  campoBuscaUsuario: document.querySelector("#campo-busca-usuario"),
  secaoTarefas: document.querySelector("#secao-tarefas"),
  listaTarefas: document.querySelector("#lista-tarefas"),
  contadorTarefas: document.querySelector("#contador-tarefas"),
  estadoTarefas: document.querySelector("#estado-tarefas"),
  filtroSituacao: document.querySelector("#filtro-situacao"),
  filtroResponsavel: document.querySelector("#filtro-responsavel"),
};

const estado = {
  posts: [],
  usuarios: [],
  tarefas: [],
  termoBusca: "",
  usuarioId: "",
  termoBuscaUsuario: "",
  situacao: "",
  responsavelId: "",
};

// Etapa 4 - função reutilizável para buscar JSON
async function buscarJson(caminho) {
  const resposta = await fetch(`${API_BASE}${caminho}`);

  if (!resposta.ok) {
    throw new Error(`Falha HTTP: ${resposta.status}`);
  }

  return resposta.json();
}

// Controla a mensagem/estado exibido acima da lista de posts
function mostrarEstado(mensagem, ehErro = false) {
  if (!mensagem) {
    elementos.estadoInterface.textContent = "";
    elementos.estadoInterface.className = "";
    return;
  }

  elementos.estadoInterface.textContent = mensagem;
  elementos.estadoInterface.className = ehErro ? "visivel erro" : "visivel";
}

function esconderEstado() {
  mostrarEstado("");
}

// Etapa 5 - carregamento concorrente de posts, usuários e tarefas
async function carregarDados() {
  elementos.listaPosts.innerHTML = "";
  mostrarEstado("Carregando publicações e autores...");

  try {
    const [posts, usuarios, tarefas] = await Promise.all([
      buscarJson("/posts"),
      buscarJson("/users"),
      buscarJson("/todos"),
    ]);

    estado.posts = posts;
    estado.usuarios = usuarios;
    estado.tarefas = tarefas;

    preencherFiltroDeUsuarios();
    preencherFiltroResponsavel();
    aplicarFiltros();
    aplicarFiltroUsuarios();
    aplicarFiltroTarefas();
  } catch (erro) {
    console.error("Falha ao carregar a API:", erro);
    mostrarEstado("Não foi possível carregar os dados. Tente novamente.", true);
  }
}

// Preenche o select de autores a partir da lista de usuários recebida
function preencherFiltroDeUsuarios() {
  elementos.filtroUsuario.innerHTML = '<option value="">Todos os autores</option>';

  estado.usuarios.forEach((usuario) => {
    const opcao = document.createElement("option");
    opcao.value = usuario.id;
    opcao.textContent = usuario.name;
    elementos.filtroUsuario.appendChild(opcao);
  });
}

// Busca o nome do autor a partir do userId do post
function buscarNomeAutor(userId) {
  const autor = estado.usuarios.find((usuario) => usuario.id === userId);
  return autor ? autor.name : "Autor desconhecido";
}

// Etapa 6 - cria um cartão (article) para um post, usando textContent
function criarCartaoPost(post) {
  const artigo = document.createElement("article");
  artigo.className = "post";

  const autor = document.createElement("span");
  autor.className = "post-autor";
  autor.textContent = buscarNomeAutor(post.userId);

  const titulo = document.createElement("h3");
  titulo.textContent = post.title;

  const corpo = document.createElement("p");
  corpo.textContent = post.body;

  artigo.append(autor, titulo, corpo);
  return artigo;
}

// Renderiza a lista de posts filtrada, usando DocumentFragment
function renderizarPosts(posts) {
  elementos.listaPosts.innerHTML = "";

  elementos.contadorPosts.textContent = `${posts.length} post(s) encontrado(s)`;

  if (posts.length === 0) {
    mostrarEstado("Nenhum post encontrado para essa busca/filtro.");
    return;
  }

  esconderEstado();

  const fragmento = document.createDocumentFragment();
  posts.forEach((post) => {
    fragmento.appendChild(criarCartaoPost(post));
  });

  elementos.listaPosts.appendChild(fragmento);
}

// Etapa 7 - busca por título e filtro por autor, aplicados sobre estado.posts
function aplicarFiltros() {
  const termo = estado.termoBusca.trim().toLowerCase();

  const resultado = estado.posts.filter((post) => {
    const tituloCorresponde = post.title.toLowerCase().includes(termo);
    const usuarioCorresponde =
      !estado.usuarioId || String(post.userId) === estado.usuarioId;

    return tituloCorresponde && usuarioCorresponde;
  });

  renderizarPosts(resultado);
}

elementos.campoBusca.addEventListener("input", (evento) => {
  estado.termoBusca = evento.target.value;
  aplicarFiltros();
});

elementos.filtroUsuario.addEventListener("change", (evento) => {
  estado.usuarioId = evento.target.value;
  aplicarFiltros();
});

elementos.botaoRecarregar.addEventListener("click", () => {
  elementos.campoBusca.value = "";
  elementos.filtroUsuario.value = "";
  estado.termoBusca = "";
  estado.usuarioId = "";
  carregarDados();
});

// ---- Aba Usuários ----

// Cria um cartão com os dados de um usuário
function criarCartaoUsuario(usuario) {
  const cartao = document.createElement("article");
  cartao.className = "usuario-cartao";

  const nome = document.createElement("h3");
  nome.textContent = usuario.name;

  const username = document.createElement("span");
  username.className = "usuario-username";
  username.textContent = `@${usuario.username}`;

  const email = document.createElement("p");
  email.textContent = `E-mail: ${usuario.email}`;

  const telefone = document.createElement("p");
  telefone.textContent = `Telefone: ${usuario.phone}`;

  const cidade = document.createElement("p");
  cidade.textContent = `Cidade: ${usuario.address.city}`;

  const empresa = document.createElement("p");
  empresa.textContent = `Empresa: ${usuario.company.name}`;

  cartao.append(nome, username, email, telefone, cidade, empresa);
  return cartao;
}

// Renderiza a lista de usuários filtrada, usando DocumentFragment
function renderizarUsuarios(usuarios) {
  elementos.listaUsuarios.innerHTML = "";
  elementos.contadorUsuarios.textContent = `${usuarios.length} usuário(s)`;

  if (usuarios.length === 0) {
    elementos.estadoUsuarios.textContent = "Nenhum usuário encontrado para essa busca.";
    elementos.estadoUsuarios.className = "visivel";
    return;
  }

  elementos.estadoUsuarios.textContent = "";
  elementos.estadoUsuarios.className = "";

  const fragmento = document.createDocumentFragment();
  usuarios.forEach((usuario) => {
    fragmento.appendChild(criarCartaoUsuario(usuario));
  });

  elementos.listaUsuarios.appendChild(fragmento);
}

// Filtra usuários por nome, cidade ou empresa
function aplicarFiltroUsuarios() {
  const termo = estado.termoBuscaUsuario.trim().toLowerCase();

  const resultado = estado.usuarios.filter((usuario) => {
    const nomeCorresponde = usuario.name.toLowerCase().includes(termo);
    const cidadeCorresponde = usuario.address.city.toLowerCase().includes(termo);
    const empresaCorresponde = usuario.company.name.toLowerCase().includes(termo);

    return nomeCorresponde || cidadeCorresponde || empresaCorresponde;
  });

  renderizarUsuarios(resultado);
}

elementos.campoBuscaUsuario.addEventListener("input", (evento) => {
  estado.termoBuscaUsuario = evento.target.value;
  aplicarFiltroUsuarios();
});

// ---- Aba Tarefas ----

// Preenche o select de responsável com os usuários carregados
function preencherFiltroResponsavel() {
  elementos.filtroResponsavel.innerHTML = '<option value="">Todos os usuários</option>';

  estado.usuarios.forEach((usuario) => {
    const opcao = document.createElement("option");
    opcao.value = usuario.id;
    opcao.textContent = usuario.name;
    elementos.filtroResponsavel.appendChild(opcao);
  });
}

// Cria uma linha (item) para uma tarefa
function criarItemTarefa(tarefa) {
  const item = document.createElement("div");
  item.className = "tarefa-item";

  const bolinha = document.createElement("span");
  bolinha.className = tarefa.completed ? "tarefa-bolinha concluida" : "tarefa-bolinha";

  const info = document.createElement("div");
  info.className = "tarefa-info";

  const titulo = document.createElement("p");
  titulo.className = "tarefa-titulo";
  titulo.textContent = tarefa.title;

  const responsavel = document.createElement("p");
  responsavel.className = "tarefa-responsavel";
  responsavel.textContent = buscarNomeAutor(tarefa.userId);

  info.append(titulo, responsavel);

  const status = document.createElement("span");
  status.className = tarefa.completed ? "tarefa-status concluida" : "tarefa-status";
  status.textContent = tarefa.completed ? "Concluída" : "Pendente";

  item.append(bolinha, info, status);
  return item;
}

// Renderiza a lista de tarefas filtrada, usando DocumentFragment
function renderizarTarefas(tarefas) {
  elementos.listaTarefas.innerHTML = "";
  elementos.contadorTarefas.textContent = `${tarefas.length} tarefa(s)`;

  if (tarefas.length === 0) {
    elementos.estadoTarefas.textContent = "Nenhuma tarefa encontrada para esse filtro.";
    elementos.estadoTarefas.className = "visivel";
    return;
  }

  elementos.estadoTarefas.textContent = "";
  elementos.estadoTarefas.className = "";

  const fragmento = document.createDocumentFragment();
  tarefas.forEach((tarefa) => {
    fragmento.appendChild(criarItemTarefa(tarefa));
  });

  elementos.listaTarefas.appendChild(fragmento);
}

// Filtra tarefas por situação (pendente/concluída) e por responsável
function aplicarFiltroTarefas() {
  const resultado = estado.tarefas.filter((tarefa) => {
    const situacaoCorresponde =
      !estado.situacao ||
      (estado.situacao === "concluida" ? tarefa.completed : !tarefa.completed);

    const responsavelCorresponde =
      !estado.responsavelId || String(tarefa.userId) === estado.responsavelId;

    return situacaoCorresponde && responsavelCorresponde;
  });

  renderizarTarefas(resultado);
}

elementos.filtroSituacao.addEventListener("change", (evento) => {
  estado.situacao = evento.target.value;
  aplicarFiltroTarefas();
});

elementos.filtroResponsavel.addEventListener("change", (evento) => {
  estado.responsavelId = evento.target.value;
  aplicarFiltroTarefas();
});

// Troca entre as abas Publicações, Usuários e Tarefas
function trocarAba(nomeAba) {
  elementos.botoesAba.forEach((botao) => {
    botao.classList.toggle("ativa", botao.dataset.aba === nomeAba);
  });

  elementos.secaoPublicacoes.classList.toggle("oculta", nomeAba !== "publicacoes");
  elementos.secaoUsuarios.classList.toggle("oculta", nomeAba !== "usuarios");
  elementos.secaoTarefas.classList.toggle("oculta", nomeAba !== "tarefas");
}

elementos.botoesAba.forEach((botao) => {
  botao.addEventListener("click", () => trocarAba(botao.dataset.aba));
});

// Início da aplicação
carregarDados();