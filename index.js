// NAV MENU
const menuBtn = document.querySelector(".nav__menu");
const nav = document.querySelector(".nav");

if (menuBtn && nav) 
  menuBtn.addEventListener("click", () => {
    nav.classList.toggle("nav__expanded");
  });

// DOM ELEMENTS
const cartBtn = document.querySelector(".nav__cart");
const cartModal = document.querySelector(".cart");
const backDrop = document.querySelector(".backdrop");
const closeModal = document.querySelector(".btn--close-cart");
const closeIcon = document.querySelector(".cart__close");
const cartItems = document.querySelector(".cart__count");
const cartTotal = document.querySelector(".cart__total");
const cartContent = document.querySelector(".cart__content");
const productsDOM = document.querySelectorAll(".product-cart");
const clearCartBtn = document.querySelector(".btn--clear-cart");

let cart = [];
let buttonsDOM = [];

// GET PRODUCTS FROM HTML
class Products {
  getProducts() {
    const products = [];
    productsDOM.forEach((productElement, index) => {
      const id = index + 1;
      const title = productElement.querySelector(
        ".product-cart__title"
      ).innerText;
      const price = parseInt(
        productElement
          .querySelector(".product-cart__price")
          .innerText.replace(/[^0-9]/g, "")
      );
      const imageUrl = productElement.querySelector("img").src;
      products.push({ id, title, price, imageUrl });
    });
    return products;
  }
}

// UI CLASS
class UI {
  displayProducts(products) {
    this.getCartBtns();
  }

  getCartBtns() {
    const addToCartBtns = [...document.querySelectorAll(".btn.btn--primary")];
    buttonsDOM = addToCartBtns;

    addToCartBtns.forEach((btn, index) => {
      const productElement = productsDOM[index];
      const id = index + 1;
      const isInCart = cart.find((item) => item.id === id);
      btn.dataset.id = id;

      if (isInCart) {
        btn.innerText = "داخل سبد";
        btn.disabled = true;
      }

      btn.addEventListener("click", (event) => {
        event.target.innerText = "داخل سبد";
        event.target.disabled = true;

        const title = productElement.querySelector(
          ".product-cart__title"
        ).innerText;
        const price = parseInt(
          productElement
            .querySelector(".product-cart__price")
            .innerText.replace(/[^0-9]/g, "")
        );
        const imageUrl = productElement.querySelector("img").src;

        const addedProduct = { id, title, price, imageUrl, quantity: 1 };
        cart = [...cart, addedProduct];

        Storage.saveCart(cart);
        this.setCartValue(cart);
        this.addCartItem(addedProduct);
      });
    });
  }

  setCartValue(cart) {
    let tempCartItems = 0;
    const totalPrice = cart.reduce((acc, curr) => {
      tempCartItems += curr.quantity;
      return curr.quantity * curr.price + acc;
    }, 0);

    if (cartTotal)
      cartTotal.innerText = `مجموع: ${totalPrice.toLocaleString()} تومان`;
    if (cartItems) cartItems.innerText = tempCartItems;
  }

  addCartItem(cartItem) {
    const div = document.createElement("div");
    div.classList.add("cart-item");
    div.innerHTML = `
      <div><img class="cart-item__img" src=${cartItem.imageUrl} /></div>
      <div class="cart-item__desc">
        <h4 class="cart-item__title">${cartItem.title}</h4>
        <h5 class="cart-item__price">${cartItem.price.toLocaleString()} تومان</h5>
      </div>
      <div class="cart-item__controller">
        <i class="fas fa-chevron-up cart-item__increase" data-id=${
          cartItem.id
        }></i>
        <p class="cart-item__quantity">${cartItem.quantity}</p>
        <i class="fas fa-chevron-down cart-item__decrease" data-id=${
          cartItem.id
        }></i>
      </div>
      <i class="fas fa-trash cart-item__remove" data-id=${cartItem.id}></i>
    `;
    cartContent.appendChild(div);
  }

  setupApp() {
    cart = Storage.getCart();
    this.setCartValue(cart);
    this.populateCart(cart);
  }

  populateCart(cart) {
    cart.forEach((item) => this.addCartItem(item));
  }

