document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const categoryFilter = document.getElementById('categoryFilter');
    const priceFilter = document.getElementById('priceFilter');
    const ratingFilter = document.getElementById('ratingFilter');
    const appliedFilters = document.getElementById('appliedFilters');
    const productsGrid = document.getElementById('productsGrid');
    const pagination = document.getElementById('pagination');
    const resultsCount = document.getElementById('resultsCount');
    const itemsPerPageSelect = document.getElementById('itemsPerPageSelect');
    const sortSelect = document.getElementById('sortSelect');
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');

    // State
    let products = [];
    let filteredProducts = [];
    let currentPage = 1;
    let itemsPerPage = 8;
    let searchQuery = '';
    let selectedCategories = [];
    let priceRange = { min: 0, max: 1000 };
    let selectedRating = 0;
    let sortOption = 'RatingHighToLow';

    // Sample product data (replace with your actual data or API call)
    const sampleProducts = [
        { id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 99.99, rating: 4.5, image: 'https://unsplash.com/photos/man-wearing-white-crew-neck-t-shirts-WWesmHEgXDs' },
        { id: 2, name: 'Smart Watch', category: 'Electronics', price: 199.99, rating: 4.2, image: 'https://unsplash.com/photos/person-wearing-apple-watch-at-1424-0vsk2_9dkqo' },
        { id: 3, name: 'Running Shoes', category: 'Sports', price: 79.99, rating: 4.7, image: 'https://unsplash.com/photos/various-colorful-sports-shoes-laid-on-sand-beach-background-studio-shot-flat-lay-ft2UhxkefwE' },
        { id: 4, name: 'Coffee Maker', category: 'Home', price: 49.99, rating: 4.0, image: 'https://unsplash.com/photos/black-and-silver-coffee-maker-xPSBoaJNs2g' },
        { id: 5, name: 'Backpack', category: 'Fashion', price: 39.99, rating: 4.3, image: 'https://unsplash.com/photos/blue-backpack-_H0fjILH5Vw' },
        { id: 6, name: 'Yoga Mat', category: 'Sports', price: 29.99, rating: 4.1, image: 'https://unsplash.com/photos/a-yoga-mat-with-two-blocks-on-top-of-it-b8Q5fHBsyik' },
        { id: 7, name: 'Blender', category: 'Home', price: 59.99, rating: 3.9, image: 'https://unsplash.com/photos/clear-glass-pitcher-with-sliced-fruits-LbJ_jSAepKM' },
        { id: 8, name: 'Desk Lamp', category: 'Home', price: 24.99, rating: 4.4, image: 'https://unsplash.com/photos/red-and-silver-table-lamp-at5-1nW3UCY' },
        { id: 9, name: 'T-Shirt', category: 'Fashion', price: 19.99, rating: 3.8, image: 'https://unsplash.com/photos/man-wearing-white-crew-neck-t-shirts-WWesmHEgXDs' },
        { id: 10, name: 'Phone Case', category: 'Electronics', price: 14.99, rating: 4.0, image: 'https://unsplash.com/photos/four-assorted-color-iphone-x-cases-FQXbLmlmvWY' },
    ];

    // Initialize the app
    function init() {
        products = sampleProducts;
        setupEventListeners();
        renderFilters();
        applyFilters();
        setupThemeToggle();
    }

    // Event Listeners
    function setupEventListeners() {
        // Search functionality
        searchInput.addEventListener('input', debounce(() => {
            searchQuery = searchInput.value.trim().toLowerCase();
            currentPage = 1;
            applyFilters();
        }, 300));

        searchButton.addEventListener('click', () => {
            searchQuery = searchInput.value.trim().toLowerCase();
            currentPage = 1;
            applyFilters();
        });

        // Items per page change
        itemsPerPageSelect.addEventListener('change', () => {
            itemsPerPage = parseInt(itemsPerPageSelect.value);
            currentPage = 1;
            applyFilters();
        });

        // Sort option change
        sortSelect.addEventListener('change', () => {
            sortOption = sortSelect.value;
            applyFilters();
        });
    }

    // Theme Toggle
    function setupThemeToggle() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);

        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }

    function updateThemeIcon(theme) {
        themeIcon.textContent = theme === 'light' ? '🌙' : '☀️';
        themeToggle.setAttribute('aria-pressed', theme === 'dark');
    }

    // Filter UI Rendering
    function renderFilters() {
        renderCategoryFilter();
        renderPriceFilter();
        renderRatingFilter();
    }

    function renderCategoryFilter() {
        const categories = [...new Set(products.map(product => product.category))];
        
        const categoryHTML = categories.map(category => `
            <div class="flex items-center">
                <input type="checkbox" id="cat-${category}" value="${category}" 
                    class="mr-2 rounded text-blue-600 focus:ring-blue-500">
                <label for="cat-${category}">${category}</label>
            </div>
        `).join('');

        categoryFilter.innerHTML = categoryHTML;

        // Add event listeners to checkboxes
        categoryFilter.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                const checkedCategories = Array.from(categoryFilter.querySelectorAll('input[type="checkbox"]:checked'))
                    .map(cb => cb.value);
                selectedCategories = checkedCategories;
                currentPage = 1;
                applyFilters();
            });
        });
    }

    function renderPriceFilter() {
        const maxPrice = Math.max(...products.map(product => product.price));
        priceRange.max = Math.ceil(maxPrice / 100) * 100; // Round up to nearest 100

        priceFilter.innerHTML = `
            <div class="flex justify-between mb-2">
                <span>$${priceRange.min}</span>
                <span>$${priceRange.max}</span>
            </div>
            <input type="range" id="priceRange" min="${priceRange.min}" max="${priceRange.max}" 
                value="${priceRange.max}" step="10" class="w-full">
            <div class="text-center mt-2">
                <span id="currentPriceValue">Up to $${priceRange.max}</span>
            </div>
        `;

        const priceRangeInput = document.getElementById('priceRange');
        const currentPriceValue = document.getElementById('currentPriceValue');

        priceRangeInput.addEventListener('input', () => {
            const value = parseInt(priceRangeInput.value);
            currentPriceValue.textContent = `Up to $${value}`;
            priceRange.max = value;
            currentPage = 1;
            applyFilters();
        });
    }

    function renderRatingFilter() {
        ratingFilter.innerHTML = `
            <div class="flex items-center">
                <input type="radio" id="rating-all" name="rating" value="0" checked class="mr-2">
                <label for="rating-all" class="flex items-center">
                    <span>All Ratings</span>
                </label>
            </div>
            ${[5, 4, 3, 2, 1].map(rating => `
                <div class="flex items-center">
                    <input type="radio" id="rating-${rating}" name="rating" value="${rating}" class="mr-2">
                    <label for="rating-${rating}" class="flex items-center">
                        ${Array(rating).fill().map(() => '<i class="fas fa-star text-yellow-400"></i>').join('')}
                        ${Array(5 - rating).fill().map(() => '<i class="far fa-star text-yellow-400"></i>').join('')}
                        <span class="ml-1">& Up</span>
                    </label>
                </div>
            `).join('')}
        `;

        ratingFilter.querySelectorAll('input[type="radio"]').forEach(radio => {
            radio.addEventListener('change', () => {
                selectedRating = parseInt(radio.value);
                currentPage = 1;
                applyFilters();
            });
        });
    }

    // Filter Logic
    function applyFilters() {
        // Apply all filters
        filteredProducts = products.filter(product => {
            // Search filter
            const matchesSearch = product.name.toLowerCase().includes(searchQuery) || 
                                 product.category.toLowerCase().includes(searchQuery);
            
            // Category filter
            const matchesCategory = selectedCategories.length === 0 || 
                                  selectedCategories.includes(product.category);
            
            // Price filter
            const matchesPrice = product.price >= priceRange.min && 
                               product.price <= priceRange.max;
            
            // Rating filter
            const matchesRating = product.rating >= selectedRating;
            
            return matchesSearch && matchesCategory && matchesPrice && matchesRating;
        });

        // Sort products
        sortProducts();

        // Update UI
        renderAppliedFilters();
        renderProducts();
        renderPagination();
        updateResultsCount();
    }

    function sortProducts() {
        switch(sortOption) {
            case 'RatingHighToLow':
                filteredProducts.sort((a, b) => b.rating - a.rating);
                break;
            case 'RatingLowToHigh':
                filteredProducts.sort((a, b) => a.rating - b.rating);
                break;
            case 'PriceHighToLow':
                filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case 'PriceLowToHigh':
                filteredProducts.sort((a, b) => a.price - b.price);
                break;
            default:
                filteredProducts.sort((a, b) => b.rating - a.rating);
        }
    }

    // Render Functions
    function renderAppliedFilters() {
        const filters = [];
        
        if (searchQuery) {
            filters.push({
                type: 'search',
                value: searchQuery,
                label: `Search: "${searchQuery}"`
            });
        }
        
        if (selectedCategories.length > 0) {
            filters.push({
                type: 'category',
                value: selectedCategories.join(','),
                label: `Categories: ${selectedCategories.join(', ')}`
            });
        }
        
        if (priceRange.max < Math.max(...products.map(p => p.price))) {
            filters.push({
                type: 'price',
                value: priceRange.max,
                label: `Max Price: $${priceRange.max}`
            });
        }
        
        if (selectedRating > 0) {
            filters.push({
                type: 'rating',
                value: selectedRating,
                label: `Rating: ${selectedRating}+ stars`
            });
        }
        
        const filterChips = filters.map(filter => `
            <div class="inline-flex items-center bg-gray-200 dark:bg-gray-700 rounded-full px-3 py-1 text-sm mr-2 mb-2">
                ${filter.label}
                <button data-type="${filter.type}" data-value="${filter.value}" 
                    class="ml-2 text-gray-600 dark:text-gray-300 hover:text-red-500">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
        
        appliedFilters.innerHTML = filterChips || '<div class="text-gray-500 dark:text-gray-400">No filters applied</div>';
        
        // Add event listeners to remove filter buttons
        appliedFilters.querySelectorAll('button').forEach(button => {
            button.addEventListener('click', () => {
                const type = button.getAttribute('data-type');
                const value = button.getAttribute('data-value');
                
                switch(type) {
                    case 'search':
                        searchQuery = '';
                        searchInput.value = '';
                        break;
                    case 'category':
                        selectedCategories = [];
                        categoryFilter.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
                        break;
                    case 'price':
                        priceRange.max = Math.max(...products.map(p => p.price));
                        document.getElementById('priceRange').value = priceRange.max;
                        document.getElementById('currentPriceValue').textContent = `Up to $${priceRange.max}`;
                        break;
                    case 'rating':
                        selectedRating = 0;
                        document.getElementById('rating-all').checked = true;
                        break;
                }
                
                currentPage = 1;
                applyFilters();
            });
        });
    }

    function renderProducts() {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
        
        if (paginatedProducts.length === 0) {
            productsGrid.innerHTML = `
                <div class="col-span-full text-center py-10">
                    <i class="fas fa-search fa-2x mb-4 text-gray-400"></i>
                    <h3 class="text-lg font-medium">No products found</h3>
                    <p class="text-gray-500">Try adjusting your filters or search term</p>
                </div>
            `;
            return;
        }
        
        const productsHTML = paginatedProducts.map(product => `
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 transition-transform hover:scale-[1.02]">
                <div class="h-48 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <img src="${product.image}" alt="${product.name}" class="h-full object-cover">
                </div>
                <div class="p-4">
                    <div class="flex justify-between items-start">
                        <h3 class="font-medium text-lg mb-1">${product.name}</h3>
                        <span class="font-bold text-blue-600 dark:text-blue-400">$${product.price.toFixed(2)}</span>
                    </div>
                    <div class="flex items-center mb-2">
                        ${Array(5).fill().map((_, i) => `
                            <i class="${i < Math.floor(product.rating) ? 'fas' : 'far'} fa-star text-yellow-400"></i>
                        `).join('')}
                        <span class="text-gray-500 dark:text-gray-400 text-sm ml-1">${product.rating.toFixed(1)}</span>
                    </div>
                    <span class="inline-block bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1 text-sm">
                        ${product.category}
                    </span>
                </div>
            </div>
        `).join('');
        
        productsGrid.innerHTML = productsHTML;
    }

    function renderPagination() {
        const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
        
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }
        
        let paginationHTML = '';
        
        // Previous button
        paginationHTML += `
            <button ${currentPage === 1 ? 'disabled' : ''} 
                class="px-3 py-1 rounded-md border ${currentPage === 1 ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-chevron-left"></i>
            </button>
        `;
        
        // Page numbers
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        if (startPage > 1) {
            paginationHTML += `
                <button class="px-3 py-1 rounded-md" data-page="1">1</button>
                ${startPage > 2 ? '<span class="px-2">...</span>' : ''}
            `;
        }
        
        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <button ${i === currentPage ? 'class="px-3 py-1 rounded-md bg-blue-600 text-white"' : 'class="px-3 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"'} 
                    data-page="${i}">
                    ${i}
                </button>
            `;
        }
        
        if (endPage < totalPages) {
            paginationHTML += `
                ${endPage < totalPages - 1 ? '<span class="px-2">...</span>' : ''}
                <button class="px-3 py-1 rounded-md" data-page="${totalPages}">${totalPages}</button>
            `;
        }
        
        // Next button
        paginationHTML += `
            <button ${currentPage === totalPages ? 'disabled' : ''} 
                class="px-3 py-1 rounded-md border ${currentPage === totalPages ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}">
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
        
        pagination.innerHTML = paginationHTML;
        
        // Add event listeners
        pagination.querySelectorAll('button').forEach(button => {
            if (button.hasAttribute('data-page')) {
                button.addEventListener('click', () => {
                    currentPage = parseInt(button.getAttribute('data-page'));
                    applyFilters();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
            } else if (button.innerHTML.includes('fa-chevron-left')) {
                button.addEventListener('click', () => {
                    if (currentPage > 1) {
                        currentPage--;
                        applyFilters();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                });
            } else if (button.innerHTML.includes('fa-chevron-right')) {
                button.addEventListener('click', () => {
                    if (currentPage < totalPages) {
                        currentPage++;
                        applyFilters();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                });
            }
        });
    }

    function updateResultsCount() {
        const start = (currentPage - 1) * itemsPerPage + 1;
        const end = Math.min(currentPage * itemsPerPage, filteredProducts.length);
        const total = filteredProducts.length;
        
        resultsCount.textContent = total === 0 
            ? 'No results found' 
            : `Showing ${start}-${end} of ${total} ${total === 1 ? 'product' : 'products'}`;
    }

    // Utility Functions
    function debounce(func, delay) {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    }

    // Initialize the application
    init();
});
