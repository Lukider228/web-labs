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

let login = localStorage.getItem('deliveryLogin');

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
    } else {
        userName.textContent = '';
        userName.style.display = 'none';
        buttonAuth.style.display = 'flex';
        buttonOut.style.display = 'none';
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
    checkAuth();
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
    const { description, image, name, price } = goods;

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
                <button class="button button-primary button-add-cart">
                    <span class="button-card-text">У кошик</span>
                    <span class="button-cart-svg"></span>
                </button>
                <strong class="card-price-bold">${price} ₴</strong>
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

checkAuth();

getData('./db/partners.json').then(function (data) {
    data.forEach(createCardRestaurant);
});
