
// Background is now loaded via script tag in HTML

// --- MOCK DATA & CONFIG ---
const CITIES = ["Москва", "Санкт-Петербург", "Грозный", "Казань", "Сочи", "Екатеринбург"];
const WAGON_TYPES = {
    LUX: { rows: 5, cols: 2, priceMult: 2.5, name: "Люкс" },
    COUPE: { rows: 9, cols: 4, priceMult: 1.5, name: "Купе" },
    PLATZ: { rows: 10, cols: 6, priceMult: 1.0, name: "Плацкарт" } 
};

// Generate Mock Trains
function generateTrains(from, to, date) {
    const count = Math.floor(Math.random() * 5) + 3; // 3 to 8 trains
    const trains = [];
    
    for (let i = 0; i < count; i++) {
        const hour = Math.floor(Math.random() * 24);
        const min = Math.floor(Math.random() * 60);
        const duration = Math.floor(Math.random() * 10) + 4; // 4-14 hours
        
        const departure = new Date(date);
        departure.setHours(hour, min);
        
        const arrival = new Date(departure);
        arrival.setHours(departure.getHours() + duration);
        
        trains.push({
            id: `TR-${Math.floor(Math.random() * 10000)}`,
            number: `${Math.floor(Math.random() * 900)}A`,
            from,
            to,
            departure: departure,
            arrival: arrival,
            price: Math.floor(Math.random() * 5000) + 2000,
            type: Math.random() > 0.5 ? 'High-Speed' : 'Standard',
            wagons: generateWagons()
        });
    }
    return trains.sort((a, b) => a.departure - b.departure);
}

function generateWagons() {
    const wagons = [];
    for(let i=1; i<=5; i++) {
        const typeKey = Object.keys(WAGON_TYPES)[Math.floor(Math.random() * Object.keys(WAGON_TYPES).length)];
        wagons.push({
            number: i,
            type: WAGON_TYPES[typeKey],
            seats: generateSeats(WAGON_TYPES[typeKey])
        });
    }
    return wagons;
}

function generateSeats(type) {
    const totalSeats = type.rows * type.cols;
    const seats = [];
    for(let i=1; i<=totalSeats; i++) {
        seats.push({
            id: i,
            occupied: Math.random() < 0.3 // 30% chance occupied
        });
    }
    return seats;
}

// --- APP STATE ---
const state = {
    currentView: 'search-view',
    searchResults: [],
    selectedTrain: null,
    selectedWagon: null,
    selectedSeats: [],
    myTickets: []
};

// --- DOM ELEMENTS ---
const els = {
    app: document.getElementById('app'),
    content: document.getElementById('content-container'),
    searchBtn: document.getElementById('search-btn'),
    inputs: {
        from: document.querySelector('input[placeholder="Город отправления"]'),
        to: document.querySelector('input[placeholder="Город прибытия"]'),
        date: document.querySelector('input[type="date"]')
    }
};

// Initialize Date Input with today
els.inputs.date.valueAsDate = new Date();

// --- EVENT LISTENERS ---
els.searchBtn.addEventListener('click', handleSearch);

// --- LOGIC ---

function handleSearch() {
    const from = els.inputs.from.value;
    const to = els.inputs.to.value;
    const date = els.inputs.date.value;
    
    if(!from || !to) return alert("Пожалуйста, укажите города.");

    // Loading Animation Simulation
    const btnText = els.searchBtn.innerText;
    els.searchBtn.innerText = "Поиск...";
    
    setTimeout(() => {
        state.searchResults = generateTrains(from, to, date);
        els.searchBtn.innerText = btnText;
        renderTrainList();
        window.switchView('list-view');
    }, 800);
}

window.switchView = (viewId) => {
    // Update Nav Active State
    document.querySelectorAll('.nav a').forEach(link => {
        link.classList.remove('active');
        if(link.dataset.target === viewId) link.classList.add('active');
    });

    // Animate out current view
    const current = document.querySelector('.active-view');
    
    if (current) {
        // If we are already on this view, do nothing
        if(current.id === viewId) return;

        gsap.to(current, {
            opacity: 0,
            y: -20,
            duration: 0.5,
            onComplete: () => {
                current.classList.remove('active-view');
                current.classList.add('hidden'); // Explicitly hide
                current.style.display = 'none'; 
                
                // Prepare and Animate in new view
                showNextView(viewId);
            }
        });
    } else {
        showNextView(viewId);
    }
}

function showNextView(viewId) {
    const next = document.getElementById(viewId);
    if(next) {
        next.classList.remove('hidden'); // Explicitly unhide
        next.style.display = 'flex';
        next.classList.add('active-view');
        gsap.fromTo(next, 
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5, clearProps: "transform" }
        );
    }
}

// --- PAGE LOGIC ---

