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

    // підключення до бази даних Firebase
    firebase.initializeApp({
        databaseURL: 'https://burger-quiz-a5d00-default-rtdb.europe-west1.firebasedatabase.app'
    });

    // отримання питань з бази даних
    const getData = () => {
        questionTitle.textContent = '';
        formAnswers.textContent = 'Завантаження...';
        prevBtn.classList.add('d-none');
        nextBtn.classList.add('d-none');
        sendBtn.classList.add('d-none');

        firebase.database().ref().child('questions').once('value')
            .then((snap) => playTest(snap.val()))
            .catch((err) => {
                formAnswers.textContent = 'Помилка завантаження даних!';
                console.error(err);
            });
    };

    // відкриття модального вікна
    btnOpenModal.addEventListener('click', () => {
        modalBlock.classList.add('d-block');
        getData();
    });

    // закриття модального вікна
    closeModal.addEventListener('click', () => {
        modalBlock.classList.remove('d-block');
    });

    const playTest = (questions) => {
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

            // запис відповідей у базу даних
            firebase.database().ref().child('contacts').push(finalAnswers);
            console.log(finalAnswers);
        };
    };
});
