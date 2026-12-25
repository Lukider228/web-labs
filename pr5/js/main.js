'use strict';

const buttonAuth = document.querySelector('.button-auth');
const buttonOut = document.querySelector('.button-out');
const userName = document.querySelector('.user-name');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');
const logo = document.querySelector('.logo');
const containerPromo = document.querySelector('.container-promo');
const restaurants = document.querySelector('.restaurants');
const cardsRestaurants = document.querySelector('.cards-restaurants');
const menu = document.querySelector('.menu');
const cardsMenu = document.querySelector('.cards-menu');
const restaurantTitle = document.querySelector('.restaurant-title');
const restaurantRating = document.querySelector('.menu .rating');
const restaurantPrice = document.querySelector('.menu .price');
const restaurantCategory = document.querySelector('.menu .category');
const inputSearch = document.querySelector('.input-search');
const cartButton = document.querySelector('#cart-button');
const modalCart = document.querySelector('.modal-cart');
const modalBody = document.querySelector('.modal-cart .modal-body');
const modalPrice = document.querySelector('.modal-pricetag');
const closeCart = document.querySelector('.modal-cart .close');
const buttonClearCart = document.querySelector('.clear-cart');
const buttonOrder = document.querySelector('.button-order');
const phoneInput = document.querySelector('#phone');

// підключення до бази даних Firebase
firebase.initializeApp({
    databaseURL: 'https://burger-quiz-a5d00-default-rtdb.europe-west1.firebasedatabase.app'
});

let login = localStorage.getItem('deliveryLogin');
let cart = [];