  cartLogic() {
    clearCartBtn.addEventListener("click", () => {
      this.clearCart();
    });

    cartContent.addEventListener("click", (event) => {
      if (event.target.classList.contains("cart-item__remove")) {
        const removeItem = event.target;
        const id = removeItem.dataset.id;
        console.log(id);
        cartContent.removeChild(removeItem.parentElement);

        this.removeItem(id);
      } else if (event.target.classList.contains("cart-item__increase")) {
        const addQuantity = event.target;
        const id = addQuantity.dataset.id;
        const addedItem = cart.find((c) => c.id == id);
        addedItem.quantity++;
        Storage.saveCart(cart);
        this.setCartValue(cart);
        addQuantity.nextElementSibling.innerText = addedItem.quantity;
      } else if (event.target.classList.contains("cart-item__decrease")) {
        const subQuantity = event.target;
        const id = subQuantity.dataset.id;
        const substractedItem = cart.find((c) => c.id == id);

        if (substractedItem.quantity === 1) {
          this.removeItem(id);
          cartContent.removeChild(subQuantity.parentElement.parentElement);
          return;
        }

        substractedItem.quantity--;
        Storage.saveCart(cart);
        this.setCartValue(cart);
        subQuantity.previousElementSibling.innerText = substractedItem.quantity;
      }
    });
  }

  clearCart() {
    cart.forEach((item) => this.removeItem(item.id));
    while (cartContent.children.length) {
      cartContent.removeChild(cartContent.children[0]);
    }

    buttonsDOM.forEach((btn) => {
      btn.disabled = false;
      btn.innerText = "افزودن به سبد خرید";
    });

    closeModalFunction();
  }

  removeItem(id) {
    cart = cart.filter((cartItem) => cartItem.id != id);
    this.setCartValue(cart);
    Storage.saveCart(cart);

    const button = this.getSingleButton(id);
    // if (button) {
    button.disabled = false;
    button.innerText = "افزودن به سبد خرید";
    // }
  }

  getSingleButton(id) {
    return buttonsDOM.find((btn) => parseInt(btn.dataset.id) === parseInt(id));
  }
}

// STORAGE CLASS
class Storage {
  static saveProducts(products) {
    localStorage.setItem("products", JSON.stringify(products));
  }

  static getProduct(id) {
    const _products = JSON.parse(localStorage.getItem("products")) || [];
    return _products.find((p) => p.id == id);
  }

  static saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  static getCart() {
    return localStorage.getItem("cart")
      ? JSON.parse(localStorage.getItem("cart"))
      : [];
  }
}

// RUN
document.addEventListener("DOMContentLoaded", () => {
  const ui = new UI();
  ui.setupApp();
  const products = new Products();
  const productsData = products.getProducts();
  ui.displayProducts(productsData);

  ui.cartLogic();
  Storage.saveProducts(productsData);
});

// MODAL
function showModalFunction() {
  backDrop.style.display = "block";
  cartModal.style.opacity = "1";
  cartModal.style.top = "20%";
}

function closeModalFunction() {
  backDrop.style.display = "none";
  cartModal.style.opacity = "0";
  cartModal.style.top = "-100%";
}

cartBtn.addEventListener("click", showModalFunction);
closeModal.addEventListener("click", closeModalFunction);
backDrop.addEventListener("click", closeModalFunction);
closeIcon.addEventListener("click", closeModalFunction);

// FILTER-SEARCH
const filterBtns = document.querySelectorAll(".filter-btn");
const searchInput = document.querySelector(".input");
const allProducts = document.querySelectorAll(".product-cart");

const filters = {
  text: "",
  scent: "",
};

const scentMap = {
  jimmy1: "گرم و تلخ",
  jimmy2: "گرم و شیرین",
  jimmy3: "سرد و شیرین",
};

function filterProducts() {
  allProducts.forEach((product) => {
    const title = product
      .querySelector(".product-cart__title")
      .innerText.toLowerCase();
    const scent = product
      .querySelector(".product-cart__scent")
      .innerText.trim();

    const matchText =
      title.includes(filters.text.toLowerCase()) ||
      scent.includes(filters.text);

    const matchScent =
      filters.scent === "" ||
      scent === scentMap[filters.scent] ||
      scent.includes(filters.scent);

    if (matchText && matchScent) {
      product.style.display = "block";
    } else {
      product.style.display = "none";
    }
  });
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const selected = e.target.dataset.filter;
    filters.scent = selected;

    filterBtns.forEach((b) => b.classList.remove("active"));
    e.target.classList.add("active");

    filterProducts();
  });
});

searchInput.addEventListener("input", (e) => {
  filters.text = e.target.value.trim();
  filterProducts();
});
