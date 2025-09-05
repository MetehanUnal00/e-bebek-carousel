/**
 * E-bebek Product Carousel
 * A standalone JavaScript implementation that creates a product carousel for ebebek.com
 * This code should be executed in the Chrome Developer Console on ebebek.com
 */

(function() {
  'use strict';

  // Configuration constants
  const API_URL = 'https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json';
  const STORAGE_KEY_PRODUCTS = 'ebebek_carousel_products';
  const STORAGE_KEY_FAVORITES = 'ebebek_carousel_favorites';
  const CAROUSEL_TITLE = 'Beğenebileceğinizi düşündüklerimiz';

  /**
   * Check if we're on the homepage
   * @returns {boolean} True if on homepage, false otherwise
   */
  function isHomePage() {
    // Check if we're on the main page (no path or just /)
    const path = window.location.pathname;
    return path === '/' || path === '/home' || path === '';
  }

  /**
   * Main carousel class that handles all functionality
   */
  class ProductCarousel {
    constructor() {
      this.products = [];
      this.favorites = this.loadFavorites();
      this.currentIndex = 0;
      this.itemsPerView = 5; // Default for desktop
      this.carouselElement = null;
      this.productContainer = null;
    }

    /**
     * Initialize the carousel
     */
    async init() {
      // Check if we're on the homepage
      if (!isHomePage()) {
        console.log('wrong page');
        return;
      }

      // Load products
      await this.loadProducts();

      // Create carousel UI
      this.createCarouselStructure();
      this.injectStyles();
      this.renderProducts();
      this.attachEventListeners();
      this.updateResponsiveView();
    }

    /**
     * Load products from API or localStorage
     */
    async loadProducts() {
      // Try to get from localStorage first
      const storedProducts = localStorage.getItem(STORAGE_KEY_PRODUCTS);

      if (storedProducts) {
        try {
          this.products = JSON.parse(storedProducts);
          console.log('Products loaded from localStorage');
          return;
        } catch (e) {
          console.error('Error parsing stored products:', e);
        }
      }

      // Fetch from API if not in localStorage
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }

        this.products = await response.json();

        // Store in localStorage for next time
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(this.products));
        console.log('Products fetched from API and stored');
      } catch (error) {
        console.error('Error fetching products:', error);
        this.products = [];
      }
    }

    /**
     * Load favorites from localStorage
     */
    loadFavorites() {
      const stored = localStorage.getItem(STORAGE_KEY_FAVORITES);
      if (stored) {
        try {
          return JSON.parse(stored) || [];
        } catch (e) {
          return [];
        }
      }
      return [];
    }

    /**
     * Save favorites to localStorage
     */
    saveFavorites() {
      localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(this.favorites));
    }

    /**
     * Toggle favorite status for a product
     */
    toggleFavorite(productId) {
      // Ensure productId is a string for consistent comparison
      productId = String(productId);
      const index = this.favorites.indexOf(productId);
      if (index > -1) {
        this.favorites.splice(index, 1);
      } else {
        this.favorites.push(productId);
      }
      this.saveFavorites();

      // Update UI
      const heartIcon = document.querySelector(`[data-product-id="${productId}"] .heart-icon`);
      if (heartIcon) {
        heartIcon.classList.toggle('filled');
      }
    }

    /**
     * Create the main carousel HTML structure
     */
    createCarouselStructure() {
      // Remove existing carousel if present
      const existing = document.getElementById('ebebek-product-carousel');
      if (existing) {
        existing.remove();
      }

      // Create main carousel container
      const carousel = document.createElement('div');
      carousel.id = 'ebebek-product-carousel';
      carousel.className = 'ebebek-carousel-container';

      // Create inner wrapper
      const wrapper = document.createElement('div');
      wrapper.className = 'carousel-wrapper';

      // Create title section with background
      const titleSection = document.createElement('div');
      titleSection.className = 'carousel-title-section';

      // Create title
      const title = document.createElement('h2');
      title.className = 'carousel-title';
      title.textContent = CAROUSEL_TITLE;
      titleSection.appendChild(title);
      wrapper.appendChild(titleSection);

      // Create carousel content container
      const carouselContent = document.createElement('div');
      carouselContent.className = 'carousel-content';

      // Create navigation arrows
      const leftArrow = document.createElement('button');
      leftArrow.className = 'carousel-nav carousel-nav-left';
      leftArrow.innerHTML = '‹';
      leftArrow.setAttribute('aria-label', 'Previous');

      const rightArrow = document.createElement('button');
      rightArrow.className = 'carousel-nav carousel-nav-right';
      rightArrow.innerHTML = '›';
      rightArrow.setAttribute('aria-label', 'Next');

      // Create products container
      const productsTrack = document.createElement('div');
      productsTrack.className = 'products-track';

      const productsContainer = document.createElement('div');
      productsContainer.className = 'products-container';
      productsTrack.appendChild(productsContainer);

      // Assemble carousel
      carouselContent.appendChild(leftArrow);
      carouselContent.appendChild(productsTrack);
      carouselContent.appendChild(rightArrow);

      wrapper.appendChild(carouselContent);
      carousel.appendChild(wrapper);

      // Store references
      this.carouselElement = carousel;
      this.productContainer = productsContainer;

      // Find insertion point (after main banner)
      const mainContent = document.querySelector('.main-content') ||
        document.querySelector('#mainContent') ||
        document.querySelector('main') ||
        document.body;

      // Try to find the hero banner/slider
      const heroSection = document.querySelector('.hero-slider') ||
        document.querySelector('.main-slider') ||
        document.querySelector('.banner-section') ||
        document.querySelector('[class*="slider"]') ||
        document.querySelector('[class*="banner"]');

      if (heroSection && heroSection.parentNode) {
        // Insert after hero section
        heroSection.parentNode.insertBefore(carousel, heroSection.nextSibling);
      } else {
        // Fallback: Insert at the beginning of main content
        mainContent.insertBefore(carousel, mainContent.firstChild);
      }
    }

    /**
     * Inject CSS styles into the page
     */
    injectStyles() {
      const styleId = 'ebebek-carousel-styles';

      // Remove existing styles if present
      const existingStyle = document.getElementById(styleId);
      if (existingStyle) {
        existingStyle.remove();
      }

      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
                /* Main carousel container styles */
                #ebebek-product-carousel {
                    width: 100vw;
                    position: relative;
                    left: 50%;
                    margin-left: -50vw;
                    margin-top: 20px;
                    margin-bottom: 20px;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                    overflow-x: hidden;
                }

                .carousel-wrapper {
                    width: 100%;
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 0 20px;
                    box-sizing: border-box;
                }

                /* Title section with orange background */
                .carousel-title-section {
                    background-color: #FFF9E6;
                    padding: 20px;
                    margin: 0 0 20px 0;
                    width: 100%;
                    box-sizing: border-box;
                }

                /* Title styles */
                .carousel-title {
                    color: #FF6900;
                    font-size: 24px;
                    font-weight: 600;
                    margin: 0;
                    text-align: left;
                }

                /* Carousel content container */
                .carousel-content {
                    position: relative;
                    width: 100%;
                    padding: 0;
                }

                /* Products track and container */
                .products-track {
                    overflow: hidden;
                    margin: 0 50px;
                    position: relative;
                }

                .products-container {
                    display: flex;
                    gap: 15px;
                    transition: transform 0.3s ease;
                }

                /* Product card styles */
                .product-card {
                    flex: 0 0 auto;
                    background: white;
                    border-radius: 8px;
                    padding: 10px;
                    position: relative;
                    cursor: pointer;
                    transition: box-shadow 0.2s ease;
                    display: flex;
                    flex-direction: column;
                }

                .product-card:hover {
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                }

                /* Product image container */
                .product-image-container {
                    position: relative;
                    width: 100%;
                    padding-bottom: 100%;
                    margin-bottom: 10px;
                }

                .product-image {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                }

                /* Heart icon for favorites */
                .heart-icon {
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    width: 28px;
                    height: 28px;
                    cursor: pointer;
                    z-index: 2;
                    background: white;
                    border-radius: 50%;
                    padding: 5px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
                }

                .heart-icon svg {
                    width: 16px;
                    height: 16px;
                    fill: none;
                    stroke: #f28e00;
                    stroke-width: 2;
                }

                .heart-icon.filled svg {
                    fill: #f28e00;
                    stroke: #f28e00;
                }

                /* Badge styles */
                .badge-container {
                    position: absolute;
                    top: 10px;
                    left: 10px;
                    z-index: 2;
                }

                .discount-badge {
                    background: #4CAF50;
                    color: white;
                    padding: 2px 8px;
                    border-radius: 4px;
                    font-size: 11px;
                    font-weight: 600;
                }

                /* Product info styles */
                .product-info {
                    padding: 5px 0;
                    display: flex;
                    flex-direction: column;
                    flex-grow: 1;
                }

                .product-brand {
                    color: #666;
                    font-size: 12px;
                    margin-bottom: 5px;
                }

                .product-name {
                    color: #333;
                    font-size: 14px;
                    font-weight: 500;
                    margin-bottom: 8px;
                    line-height: 1.3;
                    height: 36px;
                    overflow: hidden;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                }

                /* Rating styles */
                .product-rating {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    margin-bottom: 8px;
                }

                .stars {
                    display: flex;
                    gap: 2px;
                }

                .star {
                    width: 14px;
                    height: 14px;
                    color: #FFC107;
                }

                .star.empty {
                    color: #ddd;
                }

                .rating-count {
                    color: #999;
                    font-size: 12px;
                }

                /* Price styles */
                .product-price {
                    margin-bottom: 10px;
                }

                .price-container {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    flex-wrap: wrap;
                    min-height: 20px;
                    margin-bottom: 4px;
                }

                .original-price {
                    color: #999;
                    text-decoration: line-through;
                    font-size: 13px;
                }

                .discount-percentage {
                    background: #4CAF50;
                    color: white;
                    padding: 2px 6px;
                    border-radius: 4px;
                    font-size: 12px;
                    font-weight: 600;
                }

                .current-price {
                    color: #333;
                    font-size: 18px;
                    font-weight: 700;
                }
                
                .current-price.discounted {
                    color: #4CAF50;
                }

                /* Delivery info */
                .delivery-info {
                    display: flex;
                    gap: 5px;
                    margin-bottom: 10px;
                    flex-wrap: wrap;
                    min-height: 20px;
                    align-items: center;
                }

                .delivery-badge {
                    background: #E8F5E9;
                    color: #4CAF50;
                    padding: 2px 6px;
                    border-radius: 4px;
                    font-size: 10px;
                    font-weight: 600;
                }

                /* Add to cart button */
                .add-to-cart {
                    width: 100%;
                    background: #fff7ec;
                    color: #f28e00;
                    border: none;
                    border-radius: 24px;
                    padding: 10px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background-color 0.2s ease;
                    margin-top: auto;
                }

                .add-to-cart:hover {
                    background: #f28e00;
                    color: #fff7ec
                }

                /* Navigation arrows */
                .carousel-nav {
                    background: #FFE8D8;
                    border: none;
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 32px;
                    color: #FF6900;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    z-index: 2;
                    position: absolute;
                    top: 50%;
                    transform: translateY(-50%);
                }
                
                .carousel-nav-left {
                    left: 0;
                    padding-bottom: 6px;
                    padding-right: 6px;
                }
                
                .carousel-nav-right {
                    right: 0;
                    padding-bottom: 6px;
                    padding-left: 6px;
                }

                .carousel-nav:hover {
                    background: #FFD4B8;
                }

                .carousel-nav:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                /* Responsive styles */
                @media (max-width: 1024px) {
                    /* Card width now calculated dynamically in JavaScript */
                }

                @media (max-width: 768px) {
                    .carousel-title {
                        font-size: 20px;
                    }
                    
                    .carousel-wrapper {
                        padding: 0 15px;
                    }
                    
                    .products-track {
                        margin: 0 45px;
                    }
                }

                @media (max-width: 576px) {
                    .carousel-nav {
                        width: 32px;
                        height: 32px;
                        font-size: 24px;
                    }
                    
                    .carousel-nav-right {
                        padding-bottom: 4px;
                        padding-left: 4px;
                    }
                    
                    .carousel-nav-left {
                        padding-bottom: 4px;
                        padding-right: 4px;
                    }
                    
                    .products-track {
                        margin: 0 40px;
                    }
                    
                    .carousel-title-section {
                        margin: 0 0 20px 0;
                        width: 100%;
                    }
                }

                @media (max-width: 400px) {
                    .carousel-wrapper {
                        padding: 0 10px;
                    }
                    
                    .products-track {
                        margin: 0 35px;
                    }
                    
                    .carousel-title-section {
                        margin: 0 0 20px 0;
                        width: 100%;
                    }
                }
            `;

      document.head.appendChild(style);
    }

    /**
     * Render products in the carousel
     */
    renderProducts() {
      if (!this.productContainer || !this.products.length) return;

      // Clear existing products
      this.productContainer.innerHTML = '';

      // Create product cards
      this.products.forEach(product => {
        const card = this.createProductCard(product);
        this.productContainer.appendChild(card);
      });
    }

    /**
     * Create a single product card element
     */
    createProductCard(product) {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.setAttribute('data-product-id', product.id);

      // Calculate discount if applicable
      const hasDiscount = product.original_price && product.price < product.original_price;
      const discountPercentage = hasDiscount
        ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
        : 0;

      // Check if product is favorited
      const isFavorite = this.favorites.includes(String(product.id));

      // Generate random rating and review count for each product
      // Use product id as seed for consistent random values
      const randomSeed = product.id % 10;
      const rating = 3.5 + (randomSeed * 0.15); // Ratings between 3.5 and 5.0
      const reviewCount = Math.floor(10 + (randomSeed * 15)); // Reviews between 10 and 160

      // Randomly assign fast delivery to some products (about 40% of products)
      const hasFastDelivery = (product.id % 5) < 2;

      // Build card HTML
      card.innerHTML = `
                <div class="product-image-container">
                    <div class="badge-container">
                        ${hasDiscount ? `<span class="discount-badge">%${discountPercentage}</span>` : ''}
                    </div>
                    <button class="heart-icon ${isFavorite ? 'filled' : ''}" data-product-id="${product.id}">
                        <svg viewBox="0 0 24 24">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                    </button>
                    <img src="${product.img}" alt="${product.name}" class="product-image">
                </div>
                <div class="product-info">
                    <div class="product-brand">${product.brand || 'Brand'}</div>
                    <div class="product-name">${product.name}</div>
                    ${this.renderRating(rating, reviewCount)}
                    <div class="product-price">
                        <div class="price-container">
                            ${hasDiscount ? `
                                <span class="original-price">${this.formatPrice(product.original_price)}</span>
                                <span class="discount-percentage">%${discountPercentage}</span>
                            ` : '<span>&nbsp;</span>'}
                        </div>
                        <div class="current-price ${hasDiscount ? 'discounted' : ''}">${this.formatPrice(product.price)}</div>
                    </div>
                    <div class="delivery-info">
                        ${hasFastDelivery ? `<span class="delivery-badge">Hızlı Gönderim 3 al 2 öde</span>` : '&nbsp;'}
                    </div>
                    <button class="add-to-cart">Sepete Ekle</button>
                </div>
            `;

      return card;
    }

    /**
     * Render star rating HTML
     */
    renderRating(rating, count) {
      const fullStars = Math.floor(rating);
      const hasHalfStar = rating % 1 !== 0;
      const emptyStars = 5 - Math.ceil(rating);

      let starsHtml = '<div class="product-rating"><div class="stars">';

      // Full stars
      for (let i = 0; i < fullStars; i++) {
        starsHtml += '<span class="star">★</span>';
      }

      // Half star
      if (hasHalfStar) {
        starsHtml += '<span class="star">★</span>';
      }

      // Empty stars
      for (let i = 0; i < emptyStars; i++) {
        starsHtml += '<span class="star empty">☆</span>';
      }

      starsHtml += `</div><span class="rating-count">(${count})</span></div>`;

      return starsHtml;
    }

    /**
     * Format price with Turkish Lira
     */
    formatPrice(price) {
      return `${price.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TL`;
    }

    /**
     * Attach event listeners for carousel functionality
     */
    attachEventListeners() {
      if (!this.carouselElement) return;

      // Navigation arrows
      const leftArrow = this.carouselElement.querySelector('.carousel-nav-left');
      const rightArrow = this.carouselElement.querySelector('.carousel-nav-right');

      leftArrow.addEventListener('click', () => this.slide('left'));
      rightArrow.addEventListener('click', () => this.slide('right'));

      // Product card clicks (open in new tab)
      this.carouselElement.addEventListener('click', (e) => {
        // Handle favorite toggle
        const heartButton = e.target.closest('.heart-icon');
        if (heartButton) {
          e.stopPropagation();
          e.preventDefault();
          const productId = heartButton.getAttribute('data-product-id');
          this.toggleFavorite(productId);
          return;
        }

        // Handle add to cart (prevent navigation)
        if (e.target.classList.contains('add-to-cart')) {
          e.stopPropagation();
          e.preventDefault();
          console.log('Add to cart clicked');
          return;
        }

        // Handle product card click (open in new tab)
        const productCard = e.target.closest('.product-card');
        if (productCard && !e.target.closest('.heart-icon') && !e.target.classList.contains('add-to-cart')) {
          const productId = productCard.getAttribute('data-product-id');
          const product = this.products.find(p => p.id == productId);
          if (product && product.url) {
            window.open(product.url, '_blank');
          }
        }
      });

      // Handle window resize
      window.addEventListener('resize', () => {
        this.updateResponsiveView();
      });
    }

    /**
     * Slide carousel left or right
     */
    slide(direction) {
      const maxIndex = Math.max(0, this.products.length - this.itemsPerView);

      if (direction === 'left') {
        this.currentIndex = Math.max(0, this.currentIndex - 1);
      } else {
        this.currentIndex = Math.min(maxIndex, this.currentIndex + 1);
      }

      this.updateCarouselPosition();
      this.updateNavigationButtons();
    }

    /**
     * Update carousel position based on current index
     */
    updateCarouselPosition() {
      if (!this.productContainer) return;

      const cardWidth = this.productContainer.firstElementChild?.offsetWidth || 0;
      const gap = 15; // Gap between cards
      const offset = this.currentIndex * (cardWidth + gap);

      this.productContainer.style.transform = `translateX(-${offset}px)`;
    }

    /**
     * Update navigation button states
     */
    updateNavigationButtons() {
      const leftArrow = this.carouselElement.querySelector('.carousel-nav-left');
      const rightArrow = this.carouselElement.querySelector('.carousel-nav-right');

      leftArrow.disabled = this.currentIndex === 0;
      rightArrow.disabled = this.currentIndex >= this.products.length - this.itemsPerView;
    }

    /**
     * Update responsive view based on screen size
     */
    updateResponsiveView() {
      const width = window.innerWidth;

      // Determine items per view based on screen width
      if (width <= 400) {
        this.itemsPerView = 1;
      } else if (width <= 576) {
        this.itemsPerView = 2;
      } else if (width <= 768) {
        this.itemsPerView = 3;
      } else if (width <= 1024) {
        this.itemsPerView = 4;
      } else {
        this.itemsPerView = 5;
      }

      // Calculate available width for carousel cards
      if (this.productContainer && this.carouselElement) {
        const track = this.carouselElement.querySelector('.products-track');

        if (track) {
          // Get the actual width of the track (which already has margins applied in CSS)
          const trackWidth = track.offsetWidth;

          // Calculate card width based on available track width
          const cardGap = 15; // Gap between cards
          const totalCardGaps = cardGap * (this.itemsPerView - 1);
          const cardWidth = (trackWidth - totalCardGaps) / this.itemsPerView;

          // Apply calculated width to all product cards
          const cards = this.productContainer.querySelectorAll('.product-card');
          cards.forEach(card => {
            card.style.width = `${cardWidth}px`;
            card.style.flex = `0 0 ${cardWidth}px`;
          });
        }
      }

      // Reset position if needed
      const maxIndex = Math.max(0, this.products.length - this.itemsPerView);
      if (this.currentIndex > maxIndex) {
        this.currentIndex = maxIndex;
      }

      this.updateCarouselPosition();
      this.updateNavigationButtons();
    }
  }

  // Initialize and run the carousel
  const carousel = new ProductCarousel();
  carousel.init();

})();