window.loadSchedule = () => {
    // Generate a big list of random trains for schedule (General Timetable)
    const trains = [];
    // Generate 10 random trains
    for(let i=0; i<10; i++) {
        const fromCity = CITIES[Math.floor(Math.random() * CITIES.length)];
        let toCity = CITIES[Math.floor(Math.random() * CITIES.length)];
        while(fromCity === toCity) toCity = CITIES[Math.floor(Math.random() * CITIES.length)];
        
        trains.push(...generateTrains(fromCity, toCity, new Date()));
    }
    // Take first 8 only for clean look
    const displayTrains = trains.sort((a,b) => Math.random() - 0.5).slice(0, 8);

    const scheduleView = document.getElementById('schedule-view');
    
    scheduleView.innerHTML = `
        <h2 style="margin-bottom: 2rem; font-family: var(--font-display);">Табло отправлений</h2>
        <div class="train-list">
            ${displayTrains.map(train => `
                <div class="train-card" style="cursor: default; border-left: 3px solid var(--accent);">
                    <div class="train-info">
                        <h3>${train.number}</h3>
                        <div class="train-route">
                            <span style="color: #fff;">${train.from}</span>
                            <span style="color: var(--accent)">⟶</span>
                            <span style="color: #fff;">${train.to}</span>
                        </div>
                        <div style="margin-top: 0.5rem; font-size: 0.9rem; color: #888;">
                            Отправление: ${train.departure.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                    </div>
                    <div class="train-price" style="font-size: 1rem; color: #888; display:flex; flex-direction:column; align-items:flex-end;">
                        <span>Ежедневно</span>
                        <span style="font-size: 0.8rem; color: var(--accent);">В пути: ${Math.floor((train.arrival - train.departure)/3600000)}ч</span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

window.loadMyTickets = () => {
    const ticketsView = document.getElementById('tickets-view');
    
    if(state.myTickets.length === 0) {
        ticketsView.innerHTML = `
            <h2 style="margin-bottom: 1rem; font-family: var(--font-display);">Мои билеты</h2>
            <p style="color: #888;">У вас пока нет активных билетов.</p>
            <button class="primary-btn" onclick="window.switchView('search-view')" style="margin-top: 1rem;">Найти билет</button>
        `;
        return;
    }

    ticketsView.innerHTML = `
        <h2 style="margin-bottom: 2rem; font-family: var(--font-display);">Мои билеты</h2>
        <div class="train-list">
            ${state.myTickets.map(ticket => `
                <div class="train-card" style="border-color: var(--accent); background: rgba(212, 175, 55, 0.05);">
                    <div class="train-info">
                        <h3>${ticket.train.number}</h3>
                        <div class="train-route">
                            <span>${ticket.train.from}</span>
                            <span style="color: var(--accent)">⟶</span>
                            <span>${ticket.train.to}</span>
                        </div>
                        <div style="margin-top: 0.5rem; font-size: 0.9rem; color: #ddd;">
                            Вагон ${ticket.wagon} | Место ${ticket.seats.join(', ')}
                        </div>
                        <div style="margin-top: 0.2rem; font-size: 0.8rem; color: #888;">
                            ${ticket.date}
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// --- RENDER FUNCTIONS ---

function renderTrainList() {
    let listView = document.getElementById('list-view');
    if (!listView) {
        listView = document.createElement('div');
        listView.id = 'list-view';
        listView.className = 'view';
        listView.style.display = 'none';
        els.content.appendChild(listView);
    }
    
    listView.innerHTML = `
        <h2 style="margin-bottom: 2rem; font-family: var(--font-display);">Найденные поезда</h2>
        <div class="train-list">
            ${state.searchResults.map(train => `
                <div class="train-card" onclick="window.selectTrain('${train.id}')">
                    <div class="train-info">
                        <h3>${train.number}</h3>
                        <div class="train-route">
                            <span>${train.departure.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            <span style="color: var(--accent)">⟶</span>
                            <span>${train.arrival.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <div style="margin-top: 0.5rem; font-size: 0.9rem; color: #888;">
                            ${train.from} - ${train.to}
                        </div>
                    </div>
                    <div class="train-price">
                        от ${train.price} ₽
                    </div>
                </div>
            `).join('')}
            <button class="primary-btn" onclick="window.goBack('search-view')" style="margin-top: 2rem;">Назад</button>
        </div>
    `;
}

window.selectTrain = (trainId) => {
    state.selectedTrain = state.searchResults.find(t => t.id === trainId);
    state.selectedWagon = state.selectedTrain.wagons[0]; 
    renderBookingView();
    window.switchView('booking-view');
};

function renderBookingView() {
    let bookingView = document.getElementById('booking-view');
    if (!bookingView) {
        bookingView = document.createElement('div');
        bookingView.id = 'booking-view';
        bookingView.className = 'view';
        bookingView.style.display = 'none';
        els.content.appendChild(bookingView);
    }

    // New Layout with Floating Footer
    bookingView.innerHTML = `
        <div class="booking-container">
            <div style="text-align: center; margin-bottom: 2rem;">
                <h2 style="font-family: var(--font-display); margin-bottom: 0.5rem;">${state.selectedTrain.number}</h2>
                <p style="color: var(--text-muted);">
                    ${state.selectedTrain.from} ⟶ ${state.selectedTrain.to}
                </p>
            </div>
            
            <div class="wagon-tabs" style="display: flex; gap: 10px; margin-bottom: 1rem; overflow-x: auto; justify-content: center;">
                ${state.selectedTrain.wagons.map((w, idx) => `
                    <button class="primary-btn" 
                        style="padding: 0.5rem 1rem; font-size: 0.8rem; opacity: ${state.selectedWagon.number === w.number ? 1 : 0.5}"
                        onclick="window.selectWagon(${idx})">
                        Вагон ${w.number}
                    </button>
                `).join('')}
            </div>

            <div class="wagon-container">
                <div style="text-align:center; color: #666; margin-bottom: 10px; font-size: 0.8rem;">
                     ${state.selectedWagon.type.name}
                </div>
                <div class="wagon-schema" id="wagon-grid">
                    <!-- Seats injected here -->
                </div>
                <div class="legend" style="display: flex; justify-content: center; gap: 1.5rem; font-size: 0.8rem; color: #888; margin-top: 2rem;">
                    <span style="display: flex; align-items: center; gap: 5px;"><span class="seat" style="width:15px; height:15px; pointer-events:none;"></span> Свободно</span>
                    <span style="display: flex; align-items: center; gap: 5px;"><span class="seat occupied" style="width:15px; height:15px; pointer-events:none;"></span> Занято</span>
                    <span style="display: flex; align-items: center; gap: 5px;"><span class="seat selected" style="width:15px; height:15px; pointer-events:none;"></span> Выбрано</span>
                </div>
            </div>
            
            <!-- Spacer for floating footer -->
            <div style="height: 120px;"></div>
        </div>

        <div class="booking-footer">
            <div class="footer-content">
                <div class="price-info">
                    <span style="color: #888; font-size: 0.9rem;">Итого:</span>
                    <span id="total-price" style="font-size: 1.5rem; font-weight: 600; color: var(--accent);">0 ₽</span>
                </div>
                <div class="footer-actions">
                    <button class="secondary-btn" onclick="window.goBack('list-view')">Назад</button>
                    <button class="primary-btn" onclick="window.buyTickets()">Купить билеты</button>
                </div>
            </div>
        </div>
    `;

    renderSeats();
}

window.selectWagon = (index) => {
    state.selectedWagon = state.selectedTrain.wagons[index];
    state.selectedSeats = []; 
    renderBookingView(); 
};

function renderSeats() {
    const grid = document.getElementById('wagon-grid');
    const wagon = state.selectedWagon;
    const type = wagon.type;

    grid.style.gridTemplateColumns = `repeat(${type.cols}, 1fr)`;

    grid.innerHTML = wagon.seats.map(seat => {
        const isSelected = state.selectedSeats.includes(seat.id);
        return `
            <div class="seat ${seat.occupied ? 'occupied' : ''} ${isSelected ? 'selected' : ''}"
                 onclick="window.toggleSeat(${seat.id})">
                ${seat.id}
            </div>
        `;
    }).join('');
}

window.toggleSeat = (seatId) => {
    const index = state.selectedSeats.indexOf(seatId);
    if (index === -1) {
        state.selectedSeats.push(seatId);
    } else {
        state.selectedSeats.splice(index, 1);
    }
    
    // Update UI
    document.querySelectorAll('.seat').forEach(el => {
        if(parseInt(el.innerText) === seatId) {
            el.classList.toggle('selected');
        }
    });

    // Update Price
    const price = state.selectedSeats.length * (state.selectedTrain.price * state.selectedWagon.type.priceMult);
    document.getElementById('total-price').innerText = `${Math.floor(price)} ₽`;
};

window.buyTickets = () => {
    if(state.selectedSeats.length === 0) return alert("Выберите хотя бы одно место!");
    
    alert('Бронирование успешно! Билеты добавлены в "Мои билеты".');
    
    // Save Ticket
    state.myTickets.push({
        train: state.selectedTrain,
        wagon: state.selectedWagon.number,
        seats: [...state.selectedSeats],
        date: new Date().toLocaleDateString()
    });

    state.selectedSeats = [];
    window.switchView('tickets-view');
    window.loadMyTickets();
};

window.goBack = (viewId) => {
    window.switchView(viewId);
};
