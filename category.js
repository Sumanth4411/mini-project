// Supabase configuration
const supabaseUrl = 'https://ittpqmsjywssnffqoonv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0dHBxbXNqeXdzc25mZnFvb252Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAwNzY3NjksImV4cCI6MjA2NTY1Mjc2OX0.UdnbCkWY2j3JcPSZhEuLJz0-eXX1HQ_daZmTI62zRFU';

let supabase;
const tableName = 'quiz_questions';

// Category map for display titles and descriptions
const categoryMap = {
  ms: {
    title: 'Mandatory Signs',
    description: 'Signs that give orders and must be obeyed',
    icon: 'octagon',
    color: 'red'
  },
  cs: {
    title: 'Cautionary Signs',
    description: 'Warning signs that alert you to hazards',
    icon: 'triangle-alert',
    color: 'yellow'
  },
  is: {
    title: 'Informational Signs',
    description: 'Signs that provide helpful information',
    icon: 'info',
    color: 'blue'
  },
  rules: {
    title: 'Traffic Rules',
    description: 'Essential rules and regulations for safe driving',
    icon: 'book',
    color: 'green'
  }
};

// Initialize Supabase
function initializeSupabase() {
  try {
    if (window.supabase) {
      supabase = window.supabase.createClient(supabaseUrl, supabaseKey);
      console.log('Supabase initialized successfully');
      return true;
    } else {
      console.error('Supabase library not loaded');
      return false;
    }
  } catch (error) {
    console.error('Error initializing Supabase:', error);
    return false;
  }
}

// Utility function to sanitize HTML
function sanitizeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

// Show error message with professional styling
function showError(message) {
  const contentDiv = document.getElementById('content');
  const loadingState = document.getElementById('loading-state');
  if (loadingState) {
    loadingState.style.display = 'none';
  }
  if (contentDiv) {
    contentDiv.innerHTML = `
      <div class="max-w-2xl mx-auto animate-slide-up">
        <div class="bg-red-50 border border-red-200 rounded-2xl p-8 text-center shadow-lg">
          <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i data-lucide="alert-circle" class="w-8 h-8 text-red-500"></i>
          </div>
          <h3 class="text-xl font-semibold text-red-800 mb-2">Oops! Something went wrong</h3>
          <p class="text-red-600 mb-6">${sanitizeHTML(message)}</p>
          <button onclick="location.reload()" class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200">
            <i data-lucide="refresh-cw" class="w-4 h-4 mr-2"></i>
            Try Again
          </button>
        </div>
      </div>
    `;
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }
}

// Show no data message
function showNoData(categoryTitle) {
  const contentDiv = document.getElementById('content');
  const loadingState = document.getElementById('loading-state');
  if (loadingState) {
    loadingState.style.display = 'none';
  }
  if (contentDiv) {
    contentDiv.innerHTML = `
      <div class="max-w-2xl mx-auto animate-slide-up">
        <div class="bg-yellow-50 border border-yellow-200 rounded-2xl p-8 text-center shadow-lg">
          <div class="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i data-lucide="search" class="w-8 h-8 text-yellow-500"></i>
          </div>
          <h3 class="text-xl font-semibold text-yellow-800 mb-2">No Content Available</h3>
          <p class="text-yellow-600 mb-6">No data found for "${sanitizeHTML(categoryTitle)}".</p>
          <button onclick="window.history.back()" class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors duration-200">
            <i data-lucide="arrow-left" class="w-4 h-4 mr-2"></i>
            Go Back
          </button>
        </div>
      </div>
    `;
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }
}

// Check if item has valid image
function hasValidImage(item) {
  return item.image_url && 
         item.image_url.trim() !== '' && 
         item.image_url !== 'null' && 
         item.image_url !== null;
}

