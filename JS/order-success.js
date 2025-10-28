// js/order-success.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

// --- 1. CONFIGURATION & INITIALIZATION ---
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
const orderIdDisplay = document.getElementById('order-id-display');
const statusDisplay = document.getElementById('payment-status-display');
const totalDisplay = document.getElementById('order-total-display');
const instructionsDiv = document.getElementById('payment-instructions');

// --- 3. MAIN FUNCTION ---
async function displayOrderDetails() {
    // 3.1. Get Order ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');
    // Inside displayOrderDetails() function, after getting orderId
document.getElementById('view-order-link').href = `/TML/vieworder.html?orderId=${orderId}`;

    if (!orderId) {
        instructionsDiv.innerHTML = '<p class="error">Error: No Order ID found in URL.</p>';
        return;
    }

    orderIdDisplay.textContent = `#${orderId}`;

    // 3.2. Fetch Order Data
    try {
        const orderRef = doc(db, "orders", orderId);
        const orderSnap = await getDoc(orderRef);

        if (!orderSnap.exists()) {
            instructionsDiv.innerHTML = '<p class="error">Error: Order not found in database.</p>';
            return;
        }

        const order = orderSnap.data();
        
        // 3.3. Update General Info
        statusDisplay.textContent = order.status;
        statusDisplay.style.color = order.status === "Paid" ? 'green' : 'orange';
        totalDisplay.textContent = `$${order.total.toFixed(2)}`;

        // 3.4. Update Conditional Instructions
        generateInstructions(order);

    } catch (error) {
        console.error("Error fetching order details:", error);
        instructionsDiv.innerHTML = '<p class="error">An error occurred while fetching your order details.</p>';
    }
}


// --- 4. CONDITIONAL INSTRUCTIONS LOGIC ---
function generateInstructions(order) {
    let html = '';
    const totalAmount = `$${order.total.toFixed(2)}`;

    switch (order.paymentMethod) {
        case 'Paystack':
            // Paystack payments only reach here if they were successful and marked 'Paid'
            html = `
                <div class="success-message">
                    <p>🎉 Your payment via Paystack was successful!</p>
                    <p>We've received **${totalAmount}** and are now processing your order. You will receive a confirmation email shortly.</p>
                    <p>Transaction Reference: <code>${order.transactionRef || 'N/A'}</code></p>
                </div>
            `;
            break;

        case 'Direct Bank Transfer':
            html = `
                <div class="pending-message">
                    <h3>Action Required: Complete Bank Transfer</h3>
                    <p>Please transfer the total amount of **${totalAmount}** using the details below. Your order will ship once payment is confirmed.</p>
                    <div class="bank-details-box">
                        <p><strong>Bank Name:</strong> First Bank Nigeria</p>
                        <p><strong>Account Name:</strong> Aceno Fashion Global</p>
                        <p><strong>Account Number:</strong> 0123 4567 89</p>
                        <p><strong>Amount Due:</strong> ${totalAmount}</p>
                    </div>
                    <p class="small-note">Important: Please use your **Order ID ** as your transfer reference.</p>
                </div>
            `;
            break;

        case 'Crypto':
            html = `
                <div class="pending-message">
                    <h3>Action Required: Complete Crypto Payment</h3>
                    <p>Please send the equivalent of **${totalAmount}** in your preferred crypto (USDT/BTC) to the address below. Contact us immediately after sending the payment with the transaction hash.</p>
                    <div class="crypto-details-box">
                        <p><strong>Wallet Address:</strong> <code>0xYourCryptoWalletAddressHere...</code></p>
                        <p><strong>Network:</strong> TRC20 (Recommended)</p>
                        <p><strong>Amount Due:</strong> ${totalAmount} equivalent</p>
                    </div>
                    <p class="small-note">Your order is pending until we confirm the transaction.</p>
                </div>
            `;
            break;
            
        case 'Cash on Delivery':
        default:
            html = `
                <div class="pending-message">
                    <h3>Confirmation: Cash on Delivery</h3>
                    <p>Your order has been placed successfully. You will pay **${totalAmount}** in cash to the delivery agent upon receiving your items.</p>
                    <p>Please ensure you have the exact amount ready.</p>
                </div>
            `;
            break;
    }

    instructionsDiv.innerHTML = html;
}

// Start fetching and displaying data
displayOrderDetails();