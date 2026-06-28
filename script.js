 // XSS Protection - Sanitize user input to prevent cross-site scripting
function sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
}

// Sample property data (stored in localStorage)
const sampleProperties = [
    { id: 1, title: 'Cozy Apartment', desc: 'A nice place to live.', price: 1500, location: 'New York', type: 'rent', image: ['https://placehold.co/300x200?text=Cozy+Apartment'], brokerPhone: '+919421374999', adminPhone: '+918007919990' },
    { id: 2, title: 'Luxury House', desc: 'Spacious and modern.', price: 500000, location: 'California', type: 'sell', image: ['https://placehold.co/300x200?text=Luxury+House'], brokerPhone: '+919421374999', adminPhone: '+918007919990' }
];


if (!localStorage.getItem('properties')) {
    localStorage.setItem('properties', JSON.stringify(sampleProperties));
}

// Load properties
function loadProperties(filter = {}) {
    const properties = JSON.parse(localStorage.getItem('properties')) || [];
    const filtered = properties.filter(p =>
        (!filter.location || p.location.toLowerCase().includes(filter.location.toLowerCase())) &&
        (!filter.type || p.type === filter.type) &&
        (!filter.minPrice || p.price >= filter.minPrice) &&
        (!filter.maxPrice || p.price <= filter.maxPrice)
    );
    const container = document.getElementById('listings');
    if (container) {
        container.innerHTML = '';
        filtered.forEach(p => {
            container.innerHTML += `
                <div class="property-card">
                    <img src="${Array.isArray(p.image) ? p.image[0] : p.image}" alt="${p.title}">
                    <h3>${p.title}</h3>
                    <p>${p.desc}</p>
                    <p>Price: ₹${p.price}</p>
                    <p>Location: ${p.location}</p>
                    <p>Type: ${p.type}</p>
                    <button onclick="callBroker('${p.brokerPhone}')">Call Broker</button>
                    <button onclick="callAdmin('${p.adminPhone}')">Call Admin</button>
                </div>
            `;
        });
    }
}

// Load properties for admin
function loadAdminProperties() {
    const properties = JSON.parse(localStorage.getItem('properties')) || [];
    const container = document.getElementById('propertyList');
    if (container) {
        container.innerHTML = '';
        properties.forEach(p => {
            container.innerHTML += `
                <div class="property-card">
                    <img src="${Array.isArray(p.image) ? p.image[0] : p.image}" alt="${p.title}">
                    <h3>${p.title}</h3>
                    <p>${p.desc}</p>
                    <p>Price: ₹${p.price}</p>
                    <p>Location: ${p.location}</p>
                    <p>Type: ${p.type}</p>
                    <button onclick="editProperty(${p.id})">Edit</button>
                    <button onclick="deleteProperty(${p.id})">Delete</button>
                </div>
            `;
        });
    }
}

// Search/Filter
document.getElementById('searchForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const location = document.getElementById('location').value;
    const type = document.getElementById('type').value;
    loadProperties({ location, type });
});

document.getElementById('filterForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const location = document.getElementById('location').value;
    const type = document.getElementById('type').value;
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;
    loadProperties({ location, type, minPrice: parseInt(minPrice), maxPrice: parseInt(maxPrice) });
});

// Call functions
function callBroker(phone) { window.location.href = `tel:${phone}`; }
function callAdmin(phone) { window.location.href = `tel:${phone}`; }

// Admin Login
function openAdminLogin() { document.getElementById('adminModal').style.display = 'block'; }
function closeAdminLogin() { document.getElementById('adminModal').style.display = 'none'; }

// Admin login form submission
document.getElementById('adminLoginForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    if (username === 'admin' && password === '919412') {
        sessionStorage.setItem('adminLoggedIn', 'true');
        window.location.href = 'admin.html';
    } else {
        alert('Invalid credentials');
    }
});

// Check admin auth
function checkAdminAuth() {
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        window.location.href = 'index.html';
    } else {
        loadAdminProperties();
        loadSellProperties();
    }
}

