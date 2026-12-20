var swiper = new Swiper(".mySwiper", {
  loop: true,
  navigation: {
    nextEl: "#next",
    prevEl: "#prev",
  },
});

const cartIcon = document.querySelector('.cart-icon');
const cartTab = document.querySelector('.cart-tab');
const closeBtn = document.querySelector('.close-btn');
const cardList = document.querySelector('.card-list');
const cartList = document.querySelector('.cart-list');
const cartTotal = document.querySelector('.cart-total');
const cartValue = document.querySelector('.cart-value');
const hambugur = document.querySelector('.hambugur');
const mobileMenu = document.querySelector('.mobile-menu');
const bars = document.querySelector('.hambugur i'); 

cartIcon.addEventListener('click', () =>
  cartTab.classList.add('cart-tab-active')
);

closeBtn.addEventListener('click', () =>
  cartTab.classList.remove('cart-tab-active')
);


hambugur.addEventListener('click', (e) => {
  e.preventDefault();

  mobileMenu.classList.toggle('mobile-menu-active');

  if (bars.classList.contains('fa-bars')) {
    bars.classList.remove('fa-bars');
    bars.classList.add('fa-xmark');
  } else {
    bars.classList.remove('fa-xmark');
    bars.classList.add('fa-bars');
  }
});

let productList = [];
let cartProduct = [];

const updateTotal = () => {
  let totalPrice = 0;
  let totalQuantity = 0;

  document.querySelectorAll('.item').forEach(item => {
    const quantity = parseInt(
      item.querySelector('.quantity-value').textContent
    );
    const price = parseFloat(
      item.querySelector('.item-total').textContent.replace('$', '')
    );

    totalPrice += price;
    totalQuantity += quantity;
  });

  cartTotal.textContent = `$${totalPrice.toFixed(2)}`;
  cartValue.textContent = totalQuantity;
};

const showCards = () => {
  productList.forEach(product => {
    const orderCard = document.createElement('div');
    orderCard.classList.add('order-card');

    orderCard.innerHTML = `
      <div class="card-image">
        <img src="${product.image}">
      </div>
      <h4>${product.name}</h4>
      <h4 class="price">${product.price}</h4>
      <a href="#" class="btn card-btn">Add to Card</a>
    `;

    cardList.appendChild(orderCard);

    const cardBtn = orderCard.querySelector('.card-btn');
    cardBtn.addEventListener('click', (e) => {
      e.preventDefault();
      addToCart(product);
    });
  });

  const addToCart = (product) => {
    const existingProduct = cartProduct.find(
      item => item.id === product.id
    );

    if (existingProduct) {
      alert('Item already in your cart!');
      return;
    }

    cartProduct.push(product);

    let quantity = 1;
    let price = parseFloat(product.price.replace('$', ''));

    const cartItem = document.createElement('div');
    cartItem.classList.add('item');

    cartItem.innerHTML = `
      <div class="item-image">
        <img src="${product.image}">
      </div>
      <div class="detail">
        <h4>${product.name}</h4>
        <h4 class="item-total">${product.price}</h4>
      </div>
      <div class="flex">
        <a href="#" class="quantity-btn minus">
          <i class="fa-solid fa-minus"></i>
        </a>
        <h4 class="quantity-value">${quantity}</h4>
        <a href="#" class="quantity-btn plus">
          <i class="fa-solid fa-plus"></i>
        </a>
      </div>
    `;

    cartList.appendChild(cartItem);
    updateTotal();

    const plusBtn = cartItem.querySelector('.plus');
    const minusBtn = cartItem.querySelector('.minus');
    const quantityValue = cartItem.querySelector('.quantity-value');
    const itemTotal = cartItem.querySelector('.item-total');

    plusBtn.addEventListener('click', (e) => {
      e.preventDefault();
      quantity++;
      quantityValue.textContent = quantity;
      itemTotal.textContent = `$${(price * quantity).toFixed(2)}`;
      updateTotal();
    });

    minusBtn.addEventListener('click', (e) => {
      e.preventDefault();

      if (quantity > 1) {
        quantity--;
        quantityValue.textContent = quantity;
        itemTotal.textContent = `$${(price * quantity).toFixed(2)}`;
        updateTotal();
      } else {
        cartItem.remove();
        cartProduct = cartProduct.filter(
          item => item.id !== product.id
        );
        updateTotal();
      }
    });
  };
};

const initApp = () => {
  fetch('products.json')
    .then(response => response.json())
    .then(data => {
      productList = data;
      showCards();
    });
};

initApp();

