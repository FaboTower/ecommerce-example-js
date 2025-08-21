const API_URL = 'http://localhost:3000/api/productos';
let productos = [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// Mostrar bienvenida
document.addEventListener("DOMContentLoaded", async () => {
  const user = localStorage.getItem("user") || prompt("Ingrese su nombre:");
  localStorage.setItem("user", user);
  document.getElementById("bienvenida") && (document.getElementById("bienvenida").textContent = `Bienvenido ${user} a nuestra tienda digital.`);

  await cargarProductosDesdeAPI();
  actualizarCarrito();

  // Filtro
  const filtro = document.getElementById("filtroProductos");
  filtro?.addEventListener("input", e => {
    const texto = e.target.value.toLowerCase();
    const filtrados = productos.filter(p => p.nombre.toLowerCase().includes(texto));
    mostrarProductos(filtrados);
  });

  // Mostrar carrito (offcanvas)
  const offcanvas = new bootstrap.Offcanvas(document.getElementById("offcanvasCarrito"));
  document.getElementById("btnCarrito").addEventListener("click", () => offcanvas.toggle());
});

// ==== API ====

async function cargarProductosDesdeAPI() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Error al obtener productos");
    productos = await res.json();
    mostrarProductos(productos);
  } catch (err) {
    console.error("Error:", err);
    document.getElementById("productos-contenedor").innerHTML = "<p>Error al cargar productos.</p>";
  }
}

// ==== Renderizado ====

function mostrarProductos(lista) {
  const contenedor = document.getElementById("productos-contenedor");
  contenedor.innerHTML = "";
  lista.forEach(producto => {
    const card = document.createElement("div");
    card.className = "col";
    card.innerHTML = `
      <div class="card h-100">
        <img src="${producto.imagen || producto.urlImagen || `https://picsum.photos/seed/${producto.id}/300/200`}" class="card-img-top" alt="${producto.nombre}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${producto.nombre}</h5>
          <p class="card-text flex-grow-1">${producto.description || "Sin descripción"}</p>
          <p class="card-text"><strong>$${producto.precio}</strong></p>
          <button class="btn btn-primary mt-auto" onclick="agregarAlCarrito(${producto.id})">Agregar</button>
        </div>
      </div>`;
    contenedor.appendChild(card);
  });
}

// ==== Carrito ====

function agregarAlCarrito(id) {
  const producto = productos.find(p => p.id === id);
  carrito.push(producto);
  localStorage.setItem("carrito", JSON.stringify(carrito));
  actualizarCarrito();
}

function eliminarDelCarrito(index) {
  carrito.splice(index, 1);
  localStorage.setItem("carrito", JSON.stringify(carrito));
  actualizarCarrito();
}

function actualizarCarrito() {
  const listaCarrito = document.getElementById("listCarrito");
  const totalCarrito = document.getElementById("totalCarrito");
  listaCarrito.innerHTML = "";

  let total = 0;
  carrito.forEach((item, i) => {
    total += item.precio;
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML = `${item.nombre} - <span>$${item.precio}</span>
      <button class="btn btn-danger btn-sm" onclick="eliminarDelCarrito(${i})">X</button>`;
    listaCarrito.appendChild(li);
  });

  totalCarrito.innerText = `$${total}`;
  document.getElementById("contadorCarrito").innerText = carrito.length;
}

function enviarCorreo() {
    
  const nombre = document.getElementById("nombre").value;
  const email = document.getElementById("email").value;
  const asunto = document.getElementById("asunto").value;
  const mensaje = document.getElementById("mensaje").value;

  if (!nombre || !email || !asunto || !mensaje) {
    alert("Por favor, complete todos los campos.");
    return;
  }

  fetch('http://localhost:3000/api/enviar-correo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, email, asunto, mensaje })
  })
  .then(res => res.json())
  .then(data => {
    alert(data.mensaje);
    document.getElementById("contactForm").reset();
  })
  .catch(err => console.error('Error al enviar:', err));
}