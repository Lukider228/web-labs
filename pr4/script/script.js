'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const btnOpenModal = document.querySelector('#btnOpenModal');
    const modalBlock = document.querySelector('#modalBlock');
    const closeModal = document.querySelector('#closeModal');
    const questionTitle = document.querySelector('#question');
    const formAnswers = document.querySelector('#formAnswers');
    const prevBtn = document.querySelector('#prev');
    const nextBtn = document.querySelector('#next');
    const sendBtn = document.querySelector('#send');

    const questions = [
        {
            question: "Якого кольору бургер?",
            answers: [
                {
                    title: 'Стандарт',
                    url: './image/burger.png'
                },
                {
                    title: 'Чорний',
                    url: './image/burgerBlack.png'
                }
            ],
            type: 'radio'
        },
        {
            question: "З якого м'яса котлета?",
            answers: [
                {
                    title: 'Курка',
                    url: './image/chickenMeat.png'
                },
                {
                    title: 'Яловичина',
                    url: './image/beefMeat.png'
                },
                {
                    title: 'Свинина',
                    url: './image/porkMeat.png'
                }
            ],
            type: 'radio'
        },
        {
            question: "Додаткові інгредієнти ?",
            answers: [
                {
                    title: 'Помідор',
                    url: './image/tomato.png'
                },
                {
                    title: 'Огірок',
                    url: './image/cucumber.png'
                },
                {
                    title: 'Салат',
                    url: './image/salad.png'
                },
                {
                    title: 'Цибуля',
                    url: './image/onion.png'
                }
            ],
            type: 'checkbox'
        },
        {
            question: "Додати соус?",
            answers: [
                {
                    title: 'Часниковий',
                    url: './image/sauce1.png'
                },
                {
                    title: 'Томатний',
                    url: './image/sauce2.png'
                },
                {
                    title: 'Гірчичний',
                    url: './image/sauce3.png'
                }
            ],
            type: 'radio'
        }
    ];

    // відкриття модального вікна
    btnOpenModal.addEventListener('click', () => {
        modalBlock.classList.add('d-block');
        playTest();
    });

    // закриття модального вікна
    closeModal.addEventListener('click', () => {
        modalBlock.classList.remove('d-block');
    });

    const playTest = () => {
        const finalAnswers = [];
        let numberQuestion = 0;

        // виведення відповідей
        const renderAnswers = (index) => {
            questions[index].answers.forEach((answer) => {
                const answerItem = document.createElement('div');
                answerItem.classList.add('answers-item', 'd-flex', 'justify-content-center');

                answerItem.innerHTML = `
                    <input type="${questions[index].type}" id="${answer.title}" name="answer" class="d-none" value="${answer.title}">
                    <label for="${answer.title}" class="d-flex flex-column justify-content-between">
                        <img class="answerImg" src="${answer.url}" alt="burger">
                        <span>${answer.title}</span>
                    </label>
                `;

                formAnswers.appendChild(answerItem);
            });
        };

        // виведення питання
        const renderQuestions = (indexQuestion) => {
            formAnswers.innerHTML = '';

            switch (true) {
                case numberQuestion === 0:
                    questionTitle.textContent = `${questions[indexQuestion].question}`;
                    renderAnswers(indexQuestion);
                    prevBtn.classList.add('d-none');
                    nextBtn.classList.remove('d-none');
                    sendBtn.classList.add('d-none');
                    break;

                case numberQuestion > 0 && numberQuestion <= questions.length - 1:
                    questionTitle.textContent = `${questions[indexQuestion].question}`;
                    renderAnswers(indexQuestion);
                    prevBtn.classList.remove('d-none');
                    nextBtn.classList.remove('d-none');
                    sendBtn.classList.add('d-none');
                    break;

                case numberQuestion === questions.length:
                    questionTitle.textContent = '';
                    formAnswers.innerHTML = `
                        <div class="form-group">
                            <label for="numberPhone">Введіть номер телефону</label>
                            <input type="tel" class="form-control" id="numberPhone" placeholder="Номер телефону">
                        </div>
                    `;
                    prevBtn.classList.add('d-none');
                    nextBtn.classList.add('d-none');
                    sendBtn.classList.remove('d-none');
                    break;

                case numberQuestion === questions.length + 1:
                    formAnswers.textContent = "Дякуємо за вибір! Наш менеджер з вами зв'яжеться.";
                    sendBtn.classList.add('d-none');
                    setTimeout(() => {
                        modalBlock.classList.remove('d-block');
                    }, 2000);
                    break;
            }
        };

        renderQuestions(numberQuestion);

        // збір відповідей користувача
        const checkAnswer = () => {
            const obj = {};
            const inputs = [...formAnswers.elements].filter((input) => input.checked || input.id === 'numberPhone');

            inputs.forEach((input, index) => {
                switch (true) {
                    case numberQuestion >= 0 && numberQuestion <= questions.length - 1:
                        obj[`${index}_${questions[numberQuestion].question}`] = input.value;
                        break;

                    case numberQuestion === questions.length:
                        obj['Номер телефону'] = input.value;
                        break;
                }
            });

            finalAnswers.push(obj);
        };

        prevBtn.onclick = () => {
            numberQuestion--;
            renderQuestions(numberQuestion);
        };

        nextBtn.onclick = () => {
            checkAnswer();
            numberQuestion++;
            renderQuestions(numberQuestion);
        };

        sendBtn.onclick = () => {
            checkAnswer();
            numberQuestion++;
            renderQuestions(numberQuestion);
            console.log(finalAnswers);
        };
    };
});
