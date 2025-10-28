import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { collection, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

let currentUser = null;
const wishlistContainer = document.getElementById("wishlist-items-container");

onAuthStateChanged(auth, async (user)=>{
  if(!user) return;
  currentUser = user;
  await renderWishlist();
});

const renderWishlist = async () => {
  if(!currentUser) return;
  const snapshot = await getDocs(collection(db, "users", currentUser.uid, "wishlist"));
  wishlistContainer.innerHTML = "";
  if(snapshot.empty){
    wishlistContainer.innerHTML="<p>Your wishlist is empty</p>";
    return;
  }
  snapshot.docs.forEach(docSnap=>{
    const item = docSnap.data();
    wishlistContainer.innerHTML += `
      <div class="wishlist-item" data-id="${item.id}">
        <img src="${item.image}" alt="${item.name}">
        <h4>${item.name}</h4>
        <p>${item.price}</p>
        <button class="remove-item">Remove</button>
      </div>
    `;
  });

  wishlistContainer.querySelectorAll(".remove-item").forEach(btn=>{
    btn.addEventListener("click", async ()=>{
      const itemDiv = btn.closest(".wishlist-item");
      await deleteDoc(doc(db, "users", currentUser.uid, "wishlist", itemDiv.dataset.id));
      renderWishlist();
    });
  });
};
