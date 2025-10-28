// js/vieworder.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

// --- 1. CONFIGURATION & INITIALIZATION (Use your existing config) ---
const firebaseConfig = {
    apiKey: "AIzaSyCGGYgvr2huD6L65G56pCeOIE_MMzc3fXQ",
    authDomain: "reid-fashion.firebaseapp.com",
    projectId: "reid-fashion",
    storageBucket: "reid-fashion.appspot.com",
    messagingSenderId: "680159626729",
    appId: "1:680159626729:web:aaa639eff3a9d84ba5b778",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- 2. GET ELEMENTS ---
const orderIdElement = document.getElementById('order-id');
const orderDateElement = document.getElementById('order-date');
const orderStatusElement = document.getElementById('order-status');
const shippingNameElement = document.getElementById('shipping-name');
const shippingAddressElement = document.getElementById('shipping-address');
const shippingPhoneElement = document.getElementById('shipping-phone');
const paymentMethodElement = document.getElementById('payment-method');
const transactionRefElement = document.getElementById('transaction-ref');
const subtotalDisplay = document.getElementById('subtotal-display');
const shippingCostDisplay = document.getElementById('shipping-cost-display');
const grandTotalDisplay = document.getElementById('grand-total-display');
const itemsContainer = document.getElementById('order-items-container');

// --- 3. HELPER FUNCTIONS ---

function formatDate(timestamp) {
    if (!timestamp) return 'N/A';
    // Firebase Timestamps have a toDate() method
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', month: 'short', day: 'numeric' 
    });
}

function formatCurrency(amount) {
    return `$${(amount || 0).toFixed(2)}`;
}

function renderOrderItems(items) {
    if (!items || items.length === 0) {
        itemsContainer.innerHTML = '<p>No items found in this order.</p>';
        return;
    }
    
    let itemsHtml = items.map(item => `
        <div class="order-item">
            <img src="${item.image}" alt="${item.name}" class="item-image">
            <div class="item-details">
                <h4>${item.name} (${item.size})</h4>
                <p>Qty: ${item.quantity} x ${formatCurrency(item.price)}</p>
            </div>
            <span class="item-price">${formatCurrency(item.price * item.quantity)}</span>
        </div>
    `).join('');
    
    itemsContainer.innerHTML = itemsHtml;
}

// --- 4. MAIN FETCH FUNCTION ---
async function displayOrderDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');

    if (!orderId) {
        orderIdElement.textContent = 'ERROR';
        itemsContainer.innerHTML = '<p class="error-message">Error: No Order ID found in URL. Please go back to your orders list.</p>';
        return;
    }

    orderIdElement.textContent = `#${orderId}`;

    try {
        const orderRef = doc(db, "orders", orderId);
        const orderSnap = await getDoc(orderRef);

        if (!orderSnap.exists()) {
            itemsContainer.innerHTML = '<p class="error-message">Error: Order not found in the database.</p>';
            return;
        }

        const order = orderSnap.data();
        
        // A. Update Header Info
        orderDateElement.textContent = formatDate(order.createdAt);
        orderStatusElement.textContent = order.status;
        orderStatusElement.style.color = order.status === "Paid" ? 'green' : 'orangered'; 
        
        // B. Update Shipping Info
        shippingNameElement.textContent = order.shippingAddress.fullName || 'N/A';
        shippingAddressElement.textContent = `${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state}, ${order.shippingAddress.country}`;
        shippingPhoneElement.textContent = order.shippingAddress.phone || 'N/A';
        
        // C. Update Payment Info
        paymentMethodElement.textContent = order.paymentMethod || 'N/A';
        transactionRefElement.textContent = order.transactionRef || 'N/A';
        
        // D. Update Totals
        subtotalDisplay.textContent = formatCurrency(order.subtotal);
        shippingCostDisplay.textContent = formatCurrency(order.shippingCost);
        grandTotalDisplay.textContent = formatCurrency(order.total); // assuming 'total' is the grand total
        
        // E. Render Items
        renderOrderItems(order.items); 

    } catch (error) {
        console.error("Error fetching order details:", error);
        itemsContainer.innerHTML = '<p class="error-message">An unexpected error occurred while loading order details.</p>';
    }
}

// Start fetching and displaying data
displayOrderDetails();