//username
document.addEventListener('DOMContentLoaded', () => {
  const usernameDisplay = document.createElement('div'); // username display
  const logo = document.querySelector('.logo');

  // Desktop Sign In / Log Out button
  const desktopBtn = document.querySelector('.desktop-action .btn'); 
  // Mobile Sign In / Log Out button inside menu
  const mobileBtn = document.querySelector('.mobile-menu .btn'); 

  // Insert username display below logo
  usernameDisplay.id = 'username-display';
  usernameDisplay.style.display = 'none';
  usernameDisplay.style.fontWeight = '700';
  usernameDisplay.style.color = '#F2BD12';
  usernameDisplay.style.marginTop = '0.5rem';
  logo.parentNode.insertBefore(usernameDisplay, logo.nextSibling);

  const updateUI = () => {
    const userName = localStorage.getItem('userName'); // <-- fetch fresh every time

    if(userName){
      // User signed in
      logo.style.display = 'none';
      usernameDisplay.textContent = `👋 ${userName}`;
      usernameDisplay.style.display = 'block';

      if(desktopBtn){
        desktopBtn.innerHTML = `<i class="fa-solid fa-arrow-right-from-bracket"></i> Log Out`;
        desktopBtn.removeAttribute('href'); // remove link
      }
      if(mobileBtn){
        mobileBtn.innerHTML = `<i class="fa-solid fa-arrow-right-from-bracket"></i> Log Out`;
        mobileBtn.removeAttribute('href'); // remove link
      }

    } else {
      // User not signed in
      logo.style.display = 'block';
      usernameDisplay.style.display = 'none';

      if(desktopBtn){
        desktopBtn.innerHTML = `<i class="fa-solid fa-right-to-bracket"></i> Sign In`;
        desktopBtn.href = 'signin.html';
      }
      if(mobileBtn){
        mobileBtn.innerHTML = `<i class="fa-solid fa-right-to-bracket"></i> Sign In`;
        mobileBtn.href = 'signin.html';
      }
    }
  }

  updateUI(); // initial UI update

  // Handle button click for Log Out
  const handleClick = (e) => {
    const btn = e.target.closest('.desktop-action .btn, .mobile-menu .btn');
    if(!btn) return;

    if(localStorage.getItem('userName')){
      e.preventDefault(); // prevent default link
      localStorage.removeItem('userName'); // logout
      updateUI(); // immediately update UI without refresh
    }
  }

  document.body.addEventListener('click', handleClick);
});



/*var swiper = new Swiper(".mySwiper", {
  loop: true,
  navigation: {
    nextEl: "#next",
    prevEl: "#prev",
  },
});

const cartIcon = document.querySelector('.cart-icon');
const cartTab = document.querySelector('.cart-tab');
const closeBtn = document.querySelector('.close-btn');
const cardList = document.querySelector('.card-list');
const cartList = document.querySelector('.cart-list');
const cartTotal = document.querySelector('.cart-total');
const cartValue = document.querySelector('.cart-value');
const hambugur = document.querySelector('.hambugur');
const mobileMenu = document.querySelector('.mobile-menu');
const bars = document.querySelector('.fa-bars')


cartIcon.addEventListener('click', () => cartTab.classList.add('cart-tab-active'));
closeBtn.addEventListener('click', () => cartTab.classList.remove('cart-tab-active'));
hambugur.addEventListener('click', ()=>mobileMenu.classList.toggle('mobile-menu-active'));
hambugur.addEventListener('click', ()=>bars.classList.toggle('fa-xmark'));


let productList = [];
let cartProduct = [];

const updateTotal = () => {

  let totalPrice = 0;
  let totalQuantity = 0;

  document.querySelectorAll('.item').forEach(item => {

    const quantity = parseInt(item.querySelector('.quantity-value').textContent);
    const price = parseFloat(item.querySelector('.item-total').textContent.replace('$', ''));

    totalPrice += price;
    totalQuantity += quantity;
  })
    cartTotal.textContent = `$${totalPrice.toFixed(2)}`
    cartValue.textContent = totalQuantity;
}

const showCards = () => {
  productList.forEach(product => {
    const orderCard = document.createElement('div');
    orderCard.classList.add('order-card');


    orderCard.innerHTML = `
    <div class="card-image">
    <img src="${product.image}">
    </div>
    <h4>${product.name}</h4>
    <h4 class="price">${product.price}</h4>
    <a href="#" class="btn card-btn">Add to Card</a>
    `

    cardList.appendChild(orderCard)

    const cardBtn = orderCard.querySelector('.card-btn');
    cardBtn.addEventListener('click', (e) => {
      e.preventDefault();

      addToCart(product);
    })


  });

  const addToCart = (product) => {

    const existingProduct = cartProduct.find(item => item.id === product.id);
    if (existingProduct) {
      alert('item already in your card!');
      return;
    }
    cartProduct.push(product);

    let quantity = 1;
    let price = parseFloat(product.price.replace('$', ''))

    const cartItem = document.createElement('div');
    cartItem.classList.add('item')

    cartItem.innerHTML = `                          
      <div class="item-image">
                <img src="${product.image}">
                      </div>
                      <div class="detail">
                          <h4>${product.name}</h4>
                          <h4 class="item-total">${product.price}</h4>
                      </div>
                      <div class="flex">
                  <a href="#" class="quantity-btn minus">
                         <i class="fa-solid fa-minus"></i>
                  </a>
                  <h4 class="quantity-value">${quantity}</h4>
                   <a href="#" class="quantity-btn plus">
                        <i class="fa-solid fa-plus"></i>
                  </a>
               </div>
               `;

    cartList.appendChild(cartItem);
    updateTotal();

    const plusBtn = cartItem.querySelector('.plus');
    const quantityValue = cartItem.querySelector('.quantity-value');
    const itemTotal = cartItem.querySelector('.item-total');
    const minusBtn = cartItem.querySelector('.minus');

    plusBtn.addEventListener('click', (e) => {
      e.preventDefault()
      quantity++;
      quantityValue.textContent = quantity;
      itemTotal.textContent = `$${(price * quantity).toFixed(2)}`
      updateTotal();
    });

    minusBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (quantity > 1) {
        quantity--;
        quantityValue.textContent = quantity;
        itemTotal.textContent = `$${(price * quantity).toFixed(2)}`
        updateTotal();
      }
      else {
        cartItem.classList.add('slide-out')

        setTimeout(() => {
          cartItem.remove();
          cartProduct = cartProduct.filter(item => item.id !== product.id);
          updateTotal();
        }, 300)
      }
    })
  }
}

const initApp = () => {
  fetch('products.json').then
    (response => response.json()).then
    (data => {
      productList = data;
      showCards();
    })
}
initApp();*/