// Handle image error
function handleImageError(img) {
  img.parentElement.innerHTML = `
    <div class="flex flex-col items-center justify-center h-full text-gray-400">
      <i data-lucide="image-off" class="w-16 h-16 mb-3 text-gray-300"></i>
      <p class="text-sm font-medium">Image not available</p>
    </div>
  `;
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

// Create compact card for text-based rules
function createTextCard(item, index) {
  const correctAnswerText = sanitizeHTML(item.answers || 'Not provided');
  const questionText = sanitizeHTML(item.question || 'Question not available');
  const explanationText = item.explanation ? sanitizeHTML(item.explanation) : '';

  return `
    <div class="card-hover-compact bg-white rounded-xl shadow-lg border border-gray-100 p-5 animate-fade-in" style="animation-delay: ${index * 80}ms;">
      <div class="flex items-start space-x-3 mb-4">
        <div class="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
          <i data-lucide="book-open" class="w-4 h-4 text-white"></i>
        </div>
        <div class="flex-1">
          <div class="inline-flex items-center space-x-1 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium mb-2">
            <i data-lucide="scroll-text" class="w-2.5 h-2.5"></i>
            <span>Rule</span>
          </div>
          <h3 class="text-base font-bold text-gray-900 leading-tight">
            ${questionText}
          </h3>
        </div>
      </div>
      <div class="space-y-3">
        <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 border border-blue-100">
          <div class="flex items-start space-x-2">
            <div class="flex-shrink-0 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center mt-0.5">
              <i data-lucide="check" class="w-2 h-2 text-white"></i>
            </div>
            <div class="flex-1">
              <p class="text-xs font-semibold text-blue-700 mb-1">Answer:</p>
              <p class="text-sm text-gray-900 font-medium">${correctAnswerText}</p>
            </div>
          </div>
        </div>
        ${explanationText ? `
          <div class="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-3 border border-amber-100">
            <div class="flex items-start space-x-2">
              <div class="flex-shrink-0 w-4 h-4 text-amber-500 mt-0.5">
                <i data-lucide="lightbulb" class="w-3 h-3"></i>
              </div>
              <div class="flex-1">
                <p class="text-xs font-semibold text-amber-700 mb-1">Details:</p>
                <p class="text-xs text-amber-800 leading-relaxed">${explanationText}</p>
              </div>
            </div>
          </div>` : ''
        }
      </div>
    </div>
  `;
}

// Create large card for image-based signs
function createImageCard(item, index) {
  const correctAnswerText = sanitizeHTML(item.answers || 'Not provided');
  const questionText = sanitizeHTML(item.question || 'Question not available');
  const explanationText = item.explanation ? sanitizeHTML(item.explanation) : '';
  const imageId = `img-${Date.now()}-${index}`;

  return `
    <div class="card-hover bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in" style="animation-delay: ${index * 120}ms;">
      <div class="relative h-80 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden group">
        <img
          id="${imageId}"
          src="${sanitizeHTML(item.image_url)}"
          alt="Road Sign"
          class="w-full h-full object-contain p-6 transition-transform duration-500 group-hover:scale-110"
          onload="this.style.opacity = '1';"
          onerror="handleImageError(this)"
          style="opacity: 0; transition: opacity 0.3s ease-in-out;"
        >
        <div class="absolute top-4 left-4 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-lg">
          <div class="flex items-center space-x-1.5 text-sm font-medium text-gray-700">
            <i data-lucide="image" class="w-3.5 h-3.5"></i>
            <span>Sign</span>
          </div>
        </div>
        <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
      <div class="p-8">
        <h3 class="text-2xl font-bold text-gray-900 mb-6 leading-tight">
          ${questionText}
        </h3>
        <div class="space-y-5">
          <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
            <div class="flex items-start space-x-3">
              <div class="flex-shrink-0 w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center">
                <i data-lucide="check" class="w-4 h-4 text-white"></i>
              </div>
              <div class="flex-1">
                <p class="text-sm font-semibold text-blue-700 mb-2">Answer:</p>
                <p class="text-lg text-gray-900 font-semibold">${correctAnswerText}</p>
              </div>
            </div>
          </div>
          ${explanationText ? `
            <div class="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-100">
              <div class="flex items-start space-x-3">
                <div class="flex-shrink-0 w-6 h-6 text-amber-500 mt-0.5">
                  <i data-lucide="lightbulb" class="w-5 h-5"></i>
                </div>
                <div class="flex-1">
                  <p class="text-sm font-semibold text-amber-700 mb-2">Additional Information:</p>
                  <p class="text-sm text-amber-800 leading-relaxed">${explanationText}</p>
                </div>
              </div>
            </div>` : ''
          }
        </div>
      </div>
    </div>
  `;
}

// Fetch and render data with improved layout
async function fetchData(category) {
  const contentDiv = document.getElementById('content');
  const loadingState = document.getElementById('loading-state');

  if (!contentDiv) {
    console.error('Content div not found');
    return;
  }

  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .eq('category', category);

    if (error) throw error;

    // Hide loading state
    if (loadingState) {
      loadingState.style.display = 'none';
    }

    const categoryInfo = categoryMap[category] || { title: 'Unknown Category', description: 'Category not found' };

    if (!data || data.length === 0) {
      showNoData(categoryInfo.title);
      return;
    }

    // Separate items by type
    const itemsWithImages = data.filter(hasValidImage);
    const itemsWithoutImages = data.filter(item => !hasValidImage(item));

    // Create main content structure
    let contentHTML = `
      <div class="mb-12 text-center animate-slide-up">
        <div class="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm text-gray-700 px-4 py-2 rounded-full text-sm font-medium mb-6 shadow-lg border border-gray-200">
          <i data-lucide="layers" class="w-4 h-4"></i>
          <span>${data.length} Items Available</span>
        </div>
        ${itemsWithImages.length > 0 && itemsWithoutImages.length > 0 ? `
          <div class="flex flex-wrap justify-center gap-4 text-sm">
            <div class="bg-green-100 text-green-700 px-3 py-1 rounded-full border border-green-200">
              <i data-lucide="scroll-text" class="w-3 h-3 inline mr-1"></i>
              ${itemsWithoutImages.length} rules
            </div>
            <div class="bg-blue-100 text-blue-700 px-3 py-1 rounded-full border border-blue-200">
              <i data-lucide="image" class="w-3 h-3 inline mr-1"></i>
              ${itemsWithImages.length} signs
            </div>
          </div>
        ` : ''}
      </div>
    `;

    // Add Traffic Rules section if there are text-based items
    if (itemsWithoutImages.length > 0) {
      contentHTML += `
        <div class="mb-16">
          <div class="text-center mb-8">
            <div class="inline-flex items-center px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-medium mb-4">
              <i data-lucide="book-open" class="w-4 h-4 mr-2"></i>
              <span>Traffic Rules</span>
            </div>
            <h2 class="text-3xl font-bold text-gray-900 mb-2">Essential Rules</h2>
            <p class="text-gray-600">Fundamental traffic rules and regulations to remember</p>
          </div>
          <div id="rules-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          </div>
        </div>
      `;
    }

    // Add section divider if both sections exist
    if (itemsWithoutImages.length > 0 && itemsWithImages.length > 0) {
      contentHTML += `<div class="section-divider"></div>`;
    }

    // Add Traffic Signs section if there are image-based items
    if (itemsWithImages.length > 0) {
      contentHTML += `
        <div>
          <div class="text-center mb-8">
            <div class="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mb-4">
              <i data-lucide="image" class="w-4 h-4 mr-2"></i>
              <span>Traffic Signs</span>
            </div>
            <h2 class="text-3xl font-bold text-gray-900 mb-2">Visual Signs</h2>
            <p class="text-gray-600">Learn to identify and understand road signs</p>
          </div>
          <div id="signs-grid" class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          </div>
        </div>
      `;
    }

    contentDiv.innerHTML = contentHTML;

    // Add text-based cards to rules grid
    if (itemsWithoutImages.length > 0) {
      const rulesGrid = document.getElementById('rules-grid');
      if (rulesGrid) {
        itemsWithoutImages.forEach((item, index) => {
          const cardElement = document.createElement('div');
          cardElement.innerHTML = createTextCard(item, index);
          rulesGrid.appendChild(cardElement);
        });
      }
    }

    // Add image-based cards to signs grid
    if (itemsWithImages.length > 0) {
      const signsGrid = document.getElementById('signs-grid');
      if (signsGrid) {
        itemsWithImages.forEach((item, index) => {
          const cardElement = document.createElement('div');
          cardElement.innerHTML = createImageCard(item, index);
          signsGrid.appendChild(cardElement);
        });
      }
    }

    // Re-initialize icons after content is loaded
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

  } catch (error) {
    console.error('Error fetching data:', error);
    if (loadingState) {
      loadingState.style.display = 'none';
    }
    showError(`Failed to load data: ${error.message}`);
  }
}

// Update page title and descriptions
function updatePageTitle(category) {
  const categoryInfo = categoryMap[category] || { title: 'Unknown Category', description: 'Category not found' };

  // Update main title
  const titleElement = document.getElementById('category-title');
  if (titleElement) {
    titleElement.innerHTML = `
      ${sanitizeHTML(categoryInfo.title)}
      <span class="block text-2xl md:text-3xl font-normal text-gray-600 mt-2">
        ${sanitizeHTML(categoryInfo.description)}
      </span>
    `;
  }

  // Update page title
  document.title = `${sanitizeHTML(categoryInfo.title)} - Road Safety Learning Platform`;
}

// Initialize the application
function initApp() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');

  console.log('Initializing app with category:', category);

  if (!category) {
    showError('No category selected. Please go back and choose a category.');
    return;
  }

  if (!categoryMap[category]) {
    showError('Invalid category selected. Please choose a valid category.');
    return;
  }

  if (!initializeSupabase()) {
    showError('Database connection failed. Please check your internet connection and try again.');
    return;
  }

  updatePageTitle(category);
  fetchData(category);
}

// Make handleImageError available globally
window.handleImageError = handleImageError;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}