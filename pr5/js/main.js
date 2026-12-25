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

let login = localStorage.getItem('deliveryLogin');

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
function createCardRestaurant() {
    const card = `
        <a class="card card-restaurant">
            <img src="img/pizza-plus/preview.jpg" alt="image" class="card-image" />
            <div class="card-text">
                <div class="card-heading">
                    <h3 class="card-title">Піца плюс</h3>
                    <span class="card-tag tag">50 хвилин</span>
                </div>
                <div class="card-info">
                    <div class="rating">4.5</div>
                    <div class="price">від 200 ₴</div>
                    <div class="category">Піца</div>
                </div>
            </div>
        </a>
    `;

    cardsRestaurants.insertAdjacentHTML('beforeend', card);
}

// картка страви
function createCardGood() {
    const card = document.createElement('div');
    card.className = 'card';

    card.insertAdjacentHTML('beforeend', `
        <img src="img/pizza-plus/pizza-vesuvius.jpg" alt="image" class="card-image" />
        <div class="card-text">
            <div class="card-heading">
                <h3 class="card-title card-title-reg">Піца Везувій</h3>
            </div>
            <div class="card-info">
                <div class="ingredients">Соус томатний, сир "Моцарелла", шинка, пепероні,
                    перець "Халапіння", соус "Тобаско", томати.
                </div>
            </div>
            <div class="card-buttons">
                <button class="button button-primary button-add-cart">
                    <span class="button-card-text">У кошик</span>
                    <span class="button-cart-svg"></span>
                </button>
                <strong class="card-price-bold">545 ₴</strong>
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

            createCardGood();
            createCardGood();
            createCardGood();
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

checkAuth();

createCardRestaurant();
createCardRestaurant();
createCardRestaurant();