// запит до сервера
const getData = async function (url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Помилка за адресою ${url}, статус помилки ${response.status}`);
    }

    return await response.json();
};

// відкриття і закриття вікна авторизації
function toggleModalAuth() {
    loginInput.style.border = '';
    passwordInput.style.border = '';
    modalAuth.classList.toggle('is-open');

    if (modalAuth.classList.contains('is-open')) {
        disableScroll();
    } else {
        enableScroll();
    }
}

// червона рамка, якщо поле не заповнене
function checkInput(input) {
    if (input.value.trim() === '') {
        input.style.border = '2px solid red';
        return false;
    }
    input.style.border = '';
    return true;
}

// зміна кнопок залежно від авторизації
function checkAuth() {
    if (login) {
        userName.textContent = login;
        userName.style.display = 'inline';
        buttonAuth.style.display = 'none';
        buttonOut.style.display = 'flex';
        cartButton.style.display = 'flex';
        cart = JSON.parse(localStorage.getItem(`deliveryCart_${login}`)) || [];
    } else {
        userName.textContent = '';
        userName.style.display = 'none';
        buttonAuth.style.display = 'flex';
        buttonOut.style.display = 'none';
        cartButton.style.display = 'none';
        cart = [];
    }
}

function logIn(event) {
    event.preventDefault();

    const isLogin = checkInput(loginInput);
    const isPassword = checkInput(passwordInput);
    if (!isLogin || !isPassword) {
        return;
    }

    login = loginInput.value.trim();
    localStorage.setItem('deliveryLogin', login);
    toggleModalAuth();
    checkAuth();
}

function logOut() {
    login = '';
    localStorage.removeItem('deliveryLogin');
    logInForm.reset();
    phoneInput.value = '';
    checkAuth();
    returnMain();
}

// картка ресторану
function createCardRestaurant(restaurant) {
    const { image, kitchen, name, price, products, stars, time_of_delivery: timeOfDelivery } = restaurant;

    const card = `
        <a class="card card-restaurant" data-products="${products}" data-name="${name}"
            data-stars="${stars}" data-price="${price}" data-kitchen="${kitchen}">
            <img src="${image}" alt="image" class="card-image" />
            <div class="card-text">
                <div class="card-heading">
                    <h3 class="card-title">${name}</h3>
                    <span class="card-tag tag">${timeOfDelivery} хвилин</span>
                </div>
                <div class="card-info">
                    <div class="rating">${stars}</div>
                    <div class="price">від ${price} ₴</div>
                    <div class="category">${kitchen}</div>
                </div>
            </div>
        </a>
    `;

    cardsRestaurants.insertAdjacentHTML('beforeend', card);
}

// картка страви
function createCardGood(goods) {
    const { id, description, image, name, price } = goods;

    const card = document.createElement('div');
    card.className = 'card';

    card.insertAdjacentHTML('beforeend', `
        <img src="${image}" alt="image" class="card-image" />
        <div class="card-text">
            <div class="card-heading">
                <h3 class="card-title card-title-reg">${name}</h3>
            </div>
            <div class="card-info">
                <div class="ingredients">${description}</div>
            </div>
            <div class="card-buttons">
                <button class="button button-primary button-add-cart" id="${id}">
                    <span class="button-card-text">У кошик</span>
                    <span class="button-cart-svg"></span>
                </button>
                <strong class="card-price card-price-bold">${price} ₴</strong>
            </div>
        </div>
    `);

    cardsMenu.insertAdjacentElement('beforeend', card);
}

// відкриття меню ресторану
function openGoods(event) {
    const target = event.target;
    const restaurant = target.closest('.card-restaurant');

    if (restaurant) {
        if (login) {
            cardsMenu.textContent = '';
            containerPromo.classList.add('hide');
            restaurants.classList.add('hide');
            menu.classList.remove('hide');

            // інформація про ресторан біля заголовка
            restaurantRating.classList.remove('hide');
            restaurantPrice.classList.remove('hide');
            restaurantTitle.textContent = restaurant.dataset.name;
            restaurantRating.textContent = restaurant.dataset.stars;
            restaurantPrice.textContent = `від ${restaurant.dataset.price} ₴`;
            restaurantCategory.textContent = restaurant.dataset.kitchen;

            getData(`./db/${restaurant.dataset.products}`).then(function (data) {
                data.forEach(createCardGood);
            });
        } else {
            toggleModalAuth();
        }
    }
}

// повернення на головну
function returnMain() {
    containerPromo.classList.remove('hide');
    restaurants.classList.remove('hide');
    menu.classList.add('hide');
}

// пошук страв за назвою
function searchGoods(event) {
    if (event.key !== 'Enter') {
        return;
    }

    const value = inputSearch.value.trim().toLowerCase();

    if (!value) {
        inputSearch.value = '';
        inputSearch.style.backgroundColor = '#ff0000';
        setTimeout(function () {
            inputSearch.style.backgroundColor = '';
        }, 1500);
        return;
    }

    getData('./db/partners.json')
        .then(function (data) {
            // завантажуємо меню всіх ресторанів
            return Promise.all(data.map(function (partner) {
                return getData(`./db/${partner.products}`);
            }));
        })
        .then(function (menus) {
            const resultSearch = menus.flat().filter(function (item) {
                return item.name.toLowerCase().includes(value);
            });

            cardsMenu.textContent = '';
            containerPromo.classList.add('hide');
            restaurants.classList.add('hide');
            menu.classList.remove('hide');

            restaurantRating.classList.add('hide');
            restaurantPrice.classList.add('hide');

            if (resultSearch.length > 0) {
                restaurantTitle.textContent = 'Результат пошуку';
                restaurantCategory.textContent = 'різна кухня';
                resultSearch.forEach(createCardGood);
            } else {
                restaurantTitle.textContent = 'Нічого не знайдено';
                restaurantCategory.textContent = '';
            }
        })
        .catch(function (error) {
            console.log(error.message);
        });
}

// відкриття і закриття кошика
function toggleModalCart() {
    phoneInput.style.border = '';
    modalCart.classList.toggle('is-open');

    if (modalCart.classList.contains('is-open')) {
        disableScroll();
    } else {
        enableScroll();
    }
}

function saveCart() {
    localStorage.setItem(`deliveryCart_${login}`, JSON.stringify(cart));
}

// додавання страви в кошик
function addToCart(event) {
    const buttonAddToCart = event.target.closest('.button-add-cart');

    if (buttonAddToCart) {
        if (!login) {
            toggleModalAuth();
            return;
        }

        const card = buttonAddToCart.closest('.card');
        const title = card.querySelector('.card-title-reg').textContent;
        const cost = card.querySelector('.card-price').textContent;
        const id = buttonAddToCart.id;

        const food = cart.find(function (item) {
            return item.id === id;
        });

        if (food) {
            food.count += 1;
        } else {
            cart.push({ id, title, cost, count: 1 });
        }
        saveCart();
    }
}

// виведення товарів у кошику
function renderCart() {
    modalBody.textContent = '';

    cart.forEach(function ({ id, title, cost, count }) {
        const itemCart = `
            <div class="food-row">
                <span class="food-name">${title}</span>
                <strong class="food-price">${cost}</strong>
                <div class="food-counter">
                    <button class="counter-button counter-minus" data-id="${id}">-</button>
                    <span class="counter">${count}</span>
                    <button class="counter-button counter-plus" data-id="${id}">+</button>
                </div>
            </div>
        `;

        modalBody.insertAdjacentHTML('beforeend', itemCart);
    });

    if (cart.length === 0) {
        modalBody.textContent = 'Кошик порожній';
    }

    modalPrice.textContent = `${getTotalPrice()} ₴`;
}

function getTotalPrice() {
    return cart.reduce(function (result, item) {
        return result + parseFloat(item.cost) * item.count;
    }, 0);
}

function clearCart() {
    cart.length = 0;
    saveCart();
    renderCart();
}

// відправка замовлення в базу даних
function sendOrder() {
    if (cart.length === 0) {
        return;
    }

    const phone = phoneInput.value.replace(/[\s()-]/g, '');
    if (!/^\+?\d{10,12}$/.test(phone)) {
        phoneInput.style.border = '2px solid red';
        return;
    }
    phoneInput.style.border = '';

    const order = {
        login: login,
        phone: phone,
        date: new Date().toLocaleString('uk-UA'),
        goods: cart,
        totalPrice: getTotalPrice()
    };

    buttonOrder.disabled = true;
    firebase.database().ref().child('orders').push(order)
        .then(function () {
            clearCart();
            phoneInput.value = '';
            modalBody.textContent = 'Дякуємо! Ваше замовлення прийнято';
        })
        .catch(function (error) {
            modalBody.textContent = 'Помилка! Замовлення не відправлено';
            console.log(error.message);
        })
        .finally(function () {
            buttonOrder.disabled = false;
        });
}

// зміна кількості товару
function changeCount(event) {
    const target = event.target;

    if (target.classList.contains('counter-button')) {
        const food = cart.find(function (item) {
            return item.id === target.dataset.id;
        });

        if (target.classList.contains('counter-minus')) {
            food.count--;
            if (food.count === 0) {
                cart.splice(cart.indexOf(food), 1);
            }
        }
        if (target.classList.contains('counter-plus')) {
            food.count++;
        }

        saveCart();
        renderCart();
    }
}

buttonAuth.addEventListener('click', toggleModalAuth);
closeAuth.addEventListener('click', toggleModalAuth);
modalAuth.addEventListener('click', function (event) {
    // клік поза вікном
    if (event.target.classList.contains('is-open')) {
        toggleModalAuth();
    }
});
logInForm.addEventListener('submit', logIn);
buttonOut.addEventListener('click', logOut);
cardsRestaurants.addEventListener('click', openGoods);
logo.addEventListener('click', returnMain);
inputSearch.addEventListener('keydown', searchGoods);
cardsMenu.addEventListener('click', addToCart);
modalBody.addEventListener('click', changeCount);
closeCart.addEventListener('click', toggleModalCart);
cartButton.addEventListener('click', function () {
    renderCart();
    toggleModalCart();
});
modalCart.addEventListener('click', function (event) {
    if (event.target.classList.contains('is-open')) {
        toggleModalCart();
    }
});
buttonClearCart.addEventListener('click', clearCart);
buttonOrder.addEventListener('click', sendOrder);

checkAuth();

getData('./db/partners.json').then(function (data) {
    data.forEach(createCardRestaurant);
});