// Logout admin
function logoutAdmin() {
    sessionStorage.removeItem('adminLoggedIn');
    window.location.href = 'index.html';
}

// Property modal
function openAddPropertyModal() {
    document.getElementById('modalTitle').textContent = 'Add Property';
    document.getElementById('propertyForm').reset();
    document.getElementById('propertyModal').style.display = 'block';
}

function closePropertyModal() {
    document.getElementById('propertyModal').style.display = 'none';
}

function editProperty(id) {
    const properties = JSON.parse(localStorage.getItem('properties')) || [];
    const property = properties.find(p => p.id === id);
    if (property) {
        document.getElementById('propTitle').value = property.title;
        document.getElementById('propDesc').value = property.desc;
        document.getElementById('propPrice').value = property.price;
        document.getElementById('propLocation').value = property.location;
        document.getElementById('propType').value = property.type;
document.getElementById('propBrokerPhone').value = property.brokerPhone;
        document.getElementById('propAdminPhone').value = property.adminPhone;

        const preview = document.getElementById('imagePreview');
        if (property.image) {
          const imgSrc = Array.isArray(property.image) ? property.image[0] : property.image;
          preview.innerHTML = `<img src="${imgSrc}" style="width:100px;height:100px;object-fit:cover;margin:5px;border-radius:5px;">`;
        }
        document.getElementById('modalTitle').textContent = 'Edit Property';
        document.getElementById('propertyForm').dataset.editId = id;
        document.getElementById('propertyModal').style.display = 'block';
    }
}

function deleteProperty(id) {
    if (confirm('Are you sure you want to delete this property?')) {
        let properties = JSON.parse(localStorage.getItem('properties')) || [];
        properties = properties.filter(p => p.id !== id);
        localStorage.setItem('properties', JSON.stringify(properties));
        loadAdminProperties();
    }
}

// Property form submission
document.getElementById('propertyForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const title = document.getElementById('propTitle').value;
    const desc = document.getElementById('propDesc').value;
    const price = parseInt(document.getElementById('propPrice').value);
    const location = document.getElementById('propLocation').value;
    const type = document.getElementById('propType').value;
    const imageFiles = document.getElementById('propImage').files;
    const brokerPhone = document.getElementById('propBrokerPhone').value;
    const adminPhone = document.getElementById('propAdminPhone').value;

let images = ['https://placehold.co/300x200'];
        const formData = document.getElementById('propertyForm');
        if (formData.dataset.editId) {
          const editId = parseInt(formData.dataset.editId);
          const properties = JSON.parse(localStorage.getItem('properties')) || [];
          const existing = properties.find(p => p.id === editId);
          if (existing && existing.image) {
            images = Array.isArray(existing.image) ? existing.image.slice() : [existing.image];
          }
        }
    if (imageFiles.length > 0) {
        images = [];
        let loadedCount = 0;
        for (let i = 0; i < imageFiles.length; i++) {
            const reader = new FileReader();
            reader.onload = function(e) {
                images.push(e.target.result);
                loadedCount++;
                if (loadedCount === imageFiles.length) {
                    saveProperty(title, desc, price, location, type, images, brokerPhone, adminPhone);
                }
            };
            reader.readAsDataURL(imageFiles[i]);
        }
    } else {
        saveProperty(title, desc, price, location, type, images, brokerPhone, adminPhone);
    }
});

// Image preview
document.getElementById('propImage')?.addEventListener('change', e => {
    const files = e.target.files;
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    for (let i = 0; i < files.length; i++) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.style.width = '100px';
            img.style.height = '100px';
            img.style.objectFit = 'cover';
            img.style.margin = '5px';
            img.style.borderRadius = '5px';
            preview.appendChild(img);
        };
        reader.readAsDataURL(files[i]);
    }
});

