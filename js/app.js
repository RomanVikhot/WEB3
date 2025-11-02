document.addEventListener('DOMContentLoaded', () => {

    // --- 1. СТАН (НАШІ ДАНІ) ---
    let zoos = [
        { id: 1, name: 'Львівський "Лімпопо"', visitors: 500000, animals: 300, imageUrl: '/img/image_6294c2269de162.98686377.jpg' },
        { id: 2, name: 'Київський зоопарк', visitors: 800000, animals: 450, imageUrl: '/img/photo_2022-05-12_08-56-01.jpg' },
        { id: 3, name: 'Харківський зоопарк', visitors: 750000, animals: 500, imageUrl: '/img/завантаження.jpg' },
        { id: 4, name: 'Одеський зоопарк', visitors: 400000, animals: 250, imageUrl: '/img/7ebd98ed21157410469edd1c780d1704.jpeg' }
    ];

    // --- 2. ЕЛЕМЕНТИ DOM (З ЧИМ МИ ПРАЦЮЄМО) ---
    const zooList = document.getElementById('zoo-list');
    const form = document.getElementById('zooForm');
    const modalElement = document.getElementById('zooModal');
    const modal = new bootstrap.Modal(modalElement);
    const modalTitle = document.getElementById('modalTitle');
    const zooIdField = document.getElementById('zooId');
    
    // Елементи керування
    const calculateBtn = document.getElementById('calculateTotalAnimals');
    const totalAnimalsEl = document.getElementById('totalAnimals');
    const sortSwitch = document.getElementById('sortSwitch');
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const searchClearBtn = document.getElementById('searchClearBtn');

    
    // --- 3. ОСНОВНІ ФУНКЦІЇ (ЩО ПРОГРАМА ВМІЄ РОБИТИ) ---

    /**
     * Головна функція, яка відповідає за відображення зоопарків.
     * Вона бере дані з 'zoos', фільтрує, сортує і малює HTML.
     */
    function renderZoos() {
        zooList.innerHTML = ''; 
        
        // 1. Фільтрація (пошук)
        const searchTerm = searchInput.value.toLowerCase();
        const filteredZoos = zoos.filter(z => 
            z.name.toLowerCase().includes(searchTerm)
        );

        // 2. Сортування
        // Ось *вся логіка сортування* - вона в одному місці.
        if (sortSwitch.checked) {
            filteredZoos.sort((a, b) => b.visitors - a.visitors); // За спаданням відвідувачів
        } else {
            filteredZoos.sort((a, b) => a.id - b.id); // За замовчуванням (по ID)
        }
        
        // 3. Рендеринг (малювання)
        filteredZoos.forEach(z => {
            const card = `
                <div class="col">
                    <div class="card h-100">
                        <img src="${z.imageUrl}" class="card-img-top" alt="${z.name}" onerror="this.src='https://via.placeholder.com/300x180.png?text=No+Image'">
                        <div class="card-body">
                            <h5 class="card-title">${z.name}</h5>
                            <p class="card-text">
                                <strong>Відвідувачі (в рік):</strong> ${z.visitors.toLocaleString()}<br>
                                <strong>Кількість тварин:</strong> ${z.animals}
                            </p>
                        </div>
                        <div class="card-footer bg-transparent border-top-0">
                            <div class="d-flex justify-content-end">
                                <button class="btn btn-outline-primary btn-sm me-2" onclick="editZoo(${z.id})">Редагувати</button>
                                <button class="btn btn-outline-danger btn-sm" onclick="deleteZoo(${z.id})">Видалити</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            zooList.insertAdjacentHTML('beforeend', card);
        });
    } 

    /**
     * Обробляє відправку форми (Додавання або Редагування).
     */
    function handleFormSubmit(event) {
        event.preventDefault(); 

        const name = document.getElementById('zooName').value.trim();
        const imageUrl = document.getElementById('zooImage').value.trim();

        if (!name) {
            alert('Назва зоопарку не може бути порожньою!');
            return; 
        }

        const zooData = {
            name: name,
            imageUrl: imageUrl,
            visitors: parseInt(document.getElementById('zooVisitors').value),
            animals: parseInt(document.getElementById('zooAnimals').value)
        };
        
        const id = zooIdField.value;

        if (id) {
            // Редагуємо існуючий
            const index = zoos.findIndex(z => z.id == id);
            zoos[index] = { ...zoos[index], ...zooData }; 
        } else {
            // Додаємо новий
            zooData.id = Date.now(); 
            zoos.push(zooData);
        }
        
        renderZoos(); // Оновлюємо список
        modal.hide(); // Ховаємо вікно
    }

    /**
     * Очищує поля форми, коли модальне вікно закривається.
     */
    function clearModalForm() {
        modalTitle.textContent = "Дані про зоопарк";
        form.reset();
        zooIdField.value = '';
    }

    /**
     * Рахує і показує загальну кількість тварин.
     */
    function calculateTotalAnimals() {
        const total = zoos.reduce((sum, z) => sum + z.animals, 0);
        totalAnimalsEl.textContent = total;
    }

    /**
     * Очищує пошук і оновлює список.
     */
    function clearSearch() {
        searchInput.value = ''; 
        renderZoos();
    }

    // --- ФУНКЦІЇ ДЛЯ HTML (onclick) ---
    // Ці функції мають бути "глобальними", тому ми вішаємо їх на 'window'.

    /**
     * Відкриває модальне вікно для редагування.
     */
    window.editZoo = function(id) {
        const zooToEdit = zoos.find(z => z.id === id);
        if (zooToEdit) {
            modalTitle.textContent = "Редагувати зоопарк";
            zooIdField.value = zooToEdit.id;
            document.getElementById('zooName').value = zooToEdit.name;
            document.getElementById('zooImage').value = zooToEdit.imageUrl;
            document.getElementById('zooVisitors').value = zooToEdit.visitors;
            document.getElementById('zooAnimals').value = zooToEdit.animals;
            modal.show();
        }
    }

    /**
     * Видаляє зоопарк.
     */
    window.deleteZoo = function(id) {
        if (confirm('Ви впевнені, що хочете видалити цей зоопарк?')) {
            zoos = zoos.filter(z => z.id !== id);
            renderZoos(); // Оновлюємо список
        }
    }


    // --- 4. "ПІДКЛЮЧЕННЯ" (ОБРОБНИКИ ПОДІЙ) ---
    // Тут ми кажемо, КОЛИ запускати наші функції.

    // Форма: запускати 'handleFormSubmit' при відправці
    form.addEventListener('submit', handleFormSubmit);

    // Модальне вікно: запускати 'clearModalForm', коли воно сховалось
    modalElement.addEventListener('hidden.bs.modal', clearModalForm);

    // Кнопка "Підрахувати": запускати 'calculateTotalAnimals' при кліку
    calculateBtn.addEventListener('click', calculateTotalAnimals);

    // Перемикач сортування: запускати 'renderZoos' при зміні
    sortSwitch.addEventListener('change', renderZoos);

    // Форма пошуку: запускати 'renderZoos' при відправці (Enter)
    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        renderZoos(); 
    });

    // Кнопка "Очистити пошук": запускати 'clearSearch' при кліку
    searchClearBtn.addEventListener('click', clearSearch);

    
    // --- 5. ПЕРШИЙ ЗАПУСК ---
    // Відобразити всі картки, коли сторінка завантажилась
    renderZoos();

});