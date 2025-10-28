// js/checkout.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
import {
    getFirestore,
    collection,
    query,
    getDocs,
    onSnapshot,
    addDoc,
    writeBatch,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

// --- 1. CONFIGURATION & INITIALIZATION ---
const firebaseConfig = {
    // !! REPLACE WITH YOUR ACTUAL FIREBASE CONFIG !!
    apiKey: "AIzaSyCGGYgvr2huD6L65G56pCeOIE_MMzc3fXQ",
    authDomain: "reid-fashion.firebaseapp.com",
    projectId: "reid-fashion",
    storageBucket: "reid-fashion.appspot.com",
    messagingSenderId: "680159626729",
    appId: "1:680159626729:web:aaa639eff3a9d84ba5b778",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// PAYSTACK KEY - CORRECTED AND PLACED HERE
// Note: Ensure this key is public (pk_test_...)
const PAYSTACK_PUBLIC_KEY = 'pk_test_fda2dba63544326466647b9dffccf3abf5320de0'; 

// --- 2. GET HTML ELEMENTS & STATE ---
const summaryList = document.getElementById("order-summary-list");
const subtotalEl = document.getElementById("order-subtotal");
const deliveryEl = document.getElementById("order-delivery");
const totalEl = document.getElementById("order-total");
const emailEl = document.getElementById("email");
const checkoutForm = document.getElementById("checkout-form");
const placeOrderBtn = document.getElementById("place-order-btn");

let currentCartItems = [];
let currentSubtotal = 0;
const deliveryFee = 10.00;
let confirmedUser = null; 

// --- 3. MAIN FUNCTION: Initialize Checkout ---
async function initializeCheckout() {
    let attempts = 0;
    const maxAttempts = 20; // Max wait 2 seconds for user object to load

    while (auth.currentUser === null && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
    }

    confirmedUser = auth.currentUser;
    
    if (confirmedUser) {
        if (confirmedUser.email) {
            emailEl.value = confirmedUser.email;
        }
        loadOrderSummary(confirmedUser.uid);
        setupFormSubmitListener();

    } else {
        console.error("Checkout Error: No user logged in!");
        alert("You must be logged in to checkout.");
        window.location.href = "/TML/login.html"; // Adjust path if needed
    }
}

// Start the process
initializeCheckout();


// --- 4. LOAD ORDER SUMMARY ---
function loadOrderSummary(userId) {
    const cartRef = collection(db, "carts", userId, "items");
    const q = query(cartRef);

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        summaryList.innerHTML = ""; 
        currentCartItems = [];
        currentSubtotal = 0;

        if (querySnapshot.empty) {
            summaryList.innerHTML = "<p>Your cart is empty.</p>";
            subtotalEl.textContent = "$0.00";
            deliveryEl.textContent = `$${deliveryFee.toFixed(2)}`;
            totalEl.textContent = `$${deliveryFee.toFixed(2)}`;
            placeOrderBtn.disabled = true;
            return;
        }

        querySnapshot.forEach((docSnap) => {
            const item = docSnap.data();
            item.id = docSnap.id;
            // Ensure data integrity before pushing
            const itemPrice = parseFloat(item.price.toString().replace(/[^0-9.]/g, ''));
            const itemQuantity = parseInt(item.quantity) || 1;
            
            // Push standardized item data for order placement
            currentCartItems.push({
                ...item,
                price: itemPrice, // Store as number
                quantity: itemQuantity,
            });

            const itemTotal = itemPrice * itemQuantity;
            currentSubtotal += itemTotal;

            const itemElement = document.createElement("div");
            itemElement.classList.add("summary-item");
            itemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="summary-item-image">
                <div class="summary-item-details">
                    <h3>${item.name} (x${itemQuantity})</h3>
                    <p>Price: $${itemPrice.toFixed(2)}</p>
                </div>
                <span class="summary-item-price">$${itemTotal.toFixed(2)}</span>
            `;
            summaryList.appendChild(itemElement);
        });

        const total = currentSubtotal + deliveryFee;
        subtotalEl.textContent = `$${currentSubtotal.toFixed(2)}`;
        deliveryEl.textContent = `$${deliveryFee.toFixed(2)}`;
        totalEl.textContent = `$${total.toFixed(2)}`;
        placeOrderBtn.disabled = false;
    }, (error) => {
        console.error("Error loading cart:", error);
        summaryList.innerHTML = "<p>Error loading your cart. Please try again.</p>";
        placeOrderBtn.disabled = true;
    });
}

// --- 5. SETUP FORM SUBMISSION LISTENER (Handles Paystack logic) ---
function setupFormSubmitListener() {
    checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        if (!confirmedUser || currentCartItems.length === 0) { 
            alert("Error: Cart is empty or session invalid.");
            return;
        }

        const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked').value;
        
        // Disable button immediately to prevent double submission
        placeOrderBtn.disabled = true; 
        
        if (selectedPayment === "Paystack") {
            // Paystack selected: Trigger the payment modal
            handlePaystackPayment();
        } else {
            // Other methods: Save immediately with "Pending" status
            await placeOrderInDatabase(selectedPayment, "Pending");
        }
    });
}

// --- 6. HANDLE PAYSTACK PAYMENT (FIXED METADATA FOR COMPATIBILITY) ---
function handlePaystackPayment() {
    
    // Total must be in Kobo (or the lowest currency denomination)
    const totalInKobo = Math.round((currentSubtotal + deliveryFee) * 100);

    // Prepare address data in Paystack's official custom_fields format (array of objects)
    const customFields = [
        { display_name: "Full Name", variable_name: "full_name", value: document.getElementById("firstName").value.trim() + ' ' + document.getElementById("lastName").value.trim() },
        { display_name: "Address", variable_name: "address_line", value: document.getElementById("address").value.trim() },
        { display_name: "City", variable_name: "city", value: document.getElementById("city").value.trim() },
        { display_name: "State", variable_name: "state", value: document.getElementById("state").value.trim() },
        { display_name: "Phone", variable_name: "phone_number", value: document.getElementById("phone").value.trim() },
    ];
    
    // Ensure the Paystack script is loaded before calling PaystackPop
    if (typeof PaystackPop === 'undefined') {
        alert("Payment Error: Paystack script not loaded. Please check your HTML file.");
        placeOrderBtn.disabled = false;
        return;
    }

    const handler = PaystackPop.setup({
        key: PAYSTACK_PUBLIC_KEY,
        email: emailEl.value.trim(),
        amount: totalInKobo,
        ref: confirmedUser.uid + '-' + Date.now(), // Unique reference
        metadata: {
            custom_fields: customFields, 
            // You can add simple data here, like a simplified cart summary string
            cart_items_count: currentCartItems.length 
        },
        
        // This callback MUST be a valid function, which it is now.
        callback: async function(response){
            // Payment SUCCESSFUL, save order with "Paid" status
            await placeOrderInDatabase("Paystack", "Paid", response.reference);
        },
        
        // This onClose MUST be a valid function
        onClose: function(){
            // Re-enable button if user closes modal without paying
            placeOrderBtn.disabled = false;
            alert('Payment window closed. You can try again or select another method.');
        }
    });

    handler.openIframe(); 
}

// --- 7. CORE ORDER PLACEMENT LOGIC ---
async function placeOrderInDatabase(paymentMethod, status, transactionRef = null) {
    const originalBtnText = placeOrderBtn.textContent;
    placeOrderBtn.textContent = status === "Paid" ? "Finalizing Order..." : "Placing Order...";

    try {
        const orderData = {
            userId: confirmedUser.uid,
            email: emailEl.value.trim(),
            shippingAddress: {
                // Combine first/last name for cleaner storage
                fullName: document.getElementById("firstName").value.trim() + ' ' + document.getElementById("lastName").value.trim(),
                street: document.getElementById("address").value.trim(), // Renamed 'address' to 'street' for clarity
                city: document.getElementById("city").value.trim(),
                state: document.getElementById("state").value.trim(),
                zipCode: document.getElementById("zipCode").value.trim(),
                phone: document.getElementById("phone").value.trim(),
            },
            paymentMethod: paymentMethod,
            transactionRef: transactionRef,
            items: currentCartItems, // Now using the standardized cart array
            subtotal: currentSubtotal,
            delivery: deliveryFee,
            total: currentSubtotal + deliveryFee,
            status: status, 
            createdAt: serverTimestamp()
        };

        const docRef = await addDoc(collection(db, "orders"), orderData);
        console.log("Order placed successfully with ID:", docRef.id);

        await clearUserCart(confirmedUser.uid); 
        
        // Redirect to the order success page
        window.location.href = `order-success.html?orderId=${docRef.id}`;

    } catch (error) {
        console.error("Error placing order:", error);
        alert("There was an error placing your order. Please check your details and try again.");
        placeOrderBtn.disabled = false;
        placeOrderBtn.textContent = originalBtnText;
    }
}

// --- 8. UTILITY FUNCTION: CLEAR USER CART ---
async function clearUserCart(userId) {
    const cartItemsRef = collection(db, "carts", userId, "items");
    try {
        const q = query(cartItemsRef);
        const querySnapshot = await getDocs(q);
        const batch = writeBatch(db);
        querySnapshot.forEach((docSnap) => {
            batch.delete(docSnap.ref);
        });
        await batch.commit();
        console.log("Cart cleared successfully.");
    } catch (error) {
        console.error("Error clearing cart:", error);
    }
}