function saveProperty(title, desc, price, location, type, image, brokerPhone, adminPhone) {
    let properties = JSON.parse(localStorage.getItem('properties')) || [];
    const editId = document.getElementById('propertyForm').dataset.editId;
    if (editId) {
        const index = properties.findIndex(p => p.id == editId);
        if (index !== -1) {
            properties[index] = { id: parseInt(editId), title, desc, price, location, type, image, brokerPhone, adminPhone };
        }
        delete document.getElementById('propertyForm').dataset.editId;
    } else {
        const id = properties.length ? Math.max(...properties.map(p => p.id)) + 1 : 1;
        properties.push({ id, title, desc, price, location, type, image, brokerPhone, adminPhone });
    }
    localStorage.setItem('properties', JSON.stringify(properties));
    closePropertyModal();
    loadAdminProperties();
}

// Contact form
document.getElementById('contactForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const name = e.target.querySelector('input[type="text"]').value;
    const email = e.target.querySelector('input[type="email"]').value;
    const message = e.target.querySelector('textarea').value;
    const timestamp = new Date().toISOString();

    const contactMessage = { name, email, message, timestamp };
    let messages = JSON.parse(localStorage.getItem('contactMessages')) || [];
    messages.push(contactMessage);
    localStorage.setItem('contactMessages', JSON.stringify(messages));

    alert('Thank you for your message. We will get back to you soon!');
    e.target.reset();
});

// Load properties on page load
window.addEventListener('DOMContentLoaded', () => {
    loadProperties();
    if (document.getElementById('propertyList')) {
        checkAdminAuth();
    }
    if (document.getElementById('messageList')) {
        loadCustomerMessages();
    }
    if (document.getElementById('sellPropertyList')) {
        loadSellProperties();
    }
});

// Cross-browser compatibility for older browsers
if (!window.localStorage) {
    window.localStorage = {
        getItem: function (sKey) {
            if (!sKey || !this.hasOwnProperty(sKey)) { return null; }
            return unescape(document.cookie.replace(new RegExp("(?:^|.*;\\s*)" + escape(sKey).replace(/[\-\.\+\*]/g, "\\$&") + "\\s*\\=\\s*((?:[^;](?!;))*[^;]?).*"), "$1"));
        },
        setItem: function (sKey, sValue) {
            if (!sKey) { return; }
            document.cookie = escape(sKey) + "=" + escape(sValue) + "; expires=Tue, 19 Jan 2038 03:14:07 GMT; path=/";
            this.length = document.cookie.match(/\=/g).length;
        },
        removeItem: function (sKey) {
            if (!sKey || !this.hasOwnProperty(sKey)) { return; }
            document.cookie = escape(sKey) + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
            this.length--;
        },
        hasOwnProperty: function (sKey) {
            return (new RegExp("(?:^|;\\s*)" + escape(sKey).replace(/[\-\.\+\*]/g, "\\$&") + "\\s*\\=")).test(document.cookie);
        }
    };
    window.localStorage.length = (document.cookie.match(/\=/g) || window.localStorage).length;
}

// Polyfill for sessionStorage
if (!window.sessionStorage) {
    window.sessionStorage = {
        getItem: function (sKey) {
            if (!sKey || !this.hasOwnProperty(sKey)) { return null; }
            return unescape(document.cookie.replace(new RegExp("(?:^|.*;\\s*)" + escape(sKey).replace(/[\-\.\+\*]/g, "\\$&") + "\\s*\\=\\s*((?:[^;](?!;))*[^;]?).*"), "$1"));
        },
        setItem: function (sKey, sValue) {
            if (!sKey) { return; }
            document.cookie = escape(sKey) + "=" + escape(sValue) + "; path=/";
        },
        removeItem: function (sKey) {
            if (!sKey || !this.hasOwnProperty(sKey)) { return; }
            document.cookie = escape(sKey) + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
        },
        hasOwnProperty: function (sKey) {
            return (new RegExp("(?:^|;\\s*)" + escape(sKey).replace(/[\-\.\+\*]/g, "\\$&") + "\\s*\\=")).test(document.cookie);
        }
    };
}

