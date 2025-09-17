// DOM Elements
const loginForm = document.getElementById('loginForm');

// Sample data (will be replaced with API calls)
let books = [
    {
        id: 1,
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen",
        isbn: "9780262033848",
        category: "Computer Science",
        publisher: "MIT Press",
        year: 2009,
        copies: 5,
        available: 3,
        status: "available"
    },
    // ... other books
];

let currentUser = null;

// Page navigation
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected page
    document.getElementById(pageId).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    // Initialize page content
    initializePage(pageId);
}

// Initialize page content
function initializePage(pageId) {
    switch(pageId) {
        case 'catalog':
            displayBooks();
            break;
        case 'dashboard':
            if (!currentUser) {
                showPage('login');
                return;
            }
            displayDashboard();
            break;
        case 'librarian':
            displayOverdueBooks();
            break;
        case 'admin':
            displayUserTable();
            break;
    }
}

// Login functionality
loginForm.addEventListener('submit', async function(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('userRole').value;
    
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email,
                password,
                role
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            localStorage.setItem('token', data.token);
            
            // Redirect based on role
            if (role === 'student' || role === 'faculty') {
                showPage('dashboard');
            } else if (role === 'librarian') {
                showPage('librarian');
            } else if (role === 'admin') {
                showPage('admin');
            }
        } else {
            alert(data.error || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login');
    }
});

// Book display functions
function displayBooks() {
    const bookList = document.getElementById('bookList');
    bookList.innerHTML = '';
    
    books.forEach(book => {
        const bookDiv = document.createElement('div');
        bookDiv.className = 'book-item';
        bookDiv.innerHTML = `
            <div class="book-info">
                <h4>${book.title}</h4>
                <p><strong>Author:</strong> ${book.author}</p>
                <p><strong>ISBN:</strong> ${book.isbn}</p>
                <p><strong>Category:</strong> ${book.category}</p>
                <p><strong>Available:</strong> ${book.available}/${book.copies}</p>
            </div>
            <div>
                <span class="status ${book.available > 0 ? 'available' : 'borrowed'}">
                    ${book.available > 0 ? 'Available' : 'Not Available'}
                </span>
                <br><br>
                ${book.available > 0 ? 
                    `<button class="btn" onclick="reserveBook(${book.id})">Reserve</button>` : 
                    `<button class="btn btn-warning" onclick="addToWishlist(${book.id})">Add to Wishlist</button>`
                }
            </div>
        `;
        bookList.appendChild(bookDiv);
    });
}

// Add all other JavaScript functions from your original script tag here
// ...

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Check for existing token
    const token = localStorage.getItem('token');
    if (token) {
        // Verify token and set currentUser
        // This would require an API call to validate the token
    }
    
    displayBooks();
    
    // Set default due date to 14 days from today
    const today = new Date();
    const defaultDueDate = new Date(today.getTime() + (14 * 24 * 60 * 60 * 1000));
    const dueDateInput = document.getElementById('issueDueDate');
    if (dueDateInput) {
        dueDateInput.value = defaultDueDate.toISOString().split('T')[0];
    }
});