// Variables globales //
let productos = [];
let carrito = JSON.parse(localStorage.getItem("carritoCompras")) || [];
let descuentoAplicado = false;

// Referencias a elementos del DOM //
const contenedorProductos = document.getElementById("contenedor-productos");
const listaCarrito = document.getElementById("lista-carrito");
const precioTotalElement = document.getElementById("precio-total");
const btnVaciar = document.getElementById("btn-vaciar");
const btnComprar = document.getElementById("btn-comprar");
const inputBusqueda = document.getElementById("input-busqueda");
const inputCupon = document.getElementById("input-cupon");
const btnCupon = document.getElementById("btn-cupon");
const mensajeCupon = document.getElementById("mensaje-cupon");

// FETCH para cargar productos desde un archivo JSON local //
const cargarProductos = async () => {
    try {
        const respuesta = await fetch('./data/productos.json');
        productos = await respuesta.json();
        renderizarProductos(productos);
    } catch (error) {
        // Aqui reemplazamos el alert por un SweetAlert para una mejor experiencia de usuario en caso de error al cargar los productos //
        Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: 'No se pudieron cargar los productos.',
        });
    }
};

const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS'
    }).format(precio);
};

// Renderizamos los productos en el DOM //
const renderizarProductos = (arrayProductos) => {
    contenedorProductos.innerHTML = "";
    arrayProductos.forEach(({ id, nombre, precio, imagen }) => {
        const div = document.createElement("div");
        div.classList.add("card-producto");
        div.innerHTML = `
            <div class="imagen-container">
                <img src="${imagen}" alt="${nombre}">
            </div>
            <div class="info-producto">
                <h3>${nombre}</h3>
                <p>$${precio}</p>
                <button class="btn-agregar" data-id="${id}">Agregar al Carrito</button>
            </div>
        `;
        contenedorProductos.appendChild(div);
    });

    // Asignamos eventos a los botones recién creados //
    document.querySelectorAll(".btn-agregar").forEach(boton => {
        boton.addEventListener("click", (e) => {
            const idProducto = parseInt(e.target.getAttribute("data-id"));
            agregarAlCarrito(idProducto);
        });
    });
};
//Renderizamos el carrito y calculamos el total, agregue la funcion de agregar cupones//
const renderizarCarrito = () => {
    listaCarrito.innerHTML = "";
    
    // 1. Mensaje de carrito vacío
    if (carrito.length === 0) {
        listaCarrito.innerHTML = `
            <li class="carrito-vacio">
                <span class="icono-vacio">🛒</span>
                <p>Tu carrito está vacío.</p>
                <small>¡Explora nuestro catálogo!</small>
            </li>
        `;
        precioTotalElement.innerText = "0,00";
        localStorage.setItem("carritoCompras", JSON.stringify(carrito));
        return; 
    }

    carrito.forEach((prod) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span>${prod.nombre} <strong>(x${prod.cantidad})</strong></span>
            <div class="acciones-carrito">
                <span>$${prod.precio * prod.cantidad}</span>
                <button class="btn-cantidad" onclick="restarCantidad(${prod.id})">-</button>
                <button class="btn-cantidad" onclick="sumarCantidad(${prod.id})">+</button>
                <button class="btn-eliminar" onclick="eliminarDelCarrito(${prod.id})">🗑️</button>
            </div>
        `;
        listaCarrito.appendChild(li);
    });

    let total = carrito.reduce((acc, p) => acc + (p.precio * p.cantidad), 0);

    if (descuentoAplicado) {
        total = total * 0.90; 
    }

    precioTotalElement.innerText = formatearPrecio(total);
    localStorage.setItem("carritoCompras", JSON.stringify(carrito));
};

// Ponemos en practica la logica de agregar y eliminar productos del carrito //
const agregarAlCarrito = (id) => {
    const productoElegido = productos.find(p => p.id === id);
    const productoEnCarrito = carrito.find(p => p.id === id);

    if (productoEnCarrito) {
        productoEnCarrito.cantidad++; 
    } else {
        carrito.push({ ...productoElegido, cantidad: 1 });
    }
    renderizarCarrito();
};

const sumarCantidad = (id) => {
    const producto = carrito.find(p => p.id === id);
    if (producto) {
        producto.cantidad++;
        renderizarCarrito();
    }
};

const restarCantidad = (id) => {
    const producto = carrito.find(p => p.id === id);
    if (producto) {
        producto.cantidad--;
        if (producto.cantidad === 0) {
            eliminarDelCarrito(id);
        } else {
            renderizarCarrito();
        }
    }
};

const eliminarDelCarrito = (id) => {
    carrito = carrito.filter(prod => prod.id !== id);
    renderizarCarrito();
};

//Utilizamos SweetAlert para confirmar vaciado del carrito y proceso de compra//
btnVaciar.addEventListener("click", () => {
    if (carrito.length === 0) return;
    
    Swal.fire({
        title: '¿Estás seguro?',
        text: "Se borrarán todos los productos",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, vaciar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            carrito = [];
            renderizarCarrito();
            Swal.fire('Vaciado!', 'Tu carrito está limpio.', 'success');
        }
    });
});
if (inputBusqueda) {
    inputBusqueda.addEventListener("input", (e) => {
        const textoBusqueda = e.target.value.toLowerCase();

        const productosFiltrados = productos.filter((producto) => {
            return producto.nombre.toLowerCase().includes(textoBusqueda);
        });
        renderizarProductos(productosFiltrados);
    });
}

btnComprar.addEventListener("click", () => {
    if (carrito.length === 0) {
        Swal.fire('Carrito vacío', 'Agrega productos antes de comprar.', 'info');
        return;
    }

    // Simulamos el proceso de compra completo //
    Swal.fire({
        title: 'Procesando pago...',
        timer: 2000,
        didOpen: () => { Swal.showLoading(); }
    }).then(() => {
        Swal.fire('¡Compra exitosa!', 'Gracias por confiar en HardStore.', 'success');
        carrito = [];
        renderizarCarrito();
    });
});

//filtrado por categorías //
const botonesFiltro = document.querySelectorAll(".btn-filtro");

botonesFiltro.forEach(boton => {
    boton.addEventListener("click", (e) => {
        botonesFiltro.forEach(btn => btn.classList.remove("activo"));
        e.currentTarget.classList.add("activo");
        const categoriaElegida = e.currentTarget.dataset.categoria;
        if (categoriaElegida === "todos") {
            renderizarProductos(productos);
        } else {
            const productosFiltrados = productos.filter(producto => producto.categoria === categoriaElegida);
            renderizarProductos(productosFiltrados);
        }
    });
});

if (btnCupon) {
    btnCupon.addEventListener("click", () => {
        if (carrito.length === 0) {
            mensajeCupon.innerText = "Agrega productos al carrito primero.";
            mensajeCupon.className = "cupon-error";
            return;
        }

        if (descuentoAplicado) {
            mensajeCupon.innerText = "¡Ya aplicaste un cupón!";
            mensajeCupon.className = "cupon-error";
            return;
        }
        //validamos el codigo, que siempre sera pasado a mayusculas para evitar errores de tipeo//
        const codigo = inputCupon.value.trim().toUpperCase();
        if (codigo === "PROMO10") {
            descuentoAplicado = true;
            renderizarCarrito();
            mensajeCupon.innerText = "¡Cupón del 10% aplicado con éxito!";
            mensajeCupon.className = "cupon-exito";
            inputCupon.value = "";
        } else {
            mensajeCupon.innerText = "Cupón inválido o expirado.";
            mensajeCupon.className = "cupon-error";
        }
    });
}
//MODO OSCURO//
const btnTheme = document.getElementById("btn-theme");

let modoOscuroActivo = localStorage.getItem("darkMode") === "true";

const aplicarTema = () => {
    if (modoOscuroActivo) {
        document.body.classList.add("dark-mode");
        btnTheme.innerText = "☀️ Modo Claro";
    } else {
        document.body.classList.remove("dark-mode");
        btnTheme.innerText = "🌙 Modo Oscuro";
    }
};

if (btnTheme) {
    btnTheme.addEventListener("click", () => {
        modoOscuroActivo = !modoOscuroActivo;
        localStorage.setItem("darkMode", modoOscuroActivo);
        aplicarTema();
    });
}
aplicarTema()

//Inicializacion//
document.addEventListener("DOMContentLoaded", () => {
    cargarProductos();
    renderizarCarrito();
});