// Load customer messages for admin
function loadCustomerMessages() {
    const messages = JSON.parse(localStorage.getItem('contactMessages')) || [];
    const container = document.getElementById('messageList');
    if (container) {
        container.innerHTML = '';
        if (messages.length === 0) {
            container.innerHTML = '<p>No messages yet.</p>';
        } else {
            messages.forEach((msg, index) => {
                container.innerHTML += `
                    <div class="message-card">
                        <h4>Message ${index + 1}</h4>
                        <p><strong>Name:</strong> ${msg.name}</p>
                        <p><strong>Email:</strong> ${msg.email}</p>
                        <p><strong>Message:</strong> ${msg.message}</p>
                        <p><strong>Timestamp:</strong> ${new Date(msg.timestamp).toLocaleString()}</p>
                    </div>
                `;
            });
        }
    }
}

// Load sell properties for admin
function loadSellProperties() {
    const sellProperties = JSON.parse(localStorage.getItem('sellProperties')) || [];
    const container = document.getElementById('sellPropertyList');
    if (container) {
        container.innerHTML = '';
        if (sellProperties.length === 0) {
            container.innerHTML = '<p>No properties submitted for sale yet.</p>';
        } else {
            sellProperties.forEach((prop, index) => {
                container.innerHTML += `
                    <div class="property-card">
                        <h4>Property ${index + 1}</h4>
                        <p><strong>Seller:</strong> ${prop.sellerName} (${prop.sellerEmail})</p>
                        <p><strong>Title:</strong> ${prop.title}</p>
                        <p><strong>Description:</strong> ${prop.desc}</p>
                        <p><strong>Price:</strong> ₹${prop.price}</p>
                        <p><strong>Location:</strong> ${prop.location}</p>
                        ${prop.images && prop.images.length > 0 ? `<img src="${prop.images[0]}" alt="${prop.title}" style="width: 100px; height: 100px; object-fit: cover;">` : ''}
                        <p><strong>Timestamp:</strong> ${new Date(prop.timestamp).toLocaleString()}</p>
                        <button onclick="editSellProperty(${index})">Edit</button>
                        <button onclick="approveSellProperty(${index})">Approve</button>
                        <button onclick="deleteSellProperty(${index})">Delete</button>
                    </div>
                `;
            });
        }
    }
}

// Sell property modal functions
function openSellPropertyModal() {
    document.getElementById('sellPropertyModal').style.display = 'block';
}

function closeSellPropertyModal() {
    document.getElementById('sellPropertyModal').style.display = 'none';
}

// Sell property form submission
document.getElementById('sellPropertyForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const sellerName = document.getElementById('sellerName').value;
    const sellerEmail = document.getElementById('sellerEmail').value;
    const title = document.getElementById('propertyTitle').value;
    const desc = document.getElementById('propertyDesc').value;
    const price = parseInt(document.getElementById('propertyPrice').value);
    const location = document.getElementById('propertyLocation').value;
    const imageFiles = document.getElementById('propertyImages').files;
    const timestamp = new Date().toISOString();

    let images = [];
    if (imageFiles.length > 0) {
        let loadedCount = 0;
        for (let i = 0; i < imageFiles.length; i++) {
            const reader = new FileReader();
            reader.onload = function(e) {
                images.push(e.target.result);
                loadedCount++;
                if (loadedCount === imageFiles.length) {
                    saveSellProperty(sellerName, sellerEmail, title, desc, price, location, images, timestamp);
                }
            };
            reader.readAsDataURL(imageFiles[i]);
        }
    } else {
        saveSellProperty(sellerName, sellerEmail, title, desc, price, location, images, timestamp);
    }
});

// Image preview for sell property
document.getElementById('propertyImages')?.addEventListener('change', e => {
    const files = e.target.files;
    const preview = document.getElementById('sellImagePreview');
    preview.innerHTML = '';
    for (let i = 0; i < files.length; i++) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.style.width = '100px';
            img.style.height = '100px';
            img.style.objectFit = 'cover';
            img.style.margin = '5px';
            img.style.borderRadius = '5px';
            preview.appendChild(img);
        };
        reader.readAsDataURL(files[i]);
    }
});

function saveSellProperty(sellerName, sellerEmail, sellerContact, title, desc, price, location, images, timestamp) {
    let sellProperties = JSON.parse(localStorage.getItem('sellProperties')) || [];
    sellProperties.push({ sellerName, sellerEmail, sellerContact, title, desc, price, location, images, timestamp });
    localStorage.setItem('sellProperties', JSON.stringify(sellProperties));
    closeSellPropertyModal();
    alert('Thank you for submitting your property. We will review it soon!');
    document.getElementById('sellPropertyForm').reset();
    document.getElementById('sellImagePreview').innerHTML = '';
}

// Edit sell property
function editSellProperty(index) {
    const sellProperties = JSON.parse(localStorage.getItem('sellProperties')) || [];
    const property = sellProperties[index];
    if (property) {
        document.getElementById('propTitle').value = property.title;
        document.getElementById('propDesc').value = property.desc;
        document.getElementById('propPrice').value = property.price;
        document.getElementById('propLocation').value = property.location;
        document.getElementById('propType').value = 'sell'; // Assuming all sell properties are for sale
        document.getElementById('propBrokerPhone').value = '+919421374999'; // Default broker phone
        document.getElementById('propAdminPhone').value = '+918007919990'; // Default admin phone
        document.getElementById('modalTitle').textContent = 'Edit Customer Property';
        document.getElementById('propertyForm').dataset.editSellIndex = index;
        document.getElementById('propertyModal').style.display = 'block';
    }
}

// Approve sell property (move to main properties)
function approveSellProperty(index) {
    const sellProperties = JSON.parse(localStorage.getItem('sellProperties')) || [];
    const property = sellProperties[index];
    if (property) {
        const newProperty = {
            id: Math.max(...(JSON.parse(localStorage.getItem('properties')) || []).map(p => p.id), 0) + 1,
            title: property.title,
            desc: property.desc,
            price: property.price,
            location: property.location,
            type: 'sell',
image: property.images || ['https://placehold.co/300x200'],
            brokerPhone: '+919421374999',
            adminPhone: '+918007919990'
        };
        let properties = JSON.parse(localStorage.getItem('properties')) || [];
        properties.push(newProperty);
        localStorage.setItem('properties', JSON.stringify(properties));

        // Remove from sell properties
        sellProperties.splice(index, 1);
        localStorage.setItem('sellProperties', JSON.stringify(sellProperties));

        loadSellProperties();
        loadAdminProperties();
        alert('Property approved and added to listings!');
    }
}

// Delete sell property
function deleteSellProperty(index) {
    if (confirm('Are you sure you want to delete this customer property submission?')) {
        let sellProperties = JSON.parse(localStorage.getItem('sellProperties')) || [];
        sellProperties.splice(index, 1);
        localStorage.setItem('sellProperties', JSON.stringify(sellProperties));
        loadSellProperties();
    }
}

// Update selected type display on homepage
document.getElementById('type')?.addEventListener('change', e => {
    const selectedType = e.target.value;
    const display = document.getElementById('selectedTypeDisplay');
    if (display) {
        if (selectedType) {
            display.textContent = `You selected: ${selectedType.charAt(0).toUpperCase() + selectedType.slice(1)}`;
        } else {
            display.textContent = '';
        }
    }
});

// Scroll to Top Button
window.onscroll = function() { scrollFunction() };

function scrollFunction() {
    const scrollToTopBtn = document.getElementById("scrollToTopBtn");
    if (scrollToTopBtn) {
        if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
            scrollToTopBtn.style.display = "block";
        } else {
            scrollToTopBtn.style.display = "none";
        }
    }
}

function scrollToTop() {
    document.body.scrollTop = 0; // For Safari
    document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
}

// Add event listener to the button
document.getElementById('scrollToTopBtn')?.addEventListener('click', scrollToTop);
